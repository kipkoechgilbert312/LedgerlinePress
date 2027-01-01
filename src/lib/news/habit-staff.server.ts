/**
 * Front-page habit engines + granular staff roles with auto-provisioned desks.
 * Admin assigns templates/permissions → dashboard tabs appear; invite email optional.
 */
import { createServerFn } from "@tanstack/react-start";
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  return ctx?.user?.id || ctx?.session?.userId || null;
}
function isAdmin(ctx: any) {
  const r = ctx?.user?.role;
  return r === "admin" || r === "super_admin";
}

async function hasPermission(userId: string, key: string): Promise<boolean> {
  if (!userId) return false;
  const prof = await q1(`select role, is_staff from profiles where user_id = $1 or id = $1`, [userId]);
  if (prof && ["admin", "super_admin"].includes(String((prof as any).role))) return true;
  const row = await q1(
    `select 1 from staff_user_permissions where user_id = $1 and permission_key = $2`,
    [userId, key],
  );
  return !!row;
}

async function requirePerm(ctx: any, key: string) {
  const userId = uid(ctx);
  if (!userId) throw new Error("Sign in required");
  if (!(await hasPermission(userId, key)) && !isAdmin(ctx)) {
    throw new Error("You do not have permission: " + key);
  }
  return userId;
}

async function markRevenue(source: string, refId: string, amount: number) {
  if (amount <= 0) return;
  await q(
    `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
     values ($1,$2,$3,$4,$5) on conflict do nothing`,
    [crypto.randomUUID(), source, refId, amount, source],
  ).catch(() => null);
}

// ─── Staff assignment ────────────────────────────────────────────────────────

export const adminListPermissionDefsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const defs = await q(`select * from staff_permission_defs order by category, key`);
    const templates = await q(`select * from staff_role_templates order by name`);
    const assignments = await q(
      `select a.*, p.display_name, p.handle from staff_assignments a
       left join profiles p on p.user_id = a.user_id
       order by a.created_at desc limit 100`,
    ).catch(() => []);
    return { defs, templates, assignments };
  });

export const adminAssignStaffFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      userId?: string;
      email: string;
      templateId?: string;
      permissionKeys?: string[];
      title?: string;
      department?: string;
      notes?: string;
      sendEmail?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const adminId = uid(context) || "";
    let userId = data.userId || "";
    let tempPassword = "";

    // Resolve or create user by email
    if (!userId && data.email) {
      const existing = await q1(
        `select user_id from profiles where lower(email) = lower($1) limit 1`,
        [data.email],
      ).catch(() => null);
      if (existing) userId = String((existing as any).user_id);
    }

    // Load template
    let perms: string[] = data.permissionKeys || [];
    let tabs: string[] = [];
    if (data.templateId) {
      const tpl = await q1(`select * from staff_role_templates where id = $1 or name = $1`, [
        data.templateId,
      ]);
      if (tpl) {
        perms = [...new Set([...perms, ...((tpl as any).permission_keys || [])])];
        tabs = (tpl as any).desk_tabs || [];
      }
    }

    if (!userId) {
      // Placeholder assignment pending signup — store invite
      userId = "pending:" + crypto.randomUUID();
      tempPassword = Math.random().toString(36).slice(2, 10) + "A1!";
    }

    const id = crypto.randomUUID();
    await q(
      `insert into staff_assignments
       (id, user_id, email, template_id, custom_permissions, desk_tabs, title, department, status, assigned_by, notes, invite_sent_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,'active',$9,$10,now())`,
      [
        id,
        userId,
        data.email,
        data.templateId || "",
        perms,
        tabs,
        data.title || "",
        data.department || "",
        adminId,
        data.notes || "",
      ],
    );

    // Grant permissions on profile if real user
    if (!userId.startsWith("pending:")) {
      for (const key of perms) {
        await q(
          `insert into staff_user_permissions (user_id, permission_key, granted_by)
           values ($1,$2,$3) on conflict do nothing`,
          [userId, key, adminId],
        ).catch(() => null);
      }
      await q(
        `update profiles set
           is_staff = true,
           role = case when role in ('admin','super_admin') then role else 'staff' end,
           staff_title = coalesce(nullif($2,''), staff_title),
           staff_department = coalesce(nullif($3,''), staff_department),
           desk_tabs_json = $4
         where user_id = $1 or id = $1`,
        [userId, data.title || "", data.department || "", JSON.stringify(tabs)],
      ).catch(() => null);
    }

    // Email invite (uses nodemailer if SMTP configured in settings)
    if (data.sendEmail !== false && data.email) {
      try {
        const { sendStaffInviteEmail } = await import("./habit-staff-email");
        await sendStaffInviteEmail({
          to: data.email,
          title: data.title || "Staff",
          tabs,
          tempPassword: tempPassword || undefined,
          siteUrl: process.env.SITE_URL || process.env.BETTER_AUTH_URL || "",
        });
      } catch (e) {
        console.error("staff invite email", e);
      }
    }

    return {
      ok: true,
      assignmentId: id,
      userId,
      permissions: perms,
      deskTabs: tabs,
      tempPassword: tempPassword || undefined,
      message: "Staff assignment active. Desk tabs provisioned from template.",
    };
  });

export const adminRevokeStaffFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(`delete from staff_user_permissions where user_id = $1`, [data.userId]);
    await q(
      `update staff_assignments set status = 'revoked' where user_id = $1`,
      [data.userId],
    );
    await q(
      `update profiles set is_staff = false, desk_tabs_json = '[]'
       where (user_id = $1 or id = $1) and role not in ('admin','super_admin')`,
      [data.userId],
    ).catch(() => null);
    return { ok: true };
  });

export const myStaffDeskFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) return { permissions: [], tabs: [], isStaff: false };
    if (isAdmin(context)) {
      const defs = await q(`select key from staff_permission_defs`);
      return {
        isStaff: true,
        permissions: (defs as any[]).map((d) => d.key),
        tabs: ["all"],
      };
    }
    const perms = await q(
      `select permission_key from staff_user_permissions where user_id = $1`,
      [userId],
    );
    const prof = await q1(`select desk_tabs_json, is_staff, staff_title from profiles where user_id = $1`, [
      userId,
    ]);
    let tabs: string[] = [];
    try {
      tabs = JSON.parse(String((prof as any)?.desk_tabs_json || "[]"));
    } catch {
      /* */
    }
    return {
      isStaff: !!(prof as any)?.is_staff || perms.length > 0,
      permissions: (perms as any[]).map((p) => p.permission_key),
      tabs,
      title: (prof as any)?.staff_title || "",
    };
  });

// ─── Homepage widgets admin ──────────────────────────────────────────────────

export const listHomepageWidgetsFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from homepage_widgets order by sort_order, key`).catch(() => []);
});

export const adminSaveHomepageWidgetFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      key: string;
      enabled?: boolean;
      sortOrder?: number;
      isPremium?: boolean;
      isPaidSlot?: boolean;
      priceCents?: number;
      config?: any;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requirePerm(context, "manage_homepage_widgets");
    await q(
      `update homepage_widgets set
         enabled = coalesce($2, enabled),
         sort_order = coalesce($3, sort_order),
         is_premium = coalesce($4, is_premium),
         is_paid_slot = coalesce($5, is_paid_slot),
         price_cents = coalesce($6, price_cents),
         config = coalesce($7::jsonb, config),
         updated_at = now()
       where key = $1`,
      [
        data.key,
        data.enabled ?? null,
        data.sortOrder ?? null,
        data.isPremium ?? null,
        data.isPaidSlot ?? null,
        data.priceCents ?? null,
        data.config ? JSON.stringify(data.config) : null,
      ],
    );
    return { ok: true };
  });

export const getHomepageLayoutFn = createLocalFn({ method: "GET" }).handler(async () => {
  const widgets = await q(
    `select * from homepage_widgets where enabled = true order by sort_order`,
  ).catch(() => []);
  return { widgets };
});

// ─── Daily briefing ──────────────────────────────────────────────────────────

export const getTodayBriefingFn = createLocalFn({ method: "GET" })
  .validator((d?: { edition?: string }) => d || {})
  .handler(async ({ data }) => {
    const edition = (data as any)?.edition || "morning";
    const row = await q1(
      `select * from daily_briefings
       where briefing_date = current_date and edition = $1 and status = 'published'
       limit 1`,
      [edition],
    ).catch(() => null);
    return row;
  });

export const adminSaveBriefingFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      edition?: string;
      title?: string;
      bulletsJson: string;
      fullBody?: string;
      isPremium?: boolean;
      status?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requirePerm(context, "manage_briefing");
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into daily_briefings
       (id, briefing_date, edition, title, bullets_json, full_body, is_premium, status, published_at, created_by)
       values ($1, current_date, $2, $3, $4, $5, $6, $7,
         case when $7 = 'published' then now() else null end, $8)
       on conflict (briefing_date) do update set
         edition = excluded.edition,
         title = excluded.title,
         bullets_json = excluded.bullets_json,
         full_body = excluded.full_body,
         is_premium = excluded.is_premium,
         status = excluded.status,
         published_at = case when excluded.status = 'published' then now() else daily_briefings.published_at end`,
      [
        id,
        data.edition || "morning",
        data.title || "What matters today",
        data.bulletsJson || "[]",
        data.fullBody || "",
        !!data.isPremium,
        data.status || "draft",
        userId,
      ],
    );
    return { ok: true, id };
  });

// ─── Streaks ─────────────────────────────────────────────────────────────────

export async function checkinStreak(userId: string) {
    if (!userId) throw new Error("Sign in required");
    const today = new Date().toISOString().slice(0, 10);
    const row = await q1(`select * from user_streaks where user_id = $1`, [userId]);
    let current = 1;
    let longest = 1;
    let total = 1;
    if (row) {
      const last = String((row as any).last_checkin || "");
      if (last === today) {
        return {
          currentStreak: (row as any).current_streak,
          longestStreak: (row as any).longest_streak,
          alreadyCheckedIn: true,
        };
      }
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      current = last === yesterday ? Number((row as any).current_streak) + 1 : 1;
      longest = Math.max(current, Number((row as any).longest_streak) || 0);
      total = Number((row as any).total_checkins || 0) + 1;
    }
    await q(
      `insert into user_streaks (user_id, current_streak, longest_streak, last_checkin, total_checkins, updated_at)
       values ($1,$2,$3,$4::date,$5,now())
       on conflict (user_id) do update set
         current_streak = $2, longest_streak = $3, last_checkin = $4::date,
         total_checkins = $5, updated_at = now()`,
      [userId, current, longest, today, total],
    );

    // Rewards
    const rewards = await q(
      `select * from streak_rewards where active = true and days_required = $1`,
      [current],
    ).catch(() => []);
    for (const rw of rewards as any[]) {
      if (rw.reward_type === "earn_cents" && rw.reward_value > 0) {
        await q(
          `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
           values ($1,$2,$3,'streak',$4,'available',$5) on conflict do nothing`,
          [
            crypto.randomUUID(),
            userId,
            rw.reward_value,
            `streak:${today}:${rw.days_required}`,
            rw.label,
          ],
        ).catch(() => null);
      }
      if (rw.reward_type === "badge") {
        await q(
          `insert into user_badges (user_id, badge_key, label) values ($1,$2,$3) on conflict do nothing`,
          [userId, `streak_${rw.days_required}`, rw.label],
        ).catch(() => null);
      }
    }
    return { currentStreak: current, longestStreak: longest, rewards, alreadyCheckedIn: false };
}

export async function myStreak(userId: string) {
    if (!userId) return null;
    return q1(`select * from user_streaks where user_id = $1`, [userId]);
}

// ─── Debates ─────────────────────────────────────────────────────────────────

export const getDebateOfDayFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q1(
    `select * from daily_debates where debate_date = current_date and featured = true order by created_at desc limit 1`,
  ).catch(() => null);
});

export const voteDebateFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { debateId: string; side: "a" | "b" }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await q(
      `insert into debate_votes (debate_id, user_id, side) values ($1,$2,$3)
       on conflict (debate_id, user_id) do update set side = $3`,
      [data.debateId, userId, data.side],
    );
    await q(
      `update daily_debates set
         votes_a = (select count(*) from debate_votes where debate_id = $1 and side = 'a'),
         votes_b = (select count(*) from debate_votes where debate_id = $1 and side = 'b')
       where id = $1`,
      [data.debateId],
    );
    return { ok: true };
  });

export const adminSaveDebateFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { title: string; sideA?: string; sideB?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requirePerm(context, "manage_debates");
    const id = crypto.randomUUID();
    await q(
      `insert into daily_debates (id, debate_date, title, side_a, side_b, created_by)
       values ($1, current_date, $2, $3, $4, $5)`,
      [id, data.title, data.sideA || "Yes", data.sideB || "No", userId],
    );
    return { ok: true, id };
  });

// ─── Question of the day ─────────────────────────────────────────────────────

export const getQuestionOfDayFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q1(`select * from questions_of_day where q_date = current_date limit 1`).catch(() => null);
});

export const voteQuestionFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { questionId: string; optionId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await q(
      `insert into question_votes (question_id, user_id, option_id) values ($1,$2,$3)
       on conflict (question_id, user_id) do update set option_id = $3`,
      [data.questionId, userId, data.optionId],
    );
    return { ok: true };
  });

export const unlockQuestionResultsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { questionId: string; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const qrow = await q1(`select * from questions_of_day where id = $1`, [data.questionId]);
    if (!qrow) throw new Error("Not found");
    const amount = data.amountCents || Number((qrow as any).results_price_cents) || 2000;
    const orderId = crypto.randomUUID();
    // Store as payment order via generic path
    await q(
      `insert into question_votes (question_id, user_id, option_id, paid_results)
       values ($1,$2,'pending_unlock', false)
       on conflict (question_id, user_id) do nothing`,
      [data.questionId, userId],
    ).catch(() => null);
    return { ok: true, orderId: data.questionId + ":" + userId, amountCents: amount, featureKey: "question_results" };
  });

export const fulfillQuestionResultsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    const [qid] = String(data.orderId).split(":");
    await q(
      `update question_votes set paid_results = true, payment_ref = $3
       where question_id = $1 and user_id = $2`,
      [qid, userId, data.paymentRef || ""],
    );
    await markRevenue("question_results", data.orderId, 2000);
    return { ok: true };
  });

// ─── Utility bar ─────────────────────────────────────────────────────────────

export const getUtilityBarFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q1(
    `select * from utility_bar_snapshots order by snapshot_at desc limit 1`,
  ).catch(() => null);
});

export const adminSaveUtilityBarFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      weatherJson?: string;
      fuelJson?: string;
      ratesJson?: string;
      transportTip?: string;
      outagesJson?: string;
      sponsoredBy?: string;
      sponsorLogo?: string;
      region?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requirePerm(context, "manage_utility_bar");
    await q(
      `insert into utility_bar_snapshots
       (id, region, weather_json, fuel_json, rates_json, transport_tip, outages_json, sponsored_by, sponsor_logo)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        crypto.randomUUID(),
        data.region || "KE",
        data.weatherJson || "{}",
        data.fuelJson || "{}",
        data.ratesJson || "{}",
        data.transportTip || "",
        data.outagesJson || "[]",
        data.sponsoredBy || "",
        data.sponsorLogo || "",
      ],
    );
    return { ok: true };
  });

// ─── Continue reading ────────────────────────────────────────────────────────

export const saveReadingProgressFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { articleId: string; progressPct: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) return { ok: false };
    await q(
      `insert into reading_progress (user_id, article_id, progress_pct, last_read_at)
       values ($1,$2,$3,now())
       on conflict (user_id, article_id) do update set progress_pct = $3, last_read_at = now()`,
      [userId, data.articleId, Math.min(100, Math.max(0, data.progressPct))],
    );
    return { ok: true };
  });

export const listContinueReadingFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) return [];
    return q(
      `select r.*, a.title, a.slug from reading_progress r
       join articles a on a.id = r.article_id
       where r.user_id = $1 and r.progress_pct < 90
       order by r.last_read_at desc limit 8`,
      [userId],
    ).catch(() => []);
  });

// ─── Author of the day / assignments / factcheck / tips ──────────────────────

export const getAuthorOfDayFn = createLocalFn({ method: "GET" }).handler(async () => {
  const row = await q1(
    `select a.*, p.display_name, p.handle from author_of_day a
     left join profiles p on p.user_id = a.author_id
     where a.feature_date = current_date limit 1`,
  ).catch(() => null);
  return row;
});

export const adminSetAuthorOfDayFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { authorId: string; blurb?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requirePerm(context, "manage_authors");
    await q(
      `insert into author_of_day (id, feature_date, author_id, blurb, created_by)
       values ($1, current_date, $2, $3, $4)
       on conflict (feature_date) do update set author_id = $2, blurb = $3`,
      [crypto.randomUUID(), data.authorId, data.blurb || "", userId],
    );
    return { ok: true };
  });

export const listOpenAssignmentsFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q(
    `select * from story_assignments where status = 'open' order by deadline_at nulls last limit 20`,
  ).catch(() => []);
});

export const adminSaveAssignmentFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { title: string; brief?: string; deadlineAt?: string; payCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requirePerm(context, "manage_assignments");
    const id = crypto.randomUUID();
    await q(
      `insert into story_assignments (id, title, brief, deadline_at, pay_cents, created_by)
       values ($1,$2,$3,$4::timestamptz,$5,$6)`,
      [id, data.title, data.brief || "", data.deadlineAt || null, data.payCents || 0, userId],
    );
    return { ok: true, id };
  });

export const getFactcheckTodayFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q1(
    `select * from factchecks where feature_date = current_date and status = 'published' limit 1`,
  ).catch(() => null);
});

export const adminSaveFactcheckFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { claim: string; verdict: string; explanation?: string; sourcesJson?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requirePerm(context, "manage_factcheck");
    await q(
      `insert into factchecks (id, feature_date, claim, verdict, explanation, sources_json, created_by)
       values ($1, current_date, $2, $3, $4, $5, $6)`,
      [
        crypto.randomUUID(),
        data.claim,
        data.verdict,
        data.explanation || "",
        data.sourcesJson || "[]",
        userId,
      ],
    );
    return { ok: true };
  });

export const submitNewsTipFn = createLocalFn({ method: "POST" })
  .validator((d: { body: string; email?: string; priority?: boolean; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context) || "";
    const id = crypto.randomUUID();
    const priority = !!data.priority;
    const amount = priority ? data.amountCents || 5000 : 0;
    await q(
      `insert into news_tips (id, user_id, email, body, priority, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        id,
        userId,
        data.email || "",
        data.body,
        priority,
        amount,
        priority ? "pending_payment" : "new",
      ],
    );
    if (priority && amount > 0) {
      return { ok: true, orderId: id, amountCents: amount, featureKey: "news_tip_priority" };
    }
    return { ok: true, orderId: id };
  });

export const fulfillNewsTipFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update news_tips set status = 'new', payment_ref = $2, priority = true where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await markRevenue("news_tip_priority", data.orderId, 5000);
    return { ok: true };
  });

// ─── Sponsored homepage slots ────────────────────────────────────────────────

export const startHomepageSlotFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      slotKey: string;
      brandName: string;
      headline?: string;
      imageUrl?: string;
      ctaUrl?: string;
      region?: string;
      amountCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const widget = await q1(`select * from homepage_widgets where key = $1`, [
      data.slotKey === "good_morning" ? "good_morning_sponsor" : data.slotKey,
    ]).catch(() => null);
    const amount =
      data.amountCents ||
      Number((widget as any)?.price_cents) ||
      150000;
    const id = crypto.randomUUID();
    await q(
      `insert into homepage_sponsored_slots
       (id, slot_key, brand_name, headline, image_url, cta_url, region, amount_cents, status, created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8,'pending',$9)`,
      [
        id,
        data.slotKey,
        data.brandName,
        data.headline || "",
        data.imageUrl || "",
        data.ctaUrl || "",
        data.region || "",
        amount,
        userId,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "homepage_slot" };
  });

export const fulfillHomepageSlotFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from homepage_sponsored_slots where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    await q(
      `update homepage_sponsored_slots set status = 'live', payment_ref = $2,
         starts_at = now(), ends_at = now() + interval '24 hours' where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await markRevenue("homepage_slot", data.orderId, Number((order as any).amount_cents));
    return { ok: true };
  });

export const getLiveSponsoredSlotsFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q(
    `select * from homepage_sponsored_slots
     where status = 'live' and starts_at <= now() and (ends_at is null or ends_at > now())`,
  ).catch(() => []);
});

// ─── Universal fulfill hook for habit payments ───────────────────────────────

export const fulfillHabitPaymentFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    switch (data.featureKey) {
      case "question_results":
        return fulfillQuestionResultsFn({ data } as any);
      case "news_tip_priority":
        return fulfillNewsTipFn({ data } as any);
      case "homepage_slot":
        return fulfillHomepageSlotFn({ data } as any);
      default:
        throw new Error("Unknown habit feature " + data.featureKey);
    }
  });

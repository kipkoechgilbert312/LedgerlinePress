/**
 * CV builder + storage, seeker dashboard, CV boost, top-CV review (no download),
 * employer name/logo on public cards, employer engagement earnings (LedgerlinePress toggle).
 */
import { createServerFn } from "@tanstack/react-start";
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
  return ["admin", "super_admin"].includes(String(ctx?.user?.role || ""));
}

async function markRevenue(source: string, ref: string, amount: number) {
  if (amount <= 0) return;
  await q(
    `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
     values ($1,$2,$3,$4,$5) on conflict do nothing`,
    [crypto.randomUUID(), source, ref, amount, source],
  ).catch(() => null);
}

// ─── Public jobs/advice with employer branding ───────────────────────────────

export const listPublicJobsBrandedFn = createServerFn({ method: "GET" })
  .validator((d?: { limit?: number }) => d || {})
  .handler(async ({ data }) => {
    const limit = Math.min(24, data.limit || 12);
    return q(
      `select j.id, j.title, j.slug, j.is_premium, j.employment_type, j.created_at,
              p.company_name, p.company_logo, p.company_website, p.company_about
       from jobs j
       join profiles p on p.user_id = j.company_id
       where j.status in ('open','published','approved')
       order by j.is_premium desc, j.created_at desc
       limit $1`,
      [limit],
    ).catch(() => []);
  });

// ─── Employer earn settings (LedgerlinePress) ────────────────────────────────

export const getEmployerEarnSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  return (
    (await q1(`select * from employer_earn_settings where id = 1`).catch(() => null)) || {
      enabled: false,
    }
  );
});

export const adminSaveEmployerEarnSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      enabled?: boolean;
      centsPerJobView?: number;
      centsPerAdviceView?: number;
      centsPerApplication?: number;
      dailyCapCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `insert into employer_earn_settings
       (id, enabled, cents_per_job_view, cents_per_advice_view, cents_per_application, daily_cap_cents, updated_at)
       values (1, coalesce($1,false), coalesce($2,0), coalesce($3,0), coalesce($4,0), coalesce($5,50000), now())
       on conflict (id) do update set
         enabled = coalesce($1, employer_earn_settings.enabled),
         cents_per_job_view = coalesce($2, employer_earn_settings.cents_per_job_view),
         cents_per_advice_view = coalesce($3, employer_earn_settings.cents_per_advice_view),
         cents_per_application = coalesce($4, employer_earn_settings.cents_per_application),
         daily_cap_cents = coalesce($5, employer_earn_settings.daily_cap_cents),
         updated_at = now()`,
      [
        data.enabled ?? null,
        data.centsPerJobView ?? null,
        data.centsPerAdviceView ?? null,
        data.centsPerApplication ?? null,
        data.dailyCapCents ?? null,
      ],
    );
    return { ok: true };
  });

export const creditEmployerEngagementFn = createServerFn({ method: "POST" })
  .validator((d: { companyId: string; kind: string; refKey: string }) => d)
  .handler(async ({ data }) => {
    const settings = await q1(`select * from employer_earn_settings where id = 1`);
    if (!settings || !(settings as any).enabled) return { ok: true, credited: false };
    let amount = 0;
    if (data.kind === "job_view") amount = Number((settings as any).cents_per_job_view) || 0;
    if (data.kind === "advice_view") amount = Number((settings as any).cents_per_advice_view) || 0;
    if (data.kind === "application") amount = Number((settings as any).cents_per_application) || 0;
    if (amount <= 0) return { ok: true, credited: false };

    const daySum = await q1(
      `select coalesce(sum(amount_cents),0)::int as n from employer_engagement_log
       where company_id = $1 and created_at::date = current_date`,
      [data.companyId],
    );
    if (Number((daySum as any)?.n || 0) + amount > Number((settings as any).daily_cap_cents || 50000)) {
      return { ok: true, credited: false, message: "Daily cap" };
    }
    try {
      await q(
        `insert into employer_engagement_log (id, company_id, kind, ref_key, amount_cents)
         values ($1,$2,$3,$4,$5)`,
        [crypto.randomUUID(), data.companyId, data.kind, data.refKey.slice(0, 120), amount],
      );
      await q(
        `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
         values ($1,$2,$3,'employer_engagement',$4,'available',$5) on conflict do nothing`,
        [
          crypto.randomUUID(),
          data.companyId,
          amount,
          `${data.kind}:${data.refKey}`.slice(0, 120),
          data.kind,
        ],
      ).catch(() => null);
      return { ok: true, credited: true, amountCents: amount };
    } catch {
      return { ok: true, credited: false };
    }
  });

// ─── CV templates & builder ──────────────────────────────────────────────────

export const listCvTemplatesFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from cv_templates where enabled = true order by sort_order`).catch(() => []);
});

export const saveUserCvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      title?: string;
      label: string;
      templateId: string;
      contentJson: string;
      summary?: string;
      skills?: string;
      isPublic?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const tpl = await q1(`select * from cv_templates where id = $1 or slug = $1`, [data.templateId]);
    if (tpl && (tpl as any).is_premium) {
      // allow save; premium template unlock can be via prior payment stored in content meta
      const paid = await q1(
        `select 1 from platform_revenue_ledger where source = 'cv_template_premium' and note = $1 limit 1`,
        [userId + ":" + (tpl as any).id],
      ).catch(() => null);
      // soft: still allow free templates; premium without pay falls back message
      if (!paid && Number((tpl as any).price_cents) > 0) {
        // check if user already has CV with this template (purchased)
        const owned = await q1(
          `select 1 from user_cvs where user_id = $1 and template_id = $2 limit 1`,
          [userId, (tpl as any).id],
        );
        if (!owned) {
          return {
            ok: false,
            needsPayment: true,
            productKey: "cv_template_premium",
            amountCents: Number((tpl as any).price_cents),
            templateId: (tpl as any).id,
            message: "Premium template — complete payment to use.",
          };
        }
      }
    }
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into user_cvs (id, user_id, title, label, template_id, content_json, summary, skills, is_public, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,coalesce($9,true),now())
       on conflict (id) do update set
         title = excluded.title, label = excluded.label, template_id = excluded.template_id,
         content_json = excluded.content_json, summary = excluded.summary, skills = excluded.skills,
         is_public = excluded.is_public, updated_at = now()`,
      [
        id,
        userId,
        (data.title || "My CV").slice(0, 120),
        (data.label || "General").slice(0, 60),
        data.templateId,
        data.contentJson || "{}",
        data.summary || "",
        data.skills || "",
        data.isPublic ?? true,
      ],
    );
    await q(
      `update profiles set job_role = case when job_role = '' then 'seeker' else job_role end,
         resume_text = left($2, 2000)
       where user_id = $1`,
      [userId, data.summary || data.skills || ""],
    ).catch(() => null);
    return { ok: true, id };
  });

export const myCvsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) return [];
    return q(
      `select * from user_cvs where user_id = $1 order by updated_at desc`,
      [userId],
    ).catch(() => []);
  });

/** Employer resume search — boosted first, non-boosted still listed */
export const searchCvsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { label?: string; q?: string; limit?: number; cursor?: number }) => d || {})
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    // optional: require employer or resume_search product — keep open to employers
    const limit = Math.min(40, data.limit || 20);
    const offset = data.cursor || 0;
    const rows = await q(
      `select c.id, c.title, c.label, c.summary, c.skills, c.boost_until, c.boost_score, c.views,
              p.display_name, p.headline, p.city
       from user_cvs c
       join profiles p on p.user_id = c.user_id
       where c.is_public = true and c.status = 'active'
         and ($1 = '' or c.label ilike '%' || $1 || '%')
         and ($2 = '' or c.summary ilike '%' || $2 || '%' or c.skills ilike '%' || $2 || '%' or c.title ilike '%' || $2 || '%')
       order by
         case when c.boost_until is not null and c.boost_until > now() then 0 else 1 end,
         c.boost_score desc,
         c.updated_at desc
       limit $3 offset $4`,
      [data.label || "", data.q || "", limit, offset],
    ).catch(() => []);
    return { items: rows, nextCursor: rows.length === limit ? offset + limit : null };
  });

export const startCvBoostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { cvId: string; days?: number; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const cv = await q1(`select id, user_id from user_cvs where id = $1`, [data.cvId]);
    if (!cv || String((cv as any).user_id) !== userId) throw new Error("Not your CV");
    const days = data.days || 7;
    const amount = data.amountCents ?? 25000;
    const id = crypto.randomUUID();
    await q(
      `insert into cv_boost_orders (id, user_id, cv_id, amount_cents, days, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [id, userId, data.cvId, amount, days],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "cv_boost" };
  });

export const fulfillCvBoostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from cv_boost_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    if (String((order as any).user_id) !== uid(context) && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    const days = Number((order as any).days) || 7;
    await q(
      `update cv_boost_orders set status = 'paid', payment_ref = $2 where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `update user_cvs set
         boost_until = greatest(coalesce(boost_until, now()), now()) + ($2 || ' days')::interval,
         boost_score = boost_score + 10,
         updated_at = now()
       where id = $1`,
      [(order as any).cv_id, String(days)],
    );
    await markRevenue("cv_boost", data.orderId, Number((order as any).amount_cents));
    return { ok: true };
  });

export const listTopCvReviewsFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(
    `select id, title, label, body_preview, hires_helped, price_cents from top_cv_reviews
     where enabled = true order by sort_order`,
  ).catch(() => []);
});

export const startTopCvReviewOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { reviewId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const rev = await q1(`select * from top_cv_reviews where id = $1`, [data.reviewId]);
    if (!rev) throw new Error("Not found");
    const id = crypto.randomUUID();
    const amount = Number((rev as any).price_cents) || 5000;
    await q(
      `insert into top_cv_review_orders (id, user_id, review_id, amount_cents, status)
       values ($1,$2,$3,$4,'pending')`,
      [id, userId, data.reviewId, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "top_cv_review" };
  });

export const fulfillTopCvReviewFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from top_cv_review_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    if (String((order as any).user_id) !== uid(context) && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    await q(
      `update top_cv_review_orders set status = 'paid', payment_ref = $2 where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await markRevenue("top_cv_review", data.orderId, Number((order as any).amount_cents));
    const rev = await q1(`select * from top_cv_reviews where id = $1`, [(order as any).review_id]);
    // Review only — return preview body, never a downloadable file
    return {
      ok: true,
      review: {
        title: (rev as any)?.title,
        label: (rev as any)?.label,
        bodyPreview: (rev as any)?.body_preview,
        hiresHelped: (rev as any)?.hires_helped,
        note: "Review access only — download is not included.",
      },
    };
  });

export const seekerDashboardStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const apps = await q1(
      `select count(*)::int as n from job_applications where seeker_id = $1`,
      [userId],
    ).catch(() => ({ n: 0 }));
    const cvs = await q1(
      `select count(*)::int as n from user_cvs where user_id = $1`,
      [userId],
    ).catch(() => ({ n: 0 }));
    const boosted = await q1(
      `select count(*)::int as n from user_cvs where user_id = $1 and boost_until > now()`,
      [userId],
    ).catch(() => ({ n: 0 }));
    const applications = await q(
      `select a.status, a.created_at, j.title, j.slug,
              p.company_name, p.company_logo
       from job_applications a
       join jobs j on j.id = a.job_id
       left join profiles p on p.user_id = j.company_id
       where a.seeker_id = $1
       order by a.created_at desc limit 30`,
      [userId],
    ).catch(() => []);
    return {
      applicationsCount: Number((apps as any)?.n || 0),
      cvsCount: Number((cvs as any)?.n || 0),
      boostedCount: Number((boosted as any)?.n || 0),
      applications,
    };
  });

/**
 * Daily revenue suite: bumps, promoted posts, alerts, lead credits,
 * jobseeker boost, live pins, daily quiz. Admin enable/disable + STK.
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
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

function userIdOf(context: any): string | null {
  return context?.user?.id || context?.session?.userId || null;
}

function isStaff(context: any): boolean {
  const u = context?.user;
  return !!(u?.isStaff || u?.role === "admin" || u?.role === "editor" || u?.role === "staff");
}

async function requireFeature(key: string) {
  const row = await q1(
    `select enabled, price_cents, duration_hours, label, extra, currency
     from daily_revenue_settings where feature_key = $1`,
    [key],
  );
  if (!row || (row as any).enabled === false) {
    throw new Error("This feature is currently disabled by LedgerlinePress.");
  }
  // Also respect feature_registry if present
  const reg = await q1(`select enabled from feature_registry where key = $1`, [key]).catch(() => null);
  if (reg && (reg as any).enabled === false) {
    throw new Error("This feature is currently disabled by LedgerlinePress.");
  }
  return row as any;
}

async function markRevenue(source: string, refId: string, amountCents: number, note: string) {
  if (amountCents <= 0) return;
  try {
    await q(
      `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
       values ($1,$2,$3,$4,$5) on conflict do nothing`,
      [crypto.randomUUID(), source, refId, amountCents, note],
    ).catch(() => null);
  } catch {
    /* optional table */
  }
}

// ─── LedgerlinePress settings ──────────────────────────────────────────────────────────

export const listDailyRevenueSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(`select * from daily_revenue_settings order by feature_key`);
    return { settings: rows };
  } catch {
    return { settings: [] };
  }
});

export const adminSetDailyRevenueSettingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      featureKey: string;
      enabled?: boolean;
      priceCents?: number;
      durationHours?: number;
      label?: string;
      description?: string;
      extra?: Record<string, any>;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isStaff(context) && !(context as any)?.user) {
      /* desk auth middleware should gate */
    }
    await q(
      `insert into daily_revenue_settings (feature_key, enabled, price_cents, duration_hours, label, description, extra, updated_at)
       values ($1, coalesce($2,true), coalesce($3,0), coalesce($4,24), coalesce($5,''), coalesce($6,''), coalesce($7::jsonb,'{}'), now())
       on conflict (feature_key) do update set
         enabled = coalesce($2, daily_revenue_settings.enabled),
         price_cents = coalesce($3, daily_revenue_settings.price_cents),
         duration_hours = coalesce($4, daily_revenue_settings.duration_hours),
         label = case when $5 is null or $5 = '' then daily_revenue_settings.label else $5 end,
         description = case when $6 is null then daily_revenue_settings.description else $6 end,
         extra = case when $7 is null then daily_revenue_settings.extra else $7::jsonb end,
         updated_at = now()`,
      [
        data.featureKey,
        data.enabled ?? null,
        data.priceCents ?? null,
        data.durationHours ?? null,
        data.label ?? null,
        data.description ?? null,
        data.extra ? JSON.stringify(data.extra) : null,
      ],
    );
    // Sync feature_registry enabled flag
    await q(
      `update feature_registry set enabled = coalesce($2, enabled) where key = $1`,
      [data.featureKey, data.enabled ?? null],
    ).catch(() => null);
    await q(
      `update feature_stk_enabled set enabled = coalesce($2, enabled) where feature_key = $1`,
      [data.featureKey, data.enabled ?? null],
    ).catch(() => null);
    return { ok: true };
  });

export const adminListDailyRevenueOrdersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const [bumps, promos, alerts, leads, boosts, pins, quizzes] = await Promise.all([
      q(`select 'classified_bump' as kind, id, user_id, amount_cents, status, created_at from classified_bump_orders order by created_at desc limit 30`).catch(() => []),
      q(`select 'promoted_post' as kind, id, user_id, amount_cents, status, created_at from promoted_posts order by created_at desc limit 30`).catch(() => []),
      q(`select 'news_alerts' as kind, id, user_id, amount_cents, status, created_at from news_alert_subs order by created_at desc limit 30`).catch(() => []),
      q(`select 'lead_credits' as kind, id, user_id, amount_cents, status, created_at from lead_credit_orders order by created_at desc limit 30`).catch(() => []),
      q(`select 'jobseeker_boost' as kind, id, user_id, amount_cents, status, created_at from jobseeker_boosts order by created_at desc limit 30`).catch(() => []),
      q(`select 'live_pin' as kind, id, user_id, amount_cents, status, created_at from live_pins order by created_at desc limit 30`).catch(() => []),
      q(`select 'daily_quiz' as kind, id, user_id, amount_cents, status, created_at from daily_quiz_entries order by created_at desc limit 30`).catch(() => []),
    ]);
    const orders = [...bumps, ...promos, ...alerts, ...leads, ...boosts, ...pins, ...quizzes].sort(
      (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return { orders: orders.slice(0, 80) };
  });

// ─── 1. Classified bump ──────────────────────────────────────────────────────

export const bumpClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { listingId: string; autoRenew?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    const cfg = await requireFeature("classified_bump");
    const listing = await q1(`select id, user_id from classified_listings where id = $1`, [
      data.listingId,
    ]);
    if (!listing) throw new Error("Listing not found");
    if ((listing as any).user_id !== userId && !isStaff(context)) {
      throw new Error("Not your listing");
    }
    const orderId = crypto.randomUUID();
    const amount = Number(cfg.price_cents || 5000);
    const hours = Number(cfg.duration_hours || 24);
    await q(
      `insert into classified_bump_orders (id, listing_id, user_id, amount_cents, hours, auto_renew, status)
       values ($1,$2,$3,$4,$5,$6,'pending')`,
      [orderId, data.listingId, userId, amount, hours, !!data.autoRenew],
    );
    return {
      ok: true,
      orderId,
      amountCents: amount,
      featureKey: "classified_bump",
      message: "Complete payment to bump your listing.",
    };
  });

export const fulfillClassifiedBumpFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from classified_bump_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Order not found");
    if ((order as any).status === "paid") return { ok: true, message: "Already active" };
    const hours = Number((order as any).hours || 24);
    await q(
      `update classified_bump_orders set status = 'paid', paid_at = now(), payment_ref = $2 where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `update classified_listings set
         bumped_until = greatest(coalesce(bumped_until, now()), now()) + ($2 || ' hours')::interval,
         bump_auto_renew = $3,
         updated_at = now()
       where id = $1`,
      [(order as any).listing_id, String(hours), !!(order as any).auto_renew],
    ).catch(async () => {
      await q(
        `update classified_listings set
           bumped_until = greatest(coalesce(bumped_until, now()), now()) + ($2 || ' hours')::interval,
           bump_auto_renew = $3
         where id = $1`,
        [(order as any).listing_id, String(hours), !!(order as any).auto_renew],
      );
    });
    await markRevenue("classified_bump", data.orderId, Number((order as any).amount_cents), "Classified bump");
    return { ok: true, message: "Listing bumped to the top." };
  });

// ─── 2. Promoted posts ───────────────────────────────────────────────────────

export const createPromotedPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      postId?: string;
      title: string;
      body?: string;
      imageUrl?: string;
      linkUrl?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    const cfg = await requireFeature("promoted_post");
    const id = crypto.randomUUID();
    const amount = Number(cfg.price_cents || 10000);
    await q(
      `insert into promoted_posts
       (id, post_id, user_id, title, body, image_url, link_url, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,'pending')`,
      [
        id,
        data.postId || "",
        userId,
        data.title,
        data.body || "",
        data.imageUrl || "",
        data.linkUrl || "",
        amount,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "promoted_post" };
  });

export const fulfillPromotedPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(`select * from promoted_posts where id = $1`, [data.orderId]);
    if (!row) throw new Error("Not found");
    const hours = 24;
    await q(
      `update promoted_posts set status = 'live', payment_ref = $2,
         start_at = now(), end_at = now() + ($3 || ' hours')::interval
       where id = $1`,
      [data.orderId, data.paymentRef || "", String(hours)],
    );
    await markRevenue("promoted_post", data.orderId, Number((row as any).amount_cents), "Promoted post");
    return { ok: true, message: "Post promoted for 24 hours." };
  });

export const listLivePromotedPostsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    await q(
      `update promoted_posts set status = 'expired' where status = 'live' and end_at < now()`,
    ).catch(() => null);
    const rows = await q(
      `select id, title, body, image_url, link_url, end_at from promoted_posts
       where status = 'live' and (end_at is null or end_at > now())
       order by start_at desc limit 20`,
    );
    return { posts: rows };
  } catch {
    return { posts: [] };
  }
});

// ─── 3. News alerts ──────────────────────────────────────────────────────────

export const subscribeNewsAlertsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      channel: "sms" | "whatsapp";
      phone: string;
      planId?: string;
      topics?: string[];
      counties?: string[];
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    const cfg = await requireFeature("news_alerts");
    let amount = Number(cfg.price_cents || 5000);
    let days = 7;
    try {
      const extra = typeof cfg.extra === "string" ? JSON.parse(cfg.extra) : cfg.extra || {};
      const plan = (extra.plans || []).find((p: any) => p.id === (data.planId || "weekly"));
      if (plan) {
        amount = Number(plan.price_cents);
        days = Number(plan.days);
      }
    } catch {
      /* */
    }
    const id = crypto.randomUUID();
    await q(
      `insert into news_alert_subs
       (id, user_id, channel, phone, topics, counties, plan_id, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,'pending')`,
      [
        id,
        userId,
        data.channel || "sms",
        data.phone,
        JSON.stringify(data.topics || []),
        JSON.stringify(data.counties || []),
        data.planId || "weekly",
        amount,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "news_alerts", days };
  });

export const fulfillNewsAlertsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; days?: number }) => d)
  .handler(async ({ data }) => {
    const row = await q1(`select * from news_alert_subs where id = $1`, [data.orderId]);
    if (!row) throw new Error("Not found");
    const days = data.days || ((row as any).plan_id === "monthly" ? 30 : 7);
    await q(
      `update news_alert_subs set status = 'active', payment_ref = $2,
         starts_at = now(), ends_at = now() + ($3 || ' days')::interval
       where id = $1`,
      [data.orderId, data.paymentRef || "", String(days)],
    );
    await markRevenue("news_alerts", data.orderId, Number((row as any).amount_cents), "News alerts");
    return { ok: true, message: "Alerts subscription active." };
  });

// ─── 4. Lead credits ─────────────────────────────────────────────────────────

export const buyLeadCreditsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { packIndex?: number; credits?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    const cfg = await requireFeature("lead_credits");
    let credits = data.credits || 10;
    let amount = credits * Number(cfg.price_cents || 2000);
    try {
      const extra = typeof cfg.extra === "string" ? JSON.parse(cfg.extra) : cfg.extra || {};
      const packs = extra.pack_sizes || [];
      const pack = packs[data.packIndex ?? 0] || packs[0];
      if (pack) {
        credits = Number(pack.n);
        amount = Number(pack.price_cents);
      }
    } catch {
      /* */
    }
    const id = crypto.randomUUID();
    await q(
      `insert into lead_credit_orders (id, user_id, credits, amount_cents, status)
       values ($1,$2,$3,$4,'pending')`,
      [id, userId, credits, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, credits, featureKey: "lead_credits" };
  });

export const fulfillLeadCreditsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from lead_credit_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    if ((order as any).status === "paid") return { ok: true };
    await q(
      `update lead_credit_orders set status = 'paid', paid_at = now(), payment_ref = $2 where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `insert into lead_credit_accounts (user_id, balance, updated_at)
       values ($1,$2,now())
       on conflict (user_id) do update set balance = lead_credit_accounts.balance + $2, updated_at = now()`,
      [(order as any).user_id, (order as any).credits],
    );
    await markRevenue("lead_credits", data.orderId, Number((order as any).amount_cents), "Lead credits");
    return { ok: true, message: `Added ${(order as any).credits} lead credits.` };
  });

export const myLeadCreditsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = userIdOf(context);
    if (!userId) return { balance: 0 };
    const row = await q1(`select balance from lead_credit_accounts where user_id = $1`, [userId]);
    return { balance: Number((row as any)?.balance || 0) };
  });

export const submitLeadFn = createServerFn({ method: "POST" })
  .validator((d: { formId: string; payload: Record<string, string> }) => d)
  .handler(async ({ data }) => {
    const form = await q1(`select * from lead_forms where id = $1 and active = true`, [data.formId]);
    if (!form) throw new Error("Form not found");
    const owner = (form as any).owner_user_id;
    const acct = await q1(`select balance from lead_credit_accounts where user_id = $1`, [owner]);
    const balance = Number((acct as any)?.balance || 0);
    if (balance < 1) {
      throw new Error("This business is not accepting leads right now.");
    }
    await q(
      `update lead_credit_accounts set balance = balance - 1, updated_at = now() where user_id = $1 and balance >= 1`,
      [owner],
    );
    const id = crypto.randomUUID();
    await q(
      `insert into lead_submissions (id, form_id, owner_user_id, payload, credit_charged)
       values ($1,$2,$3,$4::jsonb,true)`,
      [id, data.formId, owner, JSON.stringify(data.payload || {})],
    );
    return { ok: true, message: "Submitted. The business will contact you." };
  });

export const createLeadFormFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { title: string; articleSlug?: string; ctaLabel?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    await requireFeature("lead_credits");
    const id = crypto.randomUUID();
  const title = data.title.trim();
  const slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "lead-form";
  const slug = `${slugBase}-${id.slice(0, 8)}`;
  await q(
    `insert into lead_forms
       (id, name, slug, headline, owner_user_id, title, article_slug, cta_label)
     values ($1,$2,$3,$2,$4,$2,$5,$6)`,
    [id, title, slug, userId, data.articleSlug || "", data.ctaLabel || "Get a quote"],
  );
  return { ok: true, formId: id };
  });

// ─── 5. Jobseeker boost ──────────────────────────────────────────────────────

export const purchaseJobseekerBoostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { days?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    const cfg = await requireFeature("jobseeker_boost");
    const days = data.days || 7;
    const amount = Number(cfg.price_cents || 15000);
    const id = crypto.randomUUID();
    await q(
      `insert into jobseeker_boosts (id, user_id, amount_cents, days, status)
       values ($1,$2,$3,$4,'pending')`,
      [id, userId, amount, days],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "jobseeker_boost" };
  });

export const fulfillJobseekerBoostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(`select * from jobseeker_boosts where id = $1`, [data.orderId]);
    if (!row) throw new Error("Not found");
    const days = Number((row as any).days || 7);
    await q(
      `update jobseeker_boosts set status = 'active', payment_ref = $2,
         starts_at = now(), ends_at = now() + ($3 || ' days')::interval
       where id = $1`,
      [data.orderId, data.paymentRef || "", String(days)],
    );
    await q(
      `update profiles set jobseeker_boosted_until =
         greatest(coalesce(jobseeker_boosted_until, now()), now()) + ($2 || ' days')::interval
       where user_id = $1 or id = $1`,
      [(row as any).user_id, String(days)],
    ).catch(() => null);
    await markRevenue("jobseeker_boost", data.orderId, Number((row as any).amount_cents), "Jobseeker boost");
    return { ok: true, message: "Profile boost active." };
  });

// ─── 6. Live pin / banner ────────────────────────────────────────────────────

export const purchaseLivePinFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      livePostId: string;
      pinType?: "message" | "banner";
      message?: string;
      imageUrl?: string;
      linkUrl?: string;
      minutes?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    const cfg = await requireFeature("live_pin");
    const minutes = data.minutes || 15;
    const amount = Number(cfg.price_cents || 3000);
    const id = crypto.randomUUID();
    await q(
      `insert into live_pins
       (id, live_post_id, user_id, pin_type, message, image_url, link_url, amount_cents, minutes, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending')`,
      [
        id,
        data.livePostId,
        userId,
        data.pinType || "message",
        data.message || "",
        data.imageUrl || "",
        data.linkUrl || "",
        amount,
        minutes,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "live_pin" };
  });

export const fulfillLivePinFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(`select * from live_pins where id = $1`, [data.orderId]);
    if (!row) throw new Error("Not found");
    const minutes = Number((row as any).minutes || 15);
    await q(
      `update live_pins set status = 'live', payment_ref = $2,
         start_at = now(), end_at = now() + ($3 || ' minutes')::interval
       where id = $1`,
      [data.orderId, data.paymentRef || "", String(minutes)],
    );
    await markRevenue("live_pin", data.orderId, Number((row as any).amount_cents), "Live pin");
    return { ok: true, message: "Pin is live on the stream." };
  });

export const getActiveLivePinsFn = createServerFn({ method: "GET" })
  .validator((d: { livePostId: string }) => d)
  .handler(async ({ data }) => {
    try {
      await q(
        `update live_pins set status = 'expired' where status = 'live' and end_at < now()`,
      ).catch(() => null);
      const rows = await q(
        `select * from live_pins where live_post_id = $1 and status = 'live'
           and (end_at is null or end_at > now())
         order by start_at desc limit 10`,
        [data.livePostId],
      );
      return { pins: rows };
    } catch {
      return { pins: [] };
    }
  });

// ─── 7. Daily quiz ───────────────────────────────────────────────────────────

export const getTodayQuizFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    let quiz = await q1(`select * from daily_quizzes where quiz_date = $1::date`, [today]);
    if (!quiz) {
      // optional: return latest open
      quiz = await q1(
        `select * from daily_quizzes where status = 'open' order by quiz_date desc limit 1`,
      );
    }
    if (!quiz) return { quiz: null };
    let options: any[] = [];
    try {
      options = JSON.parse((quiz as any).options_json || "[]");
    } catch {
      options = [];
    }
    // hide correct answer while open
    if ((quiz as any).status === "open") {
      options = options.map((o) => ({ id: o.id, label: o.label }));
    }
    return {
      quiz: {
        id: (quiz as any).id,
        title: (quiz as any).title,
        question: (quiz as any).question,
        options,
        entryPriceCents: (quiz as any).entry_price_cents,
        potCents: (quiz as any).pot_cents,
        entrantCount: (quiz as any).entrant_count,
        status: (quiz as any).status,
        endsAt: (quiz as any).ends_at,
        quizDate: (quiz as any).quiz_date,
      },
    };
  } catch {
    return { quiz: null };
  }
});

export const enterDailyQuizFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { quizId: string; optionId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = userIdOf(context);
    if (!userId) throw new Error("Sign in required");
    await requireFeature("daily_quiz");
    const quiz = await q1(`select * from daily_quizzes where id = $1`, [data.quizId]);
    if (!quiz || (quiz as any).status !== "open") throw new Error("Quiz is closed.");
    if ((quiz as any).ends_at && new Date((quiz as any).ends_at) < new Date()) {
      throw new Error("Quiz entry window ended.");
    }
    const existing = await q1(
      `select id from daily_quiz_entries where quiz_id = $1 and user_id = $2`,
      [data.quizId, userId],
    );
    if (existing) throw new Error("You already entered today's quiz.");
    const amount = Number((quiz as any).entry_price_cents || 2000);
    const id = crypto.randomUUID();
    await q(
      `insert into daily_quiz_entries (id, quiz_id, user_id, option_id, amount_cents, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [id, data.quizId, userId, data.optionId, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "daily_quiz" };
  });

export const fulfillDailyQuizEntryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const entry = await q1(`select * from daily_quiz_entries where id = $1`, [data.orderId]);
    if (!entry) throw new Error("Not found");
    if ((entry as any).status === "paid") return { ok: true };
    await q(
      `update daily_quiz_entries set status = 'paid', payment_ref = $2 where id = $1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `update daily_quizzes set pot_cents = pot_cents + $2, entrant_count = entrant_count + 1 where id = $1`,
      [(entry as any).quiz_id, (entry as any).amount_cents],
    );
    await markRevenue(
      "daily_quiz",
      data.orderId,
      Math.round(Number((entry as any).amount_cents) * 0.1),
      "Quiz platform fee (est)",
    );
    return { ok: true, message: "Entry confirmed. Good luck!" };
  });

export const adminSaveDailyQuizFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      title: string;
      question: string;
      options: Array<{ id?: string; label: string; correct?: boolean }>;
      quizDate?: string;
      entryPriceCents?: number;
      endsAt?: string | null;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const uid = userIdOf(context) || "admin";
    const cfg = await q1(`select * from daily_revenue_settings where feature_key = 'daily_quiz'`).catch(
      () => null,
    );
    const date = data.quizDate || new Date().toISOString().slice(0, 10);
    const options = (data.options || []).map((o, i) => ({
      id: o.id || `o${i + 1}`,
      label: o.label,
      correct: !!o.correct,
    }));
    const correct = options.find((o) => o.correct)?.id || "";
    const id = crypto.randomUUID();
    await q(
      `insert into daily_quizzes
       (id, title, question, options_json, quiz_date, entry_price_cents, platform_fee_bps,
        status, correct_option_id, ends_at, created_by)
       values ($1,$2,$3,$4,$5::date,$6,$7,'open',$8,$9::timestamptz,$10)
       on conflict (quiz_date) do update set
         title = excluded.title,
         question = excluded.question,
         options_json = excluded.options_json,
         entry_price_cents = excluded.entry_price_cents,
         correct_option_id = excluded.correct_option_id,
         ends_at = excluded.ends_at`,
      [
        id,
        data.title,
        data.question,
        JSON.stringify(options),
        date,
        data.entryPriceCents ?? Number((cfg as any)?.price_cents || 2000),
        1000,
        correct,
        data.endsAt || null,
        uid,
      ],
    );
    return { ok: true };
  });

export const adminSettleDailyQuizFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { quizId: string; correctOptionId?: string }) => d)
  .handler(async ({ data }) => {
    const quiz = await q1(`select * from daily_quizzes where id = $1`, [data.quizId]);
    if (!quiz) throw new Error("Quiz not found");
    const correct = data.correctOptionId || (quiz as any).correct_option_id;
    await q(`update daily_quizzes set correct_option_id = $2 where id = $1`, [data.quizId, correct]);
    await q(
      `update daily_quiz_entries set status = 'lost' where quiz_id = $1 and status = 'paid' and option_id <> $2`,
      [data.quizId, correct],
    );
    await q(
      `update daily_quiz_entries set status = 'won' where quiz_id = $1 and status = 'paid' and option_id = $2`,
      [data.quizId, correct],
    );
    const winners = await q(
      `select * from daily_quiz_entries where quiz_id = $1 and status = 'won'`,
      [data.quizId],
    );
    const pot = Number((quiz as any).pot_cents || 0);
    const feeBps = Number((quiz as any).platform_fee_bps || 1000);
    const fee = Math.round((pot * feeBps) / 10000);
    const prizePool = Math.max(0, pot - fee);
    const share = winners.length ? Math.floor(prizePool / winners.length) : 0;
    // Prize payouts would credit wallets — best-effort note
    await q(
      `update daily_quizzes set status = 'settled', settled_at = now(), pot_cents = $2 where id = $1`,
      [data.quizId, pot],
    );
    await markRevenue("daily_quiz_fee", data.quizId, fee, `Quiz fee · ${winners.length} winners · share ${share}`);
    if (share > 0) {
      for (const w of winners as any[]) {
        try {
          await q(
            `insert into wallet_balances (user_id, balance_cents) values ($1,$2)
             on conflict (user_id) do update set balance_cents = wallet_balances.balance_cents + $2`,
            [w.user_id, share],
          );
        } catch {
          /* wallet table may differ */
        }
      }
    }
    return {
      ok: true,
      winners: winners.length,
      prizeEachCents: share,
      platformFeeCents: fee,
    };
  });

/** Generic payment fulfill router used by STK callback / “I paid” buttons */
export const fulfillDailyRevenuePaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const ref = data.paymentRef || "";
    const id = data.orderId;
    switch (data.featureKey) {
      case "classified_bump": {
        const order = await q1(`select * from classified_bump_orders where id = $1`, [id]);
        if (!order) throw new Error("Order not found");
        if ((order as any).status === "paid") return { ok: true };
        const hours = Number((order as any).hours || 24);
        await q(`update classified_bump_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`, [id, ref]);
        await q(
          `update classified_listings set bumped_until = greatest(coalesce(bumped_until, now()), now()) + ($2 || ' hours')::interval, bump_auto_renew=$3 where id=$1`,
          [(order as any).listing_id, String(hours), !!(order as any).auto_renew],
        ).catch(() => null);
        await markRevenue("classified_bump", id, Number((order as any).amount_cents), "Classified bump");
        return { ok: true, message: "Listing bumped." };
      }
      case "promoted_post": {
        const row = await q1(`select * from promoted_posts where id = $1`, [id]);
        if (!row) throw new Error("Not found");
        await q(`update promoted_posts set status='live', payment_ref=$2, start_at=now(), end_at=now()+ interval '24 hours' where id=$1`, [id, ref]);
        await markRevenue("promoted_post", id, Number((row as any).amount_cents), "Promoted post");
        return { ok: true, message: "Post promoted." };
      }
      case "news_alerts": {
        const row = await q1(`select * from news_alert_subs where id = $1`, [id]);
        if (!row) throw new Error("Not found");
        const days = (row as any).plan_id === "monthly" ? 30 : 7;
        await q(`update news_alert_subs set status='active', payment_ref=$2, starts_at=now(), ends_at=now()+($3||' days')::interval where id=$1`, [id, ref, String(days)]);
        await markRevenue("news_alerts", id, Number((row as any).amount_cents), "News alerts");
        return { ok: true, message: "Alerts active." };
      }
      case "lead_credits": {
        const order = await q1(`select * from lead_credit_orders where id = $1`, [id]);
        if (!order) throw new Error("Not found");
        if ((order as any).status === "paid") return { ok: true };
        await q(`update lead_credit_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`, [id, ref]);
        await q(
          `insert into lead_credit_accounts (user_id, balance, updated_at) values ($1,$2,now())
           on conflict (user_id) do update set balance = lead_credit_accounts.balance + $2, updated_at=now()`,
          [(order as any).user_id, (order as any).credits],
        );
        await markRevenue("lead_credits", id, Number((order as any).amount_cents), "Lead credits");
        return { ok: true, message: "Credits added." };
      }
      case "jobseeker_boost": {
        const row = await q1(`select * from jobseeker_boosts where id = $1`, [id]);
        if (!row) throw new Error("Not found");
        const days = Number((row as any).days || 7);
        await q(`update jobseeker_boosts set status='active', payment_ref=$2, starts_at=now(), ends_at=now()+($3||' days')::interval where id=$1`, [id, ref, String(days)]);
        await q(
          `update profiles set jobseeker_boosted_until = greatest(coalesce(jobseeker_boosted_until, now()), now()) + ($2 || ' days')::interval where user_id=$1 or id=$1`,
          [(row as any).user_id, String(days)],
        ).catch(() => null);
        await markRevenue("jobseeker_boost", id, Number((row as any).amount_cents), "Jobseeker boost");
        return { ok: true, message: "Boost active." };
      }
      case "live_pin": {
        const row = await q1(`select * from live_pins where id = $1`, [id]);
        if (!row) throw new Error("Not found");
        const minutes = Number((row as any).minutes || 15);
        await q(`update live_pins set status='live', payment_ref=$2, start_at=now(), end_at=now()+($3||' minutes')::interval where id=$1`, [id, ref, String(minutes)]);
        await markRevenue("live_pin", id, Number((row as any).amount_cents), "Live pin");
        return { ok: true, message: "Pin live." };
      }
      case "daily_quiz": {
        const entry = await q1(`select * from daily_quiz_entries where id = $1`, [id]);
        if (!entry) throw new Error("Not found");
        if ((entry as any).status === "paid") return { ok: true };
        await q(`update daily_quiz_entries set status='paid', payment_ref=$2 where id=$1`, [id, ref]);
        await q(`update daily_quizzes set pot_cents = pot_cents + $2, entrant_count = entrant_count + 1 where id=$1`, [(entry as any).quiz_id, (entry as any).amount_cents]);
        await markRevenue("daily_quiz", id, Math.round(Number((entry as any).amount_cents) * 0.1), "Quiz fee est");
        return { ok: true, message: "Entry confirmed." };
      }
      default:
        throw new Error("Unknown feature: " + data.featureKey);
    }
  });

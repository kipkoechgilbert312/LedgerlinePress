/**
 * Complete remaining daily-revenue features:
 * homepage takeover, directory verified, newsletter sponsor, tender alerts,
 * author memberships, application boost, CV upsell, API licenses, data reports,
 * prediction contests, live gifts, affiliates.
 * Admin manage + auto-approve flags + STK/PayPal/wallet wiring via fulfillAllRevenueFn.
 */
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
  return ctx?.userId || ctx?.user?.id || ctx?.session?.userId || null;
}
function staff(ctx: any) {
  const u = ctx?.user;
  return !!(u?.isStaff || ["admin", "editor", "staff"].includes(u?.role));
}

async function requireFeature(key: string) {
  const row = await q1(
    `select * from daily_revenue_settings where feature_key = $1`,
    [key],
  );
  if (!row || (row as any).enabled === false) {
    throw new Error("This feature is currently disabled by LedgerlinePress.");
  }
  return row as any;
}

async function autoApprove(featureKey: string): Promise<boolean> {
  try {
    const s = await q1(`select revenue_auto_approve_json from site_settings where id = 1`);
    const j = JSON.parse(String((s as any)?.revenue_auto_approve_json || "{}"));
    return j[featureKey] === true;
  } catch {
    return true;
  }
}

async function markRevenue(source: string, refId: string, amountCents: number, note: string) {
  if (amountCents <= 0) return;
  await q(
    `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
     values ($1,$2,$3,$4,$5) on conflict do nothing`,
    [crypto.randomUUID(), source, refId, amountCents, note],
  ).catch(() => null);
}

function parseExtra(row: any): any {
  try {
    return typeof row.extra === "string" ? JSON.parse(row.extra) : row.extra || {};
  } catch {
    return {};
  }
}

// ─── Admin: automation flags ─────────────────────────────────────────────────

export const adminGetRevenueAutomationFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!staff(context)) throw new Error("Admins only");
    const s = await q1(`select revenue_auto_approve_json from site_settings where id = 1`);
    let flags: Record<string, boolean> = {};
    try {
      flags = JSON.parse(String((s as any)?.revenue_auto_approve_json || "{}"));
    } catch {
      /* */
    }
    const settings = await q(`select * from daily_revenue_settings order by feature_key`).catch(() => []);
    return { flags, settings };
  });

export const adminSetRevenueAutomationFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { flags: Record<string, boolean> }) => d)
  .handler(async ({ data, context }) => {
    if (!staff(context)) throw new Error("Admins only");
    await q(
      `update site_settings set revenue_auto_approve_json = $1, updated_at = now() where id = 1`,
      [JSON.stringify(data.flags || {})],
    );
    return { ok: true };
  });

// ─── 1. Homepage / For You daily takeover ─────────────────────────────────────

export const startHomepageTakeoverFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      brandName: string;
      headline: string;
      body?: string;
      ctaLabel?: string;
      ctaUrl?: string;
      imageUrl?: string;
      amountCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("homepage_takeover");
    const amount = data.amountCents || Number(feat.price_cents) || 500000;
    // Only one live/scheduled at a time for the next 24h window if max_concurrent=1
    const live = await q1(
      `select id from homepage_takeovers where status in ('live','scheduled','paid')
       and coalesce(ends_at, now()) > now() limit 1`,
    ).catch(() => null);
    if (live) {
      // Still allow booking for future — admin schedules
    }
    const id = crypto.randomUUID();
    await q(
      `insert into homepage_takeovers
       (id, user_id, brand_name, headline, body, cta_label, cta_url, image_url, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending')`,
      [
        id,
        userId,
        data.brandName || "",
        data.headline || "",
        data.body || "",
        data.ctaLabel || "Learn more",
        data.ctaUrl || "",
        data.imageUrl || "",
        amount,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "homepage_takeover" };
  });

export const fulfillHomepageTakeoverFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from homepage_takeovers where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const auto = await autoApprove("homepage_takeover");
    const status = auto ? "live" : "paid";
    const hours = 24;
    await q(
      `update homepage_takeovers set status=$2, payment_ref=$3,
         starts_at = case when $2='live' then now() else starts_at end,
         ends_at = case when $2='live' then now() + ($4||' hours')::interval else ends_at end
       where id=$1`,
      [data.orderId, status, data.paymentRef || "", String(hours)],
    );
    await markRevenue("homepage_takeover", data.orderId, Number((order as any).amount_cents), "takeover");
    return { ok: true, status };
  });

export const getLiveHomepageTakeoverFn = createLocalFn({ method: "GET" }).handler(async () => {
  const row = await q1(
    `select * from homepage_takeovers
     where status = 'live' and starts_at <= now() and (ends_at is null or ends_at > now())
     order by starts_at desc limit 1`,
  ).catch(() => null);
  return row;
});

export const adminScheduleTakeoverFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string; startsAt?: string; endsAt?: string }) => d)
  .handler(async ({ data, context }) => {
    if (!staff(context)) throw new Error("Admins only");
    await q(
      `update homepage_takeovers set status=$2,
         starts_at=coalesce($3::timestamptz, starts_at),
         ends_at=coalesce($4::timestamptz, ends_at)
       where id=$1`,
      [data.id, data.status, data.startsAt || null, data.endsAt || null],
    );
    return { ok: true };
  });

// ─── 2. Directory verified monthly ───────────────────────────────────────────

export const startDirectoryVerifiedFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { listingId: string; tier?: string; amountCents?: number; autoRenew?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("directory_verified");
    const extra = parseExtra(feat);
    const tiers = extra.tiers || [];
    const tier = data.tier || "verified";
    const tierDef = tiers.find((t: any) => t.id === tier) || { price_cents: feat.price_cents };
    const amount = data.amountCents || Number(tierDef.price_cents) || Number(feat.price_cents);
    const id = crypto.randomUUID();
    await q(
      `insert into directory_subscriptions (id, user_id, listing_id, tier, amount_cents, status, auto_renew)
       values ($1,$2,$3,$4,$5,'pending',$6)`,
      [id, userId, data.listingId, tier, amount, !!data.autoRenew],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "directory_verified" };
  });

export const fulfillDirectoryVerifiedFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from directory_subscriptions where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const months = (order as any).tier === "featured" ? 1 : 1;
    const days = 30 * months;
    const rank = (order as any).tier === "featured" ? 100 : (order as any).tier === "verified" ? 50 : 10;
    await q(
      `update directory_subscriptions set status='active', payment_ref=$2,
         starts_at=now(), ends_at=now()+($3||' days')::interval where id=$1`,
      [data.orderId, data.paymentRef || "", String(days)],
    );
    await q(
      `update directory_listings set
         verified_until = greatest(coalesce(verified_until, now()), now()) + ($2||' days')::interval,
         directory_tier = $3,
         rank_boost = $4
       where id = $1`,
      [(order as any).listing_id, String(days), (order as any).tier, rank],
    ).catch(() => null);
    await markRevenue("directory_verified", data.orderId, Number((order as any).amount_cents), "directory");
    return { ok: true };
  });

// ─── 3. Newsletter sponsorship ───────────────────────────────────────────────

export const startNewsletterSponsorFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      brandName: string;
      blurb?: string;
      logoUrl?: string;
      ctaUrl?: string;
      issueDate?: string;
      amountCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    throw new Error("Newsletter sponsorship is booked from the advertiser dashboard (New campaign) and approved by an administrator.");
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("newsletter_sponsor");
    const amount = data.amountCents || Number(feat.price_cents) || 250000;
    const id = crypto.randomUUID();
    await q(
      `insert into newsletter_sponsorships
       (id, user_id, brand_name, blurb, logo_url, cta_url, amount_cents, status, issue_date)
       values ($1,$2,$3,$4,$5,$6,$7,'pending',$8::date)`,
      [
        id,
        userId,
        data.brandName || "",
        data.blurb || "",
        data.logoUrl || "",
        data.ctaUrl || "",
        amount,
        data.issueDate || null,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "newsletter_sponsor" };
  });

export const fulfillNewsletterSponsorFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    throw new Error("Newsletter sponsorship is booked from the advertiser dashboard (New campaign) and approved by an administrator.");
    const order = await q1(`select * from newsletter_sponsorships where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const auto = await autoApprove("newsletter_sponsor");
    await q(
      `update newsletter_sponsorships set status=$2, payment_ref=$3 where id=$1`,
      [data.orderId, auto ? "confirmed" : "paid", data.paymentRef || ""],
    );
    await markRevenue("newsletter_sponsor", data.orderId, Number((order as any).amount_cents), "newsletter");
    return { ok: true };
  });

// ─── 4. Tender alert subscriptions ───────────────────────────────────────────

export const startTenderAlertsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      email?: string;
      phone?: string;
      categories?: string;
      planId?: string;
      channel?: string;
      amountCents?: number;
      autoRenew?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("tender_alerts");
    const extra = parseExtra(feat);
    const plans = extra.plans || [{ id: "monthly", days: 30, price_cents: feat.price_cents }];
    const plan = plans.find((p: any) => p.id === (data.planId || "monthly")) || plans[0];
    const amount = data.amountCents || Number(plan.price_cents);
    const id = crypto.randomUUID();
    await q(
      `insert into tender_alert_subs
       (id, user_id, email, phone, categories, plan_id, amount_cents, status, channel, auto_renew)
       values ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9)`,
      [
        id,
        userId,
        data.email || "",
        data.phone || "",
        data.categories || "",
        plan.id,
        amount,
        data.channel || "email",
        !!data.autoRenew,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "tender_alerts", days: plan.days || 30 };
  });

export const fulfillTenderAlertsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; days?: number }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from tender_alert_subs where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const days = data.days || ((order as any).plan_id === "quarterly" ? 90 : 30);
    await q(
      `update tender_alert_subs set status='active', payment_ref=$2,
         starts_at=now(), ends_at=now()+($3||' days')::interval where id=$1`,
      [data.orderId, data.paymentRef || "", String(days)],
    );
    await markRevenue("tender_alerts", data.orderId, Number((order as any).amount_cents), "tender_alerts");
    return { ok: true };
  });

// ─── 5. Author memberships ───────────────────────────────────────────────────

export const startAuthorMembershipFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { authorId: string; amountCents?: number; autoRenew?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    if (userId === data.authorId) throw new Error("You cannot support yourself.");
    const feat = await requireFeature("author_membership");
    const amount = Math.max(
      Number(parseExtra(feat).min_cents || 2000),
      data.amountCents || Number(feat.price_cents) || 50000,
    );
    const id = crypto.randomUUID();
    await q(
      `insert into author_memberships
       (id, supporter_id, author_id, amount_cents, status, auto_renew)
       values ($1,$2,$3,$4,'pending',$5)`,
      [id, userId, data.authorId, amount, data.autoRenew !== false],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "author_membership" };
  });

export const fulfillAuthorMembershipFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from author_memberships where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const feeBps = 1500;
    const amount = Number((order as any).amount_cents);
    const platformCut = Math.round((amount * feeBps) / 10000);
    const authorCut = amount - platformCut;
    await q(
      `update author_memberships set status='active', payment_ref=$2,
         starts_at=now(), ends_at=now()+ interval '30 days' where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    // Credit author earnings ledger if present
    await q(
      `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
       values ($1,$2,$3,'author_membership',$4,'available',$5)
       on conflict do nothing`,
      [
        crypto.randomUUID(),
        (order as any).author_id,
        authorCut,
        `membership:${data.orderId}`,
        "Author membership support",
      ],
    ).catch(() => null);
    await markRevenue("author_membership", data.orderId, platformCut, "platform fee");
    return { ok: true };
  });

// ─── 6. Application boost + CV upsell ─────────────────────────────────────────

export const startApplicationBoostFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { applicationId: string; jobId?: string; days?: number; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("application_boost");
    const days = data.days || 7;
    const amount = data.amountCents || Number(feat.price_cents) || 10000;
    const id = crypto.randomUUID();
    await q(
      `insert into application_boosts (id, user_id, application_id, job_id, days, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,'pending')`,
      [id, userId, data.applicationId, data.jobId || "", days, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "application_boost" };
  });

export const fulfillApplicationBoostFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from application_boosts where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const days = Number((order as any).days) || 7;
    await q(
      `update application_boosts set status='active', payment_ref=$2,
         boosts_until=now()+($3||' days')::interval where id=$1`,
      [data.orderId, data.paymentRef || "", String(days)],
    );
    await q(
      `update job_applications set boost_until = greatest(coalesce(boost_until, now()), now()) + ($2||' days')::interval
       where id = $1`,
      [(order as any).application_id, String(days)],
    ).catch(() => null);
    await markRevenue("application_boost", data.orderId, Number((order as any).amount_cents), "app_boost");
    return { ok: true };
  });

export const startCvUpsellFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { applicationId?: string; jobId?: string; brief?: string; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("cv_upsell");
    const amount = data.amountCents || Number(feat.price_cents) || 150000;
    const id = crypto.randomUUID();
    await q(
      `insert into cv_upsell_orders (id, user_id, application_id, job_id, amount_cents, status, brief)
       values ($1,$2,$3,$4,$5,'pending',$6)`,
      [id, userId, data.applicationId || "", data.jobId || "", amount, data.brief || ""],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "cv_upsell" };
  });

export const fulfillCvUpsellFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from cv_upsell_orders where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    await q(
      `update cv_upsell_orders set status='paid', payment_ref=$2, paid_at=now() where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    await markRevenue("cv_upsell", data.orderId, Number((order as any).amount_cents), "cv_upsell");
    return { ok: true };
  });

// ─── 7. API / white-label license ────────────────────────────────────────────

export const startApiLicenseFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orgName: string; tier?: string; amountCents?: number; autoRenew?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("api_license");
    const extra = parseExtra(feat);
    const tiers = extra.tiers || [];
    const tier = data.tier || "starter";
    const t = tiers.find((x: any) => x.id === tier) || { price_cents: feat.price_cents, requests_day: 1000 };
    const amount = data.amountCents || Number(t.price_cents);
    const id = crypto.randomUUID();
    await q(
      `insert into api_licenses
       (id, user_id, org_name, tier, requests_per_day, amount_cents, status, auto_renew)
       values ($1,$2,$3,$4,$5,$6,'pending',$7)`,
      [id, userId, data.orgName || "", tier, Number(t.requests_day) || 1000, amount, data.autoRenew !== false],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "api_license" };
  });

export const fulfillApiLicenseFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from api_licenses where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const apiKey = `ll_${crypto.randomUUID().replace(/-/g, "")}`;
    const auto = await autoApprove("api_license");
    await q(
      `update api_licenses set status=$2, payment_ref=$3, api_key=$4,
         starts_at=now(), ends_at=now()+ interval '30 days' where id=$1`,
      [data.orderId, auto ? "active" : "paid", data.paymentRef || "", apiKey],
    );
    await markRevenue("api_license", data.orderId, Number((order as any).amount_cents), "api");
    return { ok: true, apiKey: auto ? apiKey : undefined };
  });

// ─── 8. Data reports ─────────────────────────────────────────────────────────

export const listDataReportsFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q(`select * from data_report_products where active = true order by category, title`).catch(() => []);
});

export const startDataReportPurchaseFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { productId: string; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await requireFeature("data_reports");
    const product = await q1(`select * from data_report_products where id=$1 and active=true`, [data.productId]);
    if (!product) throw new Error("Report not found");
    const amount = data.amountCents || Number((product as any).price_cents);
    const id = crypto.randomUUID();
    await q(
      `insert into data_report_purchases (id, user_id, product_id, amount_cents, status)
       values ($1,$2,$3,$4,'pending')`,
      [id, userId, data.productId, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "data_reports" };
  });

export const fulfillDataReportPurchaseFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from data_report_purchases where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const token = crypto.randomUUID().replace(/-/g, "");
    await q(
      `update data_report_purchases set status='paid', payment_ref=$2, download_token=$3, paid_at=now() where id=$1`,
      [data.orderId, data.paymentRef || "", token],
    );
    await markRevenue("data_reports", data.orderId, Number((order as any).amount_cents), "report");
    return { ok: true, downloadToken: token };
  });

// ─── 9. Prediction contests ──────────────────────────────────────────────────

export const listOpenPredictionContestsFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q(
    `select * from prediction_contests where status = 'open' and (ends_at is null or ends_at > now())
     order by match_at nulls last, created_at desc limit 20`,
  ).catch(() => []);
});

export const enterPredictionContestFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { contestId: string; optionId: string; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const feat = await requireFeature("prediction_contest");
    const contest = await q1(`select * from prediction_contests where id=$1 and status='open'`, [data.contestId]);
    if (!contest) throw new Error("Contest not open");
    const amount = data.amountCents || Number((contest as any).entry_price_cents) || Number(feat.price_cents) || 2000;
    const id = crypto.randomUUID();
    await q(
      `insert into prediction_entries (id, contest_id, user_id, option_id, amount_cents, status)
       values ($1,$2,$3,$4,$5,'pending')
       on conflict (contest_id, user_id) do nothing`,
      [id, data.contestId, userId, data.optionId, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "prediction_contest" };
  });

export const fulfillPredictionEntryFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const entry = await q1(`select * from prediction_entries where id=$1`, [data.orderId]);
    if (!entry) throw new Error("Not found");
    await q(
      `update prediction_entries set status='paid', payment_ref=$2 where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `update prediction_contests set
         pot_cents = pot_cents + $2,
         entrant_count = entrant_count + 1
       where id = $1`,
      [(entry as any).contest_id, Number((entry as any).amount_cents)],
    );
    await markRevenue(
      "prediction_contest",
      data.orderId,
      Math.round((Number((entry as any).amount_cents) * 1000) / 10000),
      "platform fee estimate",
    );
    return { ok: true };
  });

export const adminSavePredictionContestFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      title: string;
      matchLabel?: string;
      matchAt?: string;
      entryPriceCents?: number;
      optionsJson?: string;
      endsAt?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!staff(context)) throw new Error("Admins only");
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into prediction_contests
       (id, title, match_label, match_at, entry_price_cents, options_json, ends_at, status, created_by)
       values ($1,$2,$3,$4::timestamptz,$5,$6,$7::timestamptz,'open',$8)
       on conflict (id) do update set
         title=$2, match_label=$3, match_at=$4::timestamptz, entry_price_cents=$5,
         options_json=$6, ends_at=$7::timestamptz`,
      [
        id,
        data.title,
        data.matchLabel || "",
        data.matchAt || null,
        data.entryPriceCents || 2000,
        data.optionsJson || "[]",
        data.endsAt || null,
        uid(context) || "",
      ],
    );
    return { ok: true, id };
  });

// ─── 10. Live gifts ──────────────────────────────────────────────────────────

export const listLiveGiftsCatalogFn = createLocalFn({ method: "GET" }).handler(async () => {
  return q(`select * from live_gift_catalog where active = true order by sort_order`).catch(() => []);
});

export const sendLiveGiftFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      liveId: string;
      giftCode: string;
      toUserId?: string;
      message?: string;
      amountCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await requireFeature("live_gifts");
    const gift = await q1(`select * from live_gift_catalog where code=$1 and active=true`, [data.giftCode]);
    if (!gift) throw new Error("Gift not found");
    const amount = data.amountCents || Number((gift as any).price_cents);
    const id = crypto.randomUUID();
    await q(
      `insert into live_gift_orders
       (id, live_id, from_user_id, to_user_id, gift_code, amount_cents, message, status)
       values ($1,$2,$3,$4,$5,$6,$7,'pending')`,
      [
        id,
        data.liveId,
        userId,
        data.toUserId || "",
        data.giftCode,
        amount,
        (data.message || "").slice(0, 200),
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "live_gifts" };
  });

export const fulfillLiveGiftFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from live_gift_orders where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    await q(
      `update live_gift_orders set status='paid', payment_ref=$2, paid_at=now() where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    const amount = Number((order as any).amount_cents);
    const hostCut = Math.round(amount * 0.7);
    if ((order as any).to_user_id) {
      await q(
        `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
         values ($1,$2,$3,'live_gift',$4,'available',$5) on conflict do nothing`,
        [
          crypto.randomUUID(),
          (order as any).to_user_id,
          hostCut,
          `gift:${data.orderId}`,
          `Live gift ${(order as any).gift_code}`,
        ],
      ).catch(() => null);
    }
    await markRevenue("live_gifts", data.orderId, amount - hostCut, "platform gift fee");
    return { ok: true };
  });

// ─── 11. Affiliates ──────────────────────────────────────────────────────────

export const trackAffiliateClickFn = createLocalFn({ method: "POST" })
  .validator((d: { productId?: string; articleId?: string; url?: string; userId?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into affiliate_clicks (id, product_id, article_id, user_id, url)
       values ($1,$2,$3,$4,$5)`,
      [
        crypto.randomUUID(),
        data.productId || "",
        data.articleId || "",
        data.userId || "",
        data.url || "",
      ],
    ).catch(() => null);
    return { ok: true };
  });

export const recordAffiliateCommissionFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      productId: string;
      articleId?: string;
      authorId?: string;
      amountCents: number;
      note?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!staff(context)) throw new Error("Admins only");
    const id = crypto.randomUUID();
    await q(
      `insert into affiliate_commissions (id, product_id, article_id, author_id, amount_cents, status, note)
       values ($1,$2,$3,$4,$5,'pending',$6)`,
      [
        id,
        data.productId,
        data.articleId || "",
        data.authorId || "",
        data.amountCents,
        data.note || "",
      ],
    );
    return { ok: true, id };
  });

// ─── Universal fulfill (STK / admin verify) ───────────────────────────────────

export const fulfillAllRevenueFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const ref = data.paymentRef || "";
    const id = data.orderId;
    switch (data.featureKey) {
      case "homepage_takeover":
        return fulfillHomepageTakeoverFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "directory_verified":
        return fulfillDirectoryVerifiedFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "newsletter_sponsor":
        return fulfillNewsletterSponsorFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "tender_alerts":
        return fulfillTenderAlertsFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "author_membership":
        return fulfillAuthorMembershipFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "application_boost":
        return fulfillApplicationBoostFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "cv_upsell":
        return fulfillCvUpsellFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "api_license":
        return fulfillApiLicenseFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "data_reports":
        return fulfillDataReportPurchaseFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "prediction_contest":
        return fulfillPredictionEntryFn({ data: { orderId: id, paymentRef: ref } } as any);
      case "live_gifts":
        return fulfillLiveGiftFn({ data: { orderId: id, paymentRef: ref } } as any);
      default: {
        // Delegate to existing daily-revenue suite
        try {
          const { fulfillDailyRevenuePaymentFn } = await import("./daily-revenue.server");
          return await fulfillDailyRevenuePaymentFn({
            data: { featureKey: data.featureKey, orderId: id, paymentRef: ref },
          } as any);
        } catch {
          throw new Error("Unknown feature " + data.featureKey);
        }
      }
    }
  });

/**
 * Tender / RFP board — listings + bidder subscriptions (M-Pesa / wallet / pending).
 */
import { randomBytes } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function id() {
  return randomBytes(12).toString("hex");
}
function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || id().slice(0, 8)
  );
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "accountant"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export async function getTenderSettings() {
  try {
    const rows = await q(
      `select tenders_enabled, tenders_posting_fee_cents, tenders_require_subscription_to_bid,
              tenders_page_title, tenders_page_subtitle, coalesce(currency,'KES') as currency
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    return {
      enabled: r.tenders_enabled == null ? true : flag(r.tenders_enabled),
      postingFeeCents: num(r.tenders_posting_fee_cents),
      requireSubToBid: r.tenders_require_subscription_to_bid == null ? true : flag(r.tenders_require_subscription_to_bid),
      pageTitle: text(r.tenders_page_title) || "Tenders & RFPs",
      pageSubtitle: text(r.tenders_page_subtitle) || "Government and corporate tenders.",
      currency: text(r.currency) || "KES",
    };
  } catch {
    return {
      enabled: true,
      postingFeeCents: 0,
      requireSubToBid: true,
      pageTitle: "Tenders & RFPs",
      pageSubtitle: "Government and corporate tenders.",
      currency: "KES",
    };
  }
}

async function userHasActiveTenderSub(userId: string) {
  const rows = await q(
    `select ends_at, plan_id, bids_used from tender_subscriptions
     where user_id = $1 and status = 'active' and ends_at > now()
     order by ends_at desc limit 1`,
    [userId],
  ).catch(() => []);
  if (rows[0]) return rows[0];
  const p = await q(
    `select tender_subscriber_until, tender_plan_id from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  ).catch(() => []);
  if (p[0]?.tender_subscriber_until && new Date(String(p[0].tender_subscriber_until)) > new Date()) {
    return { ends_at: p[0].tender_subscriber_until, plan_id: p[0].tender_plan_id, bids_used: 0 };
  }
  return null;
}

function mapTender(r: Record<string, any>) {
  let docs: { url: string; label: string }[] = [];
  try {
    docs = JSON.parse(text(r.document_urls) || "[]");
  } catch {
    docs = [];
  }
  return {
    id: text(r.id),
    slug: text(r.slug),
    title: text(r.title),
    summary: text(r.summary),
    body: text(r.body),
    categoryId: text(r.category_id),
    categoryName: text(r.category_name),
    organization: text(r.organization),
    organizationType: text(r.organization_type),
    locationName: text(r.location_name),
    country: text(r.country),
    referenceCode: text(r.reference_code),
    budgetText: text(r.budget_text),
    closingAt: text(r.closing_at),
    publishedAt: text(r.published_at),
    status: text(r.status),
    documents: docs,
    contactEmail: text(r.contact_email),
    contactPhone: text(r.contact_phone),
    isFeatured: flag(r.is_featured),
    views: num(r.views),
    bidsCount: num(r.bids_count),
  };
}

export const tenderSettingsFn = createServerFn({ method: "GET" }).handler(async () => getTenderSettings());

export const listTenderPlansFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select * from tender_subscription_plans where active = true order by sort_order, price_cents`,
  ).catch(() => []);
  return {
    plans: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      description: text(r.description),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      durationDays: num(r.duration_days),
      maxBids: num(r.max_bids),
      alerts: flag(r.alerts),
    })),
  };
});

export const listTendersFn = createServerFn({ method: "GET" })
  .validator(
    (d: { q?: string; category?: string; orgType?: string; limit?: number; offset?: number } = {}) => d,
  )
  .handler(async ({ data }) => {
    const settings = await getTenderSettings();
    if (!settings.enabled) return { tenders: [], settings, categories: [] };
    const limit = Math.min(40, Math.max(1, num(data.limit) || 20));
    const offset = Math.max(0, num(data.offset) || 0);
    let sql = `
      select t.*, c.name as category_name
      from tenders t
      left join tender_categories c on c.id = t.category_id
      where t.status = 'published'`;
    const params: unknown[] = [];
    let i = 1;
    if (text(data.q)) {
      sql += ` and (t.title ilike $${i} or t.summary ilike $${i} or t.organization ilike $${i} or t.reference_code ilike $${i})`;
      params.push(`%${text(data.q).slice(0, 120)}%`);
      i++;
    }
    if (text(data.category)) {
      sql += ` and (t.category_id = $${i} or c.slug = $${i})`;
      params.push(text(data.category));
      i++;
    }
    if (text(data.orgType)) {
      sql += ` and t.organization_type = $${i}`;
      params.push(text(data.orgType));
      i++;
    }
    sql += ` order by t.is_featured desc, t.closing_at asc nulls last, t.published_at desc limit $${i} offset $${i + 1}`;
    params.push(limit, offset);
    const rows = await q(sql, params).catch(() => []);
    const cats = await q(`select * from tender_categories order by sort_order`).catch(() => []);
    return {
      settings,
      tenders: rows.map(mapTender),
      categories: cats.map((c) => ({ id: text(c.id), name: text(c.name), slug: text(c.slug) })),
    };
  });

export const getTenderFn = createServerFn({ method: "GET" })
  .validator((d: { idOrSlug: string }) => d)
  .handler(async ({ data }) => {
    const key = text(data.idOrSlug);
    const rows = await q(
      `select t.*, c.name as category_name from tenders t
       left join tender_categories c on c.id = t.category_id
       where t.id = $1 or t.slug = $1 limit 1`,
      [key],
    );
    if (!rows[0]) throw new Error("Tender not found");
    await q(`update tenders set views = views + 1 where id = $1`, [text(rows[0].id)]).catch(() => null);
    return { tender: mapTender(rows[0]), settings: await getTenderSettings() };
  });

export const createTenderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      title: string;
      summary?: string;
      body?: string;
      categoryId?: string;
      organization: string;
      organizationType?: string;
      locationName?: string;
      referenceCode?: string;
      budgetText?: string;
      closingAt?: string;
      documentUrls?: { url: string; label?: string }[];
      contactEmail?: string;
      contactPhone?: string;
      publish?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const settings = await getTenderSettings();
    if (!settings.enabled) throw new Error("Tenders board is disabled.");
    // Staff or any signed-in poster for MVP
    const title = text(data.title).trim().slice(0, 200);
    if (title.length < 8) throw new Error("Title too short.");
    const tid = id();
    let slug = slugify(title);
    const clash = await q(`select 1 from tenders where slug = $1`, [slug]);
    if (clash[0]) slug = `${slug}-${tid.slice(0, 4)}`;
    const status = data.publish ? "published" : "draft";
    await q(
      `insert into tenders (
         id, slug, title, summary, body, category_id, organization, organization_type,
         location_name, reference_code, budget_text, closing_at, published_at, status,
         document_urls, contact_email, contact_phone, posted_by
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,case when $13='published' then now() else null end,$13,$14,$15,$16,$17)`,
      [
        tid,
        slug,
        title,
        text(data.summary).slice(0, 500),
        text(data.body).slice(0, 50000),
        text(data.categoryId) || "tc_other",
        text(data.organization).slice(0, 200),
        text(data.organizationType) || "government",
        text(data.locationName).slice(0, 120),
        text(data.referenceCode).slice(0, 80),
        text(data.budgetText).slice(0, 120),
        data.closingAt || null,
        status,
        JSON.stringify(
          (data.documentUrls || []).slice(0, 10).map((d) => ({
            url: text(d.url).slice(0, 2000),
            label: text(d.label).slice(0, 80) || "Document",
          })),
        ),
        text(data.contactEmail).slice(0, 120),
        text(data.contactPhone).slice(0, 40),
        userId,
      ],
    );
    return { id: tid, slug, status };
  });

export const subscribeTenderPlanFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      planId: string;
      payMethod?: "wallet" | "mpesa" | "pending" | "mark_paid";
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const plans = await q(`select * from tender_subscription_plans where id = $1 and active = true`, [
      text(data.planId),
    ]);
    if (!plans[0]) throw new Error("Plan not found.");
    const plan = plans[0];
    const price = num(plan.price_cents);
    let payMethod = text(data.payMethod);
    if (!payMethod) {
      const pref = await q(
        `select coalesce(payment_method,'mpesa') as m from profiles where user_id = $1 or id = $1 limit 1`,
        [userId],
      ).catch(() => []);
      payMethod = text(pref[0]?.m) || "mpesa";
    }
    const subId = id();
    let status = "pending";
    let stkCheckoutId = "";
    let payPhone = text(data.phone);

    if (payMethod === "wallet") {
      const w = await q(`select available_cents from user_wallets where user_id = $1`, [userId]).catch(
        () => [],
      );
      if (num(w[0]?.available_cents) < price) {
        throw new Error("Insufficient wallet balance. Pay with M-Pesa instead.");
      }
      await q(
        `update user_wallets set available_cents = available_cents - $2, updated_at = now() where user_id = $1`,
        [userId, price],
      );
      status = "active";
    } else if (payMethod === "mark_paid") {
      await requireStaff(userId);
      status = "active";
    } else if (payMethod === "mpesa") {
      if (!payPhone) {
        const pref = await q(
          `select coalesce(payment_phone, mpesa_phone, phone, '') as phone
           from profiles where user_id = $1 or id = $1 limit 1`,
          [userId],
        ).catch(() => []);
        payPhone = text(pref[0]?.phone);
      }
      if (!payPhone) throw new Error("Enter M-Pesa phone for STK prompt.");
      const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
      const cfg = await getMpesaConfigFromSettings();
      const amountKes = Math.max(1, Math.round(price / 100));
      const base =
        process.env.SITE_URL || process.env.VITE_SITE_URL || process.env.BETTER_AUTH_URL || "";
      const callbackUrl = `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
      const result = await stkPush(
        cfg,
        payPhone.replace(/\s+/g, ""),
        amountKes,
        `TENDER-${subId.slice(0, 8)}`,
        `Tender ${text(plan.name)}`.slice(0, 13),
        callbackUrl,
      );
      stkCheckoutId = text(result.checkoutRequestId);
      if (!stkCheckoutId) throw new Error("M-Pesa STK failed");
    }

    const starts = new Date();
    let ends = new Date(starts.getTime() + num(plan.duration_days) * 86400000);
    const existing = await userHasActiveTenderSub(userId);
    if (existing?.ends_at) {
      const e = new Date(String(existing.ends_at));
      if (e > starts) ends = new Date(e.getTime() + num(plan.duration_days) * 86400000);
    }

    await q(
      `insert into tender_subscriptions
         (id, user_id, plan_id, plan_name, amount_cents, status, payment_method, payment_ref, starts_at, ends_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        subId,
        userId,
        text(plan.id),
        text(plan.name),
        price,
        status === "active" ? "active" : "pending",
        payMethod,
        stkCheckoutId || payPhone || "",
        status === "active" ? starts.toISOString() : null,
        status === "active" ? ends.toISOString() : null,
      ],
    );

    if (status === "active") {
      await q(
        `update profiles set tender_subscriber_until = $2, tender_plan_id = $3 where user_id = $1 or id = $1`,
        [userId, ends.toISOString(), text(plan.id)],
      );
      try {
        const { recordPlatformTake } = await import("./platform-fee-tax.server");
        await recordPlatformTake({
          sourceType: "tender_subscription",
          sourceId: subId,
          userId,
          split: {
            grossCents: price,
            feeCents: price,
            taxCents: 0,
            netCents: 0,
            feeBps: 10000,
            taxBps: 0,
          },
          note: `Tender plan ${text(plan.name)}`,
        });
      } catch {
        /* */
      }
    }

    if (payMethod === "mpesa" && stkCheckoutId) {
      return {
        subscriptionId: subId,
        status: "pending_payment",
        message: `M-Pesa prompt sent to ${payPhone}. Enter PIN to activate.`,
        payment: { method: "mpesa", checkoutRequestId: stkCheckoutId, phone: payPhone },
      };
    }
    return {
      subscriptionId: subId,
      status,
      endsAt: status === "active" ? ends.toISOString() : null,
      message:
        status === "active"
          ? `Subscription active until ${ends.toISOString().slice(0, 10)}.`
          : "Order pending payment confirmation.",
    };
  });

export const confirmTenderSubscriptionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { subscriptionId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const rows = await q(`select * from tender_subscriptions where id = $1`, [
      text(data.subscriptionId),
    ]);
    if (!rows[0]) throw new Error("Subscription not found");
    if (text(rows[0].user_id) !== userId) await requireStaff(userId);
    if (text(rows[0].status) === "active") return { ok: true, already: true };
    const days = 30;
    const plan = await q(`select duration_days from tender_subscription_plans where id = $1`, [
      text(rows[0].plan_id),
    ]);
    const duration = num(plan[0]?.duration_days) || days;
    const starts = new Date();
    const ends = new Date(starts.getTime() + duration * 86400000);
    await q(
      `update tender_subscriptions set status = 'active', starts_at = $2, ends_at = $3,
         payment_ref = coalesce(nullif($4,''), payment_ref)
       where id = $1`,
      [text(data.subscriptionId), starts.toISOString(), ends.toISOString(), text(data.paymentRef)],
    );
    await q(
      `update profiles set tender_subscriber_until = $2, tender_plan_id = $3 where user_id = $1 or id = $1`,
      [text(rows[0].user_id), ends.toISOString(), text(rows[0].plan_id)],
    );
    return { ok: true, endsAt: ends.toISOString() };
  });

export const submitTenderBidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      tenderId: string;
      companyName?: string;
      proposalSummary: string;
      documentUrl?: string;
      amountCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const settings = await getTenderSettings();
    const tender = await q(`select id, status, closing_at from tenders where id = $1`, [
      text(data.tenderId),
    ]);
    if (!tender[0] || text(tender[0].status) !== "published") throw new Error("Tender not open.");
    if (tender[0].closing_at && new Date(String(tender[0].closing_at)) < new Date()) {
      throw new Error("This tender has closed.");
    }
    if (settings.requireSubToBid) {
      const sub = await userHasActiveTenderSub(userId);
      if (!sub) throw new Error("An active bidder subscription is required to submit bids.");
      const plan = await q(`select max_bids from tender_subscription_plans where id = $1`, [
        text(sub.plan_id),
      ]).catch(() => []);
      const maxBids = num(plan[0]?.max_bids);
      if (maxBids > 0 && num(sub.bids_used) >= maxBids) {
        throw new Error("Bid limit reached on your plan. Upgrade to continue.");
      }
    }
    const bidId = id();
    await q(
      `insert into tender_bids (id, tender_id, user_id, company_name, proposal_summary, document_url, amount_cents)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (tender_id, user_id) do update set
         company_name = excluded.company_name,
         proposal_summary = excluded.proposal_summary,
         document_url = excluded.document_url,
         amount_cents = excluded.amount_cents`,
      [
        bidId,
        text(data.tenderId),
        userId,
        text(data.companyName).slice(0, 160),
        text(data.proposalSummary).slice(0, 5000),
        text(data.documentUrl).slice(0, 2000),
        Math.max(0, num(data.amountCents)),
      ],
    );
    await q(`update tenders set bids_count = bids_count + 1 where id = $1`, [text(data.tenderId)]).catch(
      () => null,
    );
    await q(
      `update tender_subscriptions set bids_used = bids_used + 1
       where user_id = $1 and status = 'active' and ends_at > now()`,
      [userId],
    ).catch(() => null);
    return { id: bidId, message: "Bid submitted." };
  });

export const myTenderAccountFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const sub = await userHasActiveTenderSub(userId);
    const bids = await q(
      `select b.*, t.title, t.slug from tender_bids b
       join tenders t on t.id = b.tender_id
       where b.user_id = $1 order by b.created_at desc limit 30`,
      [userId],
    ).catch(() => []);
    return {
      subscription: sub
        ? {
            active: true,
            endsAt: text(sub.ends_at),
            planId: text(sub.plan_id),
            bidsUsed: num(sub.bids_used),
          }
        : { active: false },
      bids: bids.map((b) => ({
        id: text(b.id),
        tenderId: text(b.tender_id),
        title: text(b.title),
        slug: text(b.slug),
        status: text(b.status),
        createdAt: text(b.created_at),
      })),
      settings: await getTenderSettings(),
    };
  });

export const adminSetTenderSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      enabled?: boolean;
      postingFeeCents?: number;
      requireSubToBid?: boolean;
      pageTitle?: string;
      pageSubtitle?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         tenders_enabled = coalesce($1, tenders_enabled),
         tenders_posting_fee_cents = coalesce($2, tenders_posting_fee_cents),
         tenders_require_subscription_to_bid = coalesce($3, tenders_require_subscription_to_bid),
         tenders_page_title = coalesce($4, tenders_page_title),
         tenders_page_subtitle = coalesce($5, tenders_page_subtitle)
       where id = 1`,
      [
        data.enabled ?? null,
        data.postingFeeCents ?? null,
        data.requireSubToBid ?? null,
        data.pageTitle != null ? text(data.pageTitle).slice(0, 80) : null,
        data.pageSubtitle != null ? text(data.pageSubtitle).slice(0, 200) : null,
      ],
    );
    return getTenderSettings();
  });

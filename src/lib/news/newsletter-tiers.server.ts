/**
 * Premium newsletter tiers — daily brief, business, sports digests.
 */
import { getSql } from "@/lib/db";
import { collectPayment, newId, recordPlatformSale } from "./marketplace-pay.server";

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

const STAFF = new Set(["admin", "super_admin", "editor"]);
async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

function mapPlan(r: Record<string, any>) {
  return {
    id: text(r.id),
    name: text(r.name),
    slug: text(r.slug),
    description: text(r.description),
    priceCents: num(r.price_cents),
    periodDays: num(r.period_days) || 30,
    currency: text(r.currency) || "KES",
    tier: text(r.tier) || "general",
    cadence: text(r.cadence) || "weekly",
  };
}

export { listPremiumNewsletterPlans as listPremiumNewsletterPlansFn };

export const listPremiumNewsletterPlans = async () => {
  const rows = await q(
    `select * from newsletter_plans where enabled = true order by sort_order, price_cents`,
  ).catch(() => []);
  return { plans: rows.map(mapPlan) };
};

export const subscribeNewsletterTierFn = async ({ data, context }: { data: { planId: string; payMethod?: string; phone?: string }; context: unknown }) => {
    const userId = requireUser(context);
    const plans = await q(
      `select * from newsletter_plans where id = $1 and enabled = true`,
      [text(data.planId)],
    );
    if (!plans[0]) throw new Error("Plan not found");
    const plan = plans[0];
    const price = num(plan.price_cents);
    if (price <= 0) throw new Error("This plan is free — use the free signup form.");

    const subId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `NL-${subId.slice(0, 8)}`,
      description: text(plan.name).slice(0, 13),
    });

    const starts = new Date();
    const ends = new Date(starts.getTime() + (num(plan.period_days) || 30) * 86400000);
    const status = pay.status === "paid" ? "active" : "pending";

    // Extend if already active on same plan
    const existing = await q(
      `select ends_at from newsletter_subscriptions
       where user_id = $1 and plan_id = $2 and status = 'active' and (ends_at is null or ends_at > now())
       order by ends_at desc nulls last limit 1`,
      [userId, text(plan.id)],
    ).catch(() => []);
    let finalEnds = ends;
    if (existing[0]?.ends_at) {
      const e = new Date(String(existing[0].ends_at));
      if (e > starts) finalEnds = new Date(e.getTime() + (num(plan.period_days) || 30) * 86400000);
    }

    await q(
      `insert into newsletter_subscriptions
         (id, user_id, plan_id, status, starts_at, ends_at, payment_method, payment_ref)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        subId,
        userId,
        text(plan.id),
        status,
        status === "active" ? starts.toISOString() : null,
        status === "active" ? finalEnds.toISOString() : null,
        pay.payMethod,
        pay.checkoutRequestId || "",
      ],
    );

    if (status === "active") {
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "newsletter_sub",
        sourceId: subId,
        note: text(plan.name),
      });
      // Track plan ids on profile
      try {
        const prof = await q(
          `select coalesce(newsletter_plan_ids, '[]') as ids from profiles where user_id = $1 or id = $1`,
          [userId],
        );
        let ids: string[] = [];
        try {
          ids = JSON.parse(text(prof[0]?.ids) || "[]");
        } catch {
          ids = [];
        }
        if (!ids.includes(text(plan.id))) ids.push(text(plan.id));
        await q(
          `update profiles set newsletter_plan_ids = $2 where user_id = $1 or id = $1`,
          [userId, JSON.stringify(ids)],
        );
      } catch {
        /* */
      }
    }

    return {
      subscriptionId: subId,
      status: pay.status,
      message: pay.message,
      payment: pay,
      endsAt: status === "active" ? finalEnds.toISOString() : null,
    };
  };

export const confirmNewsletterSubFn = async ({ data, context }: { data: { subscriptionId: string }; context: unknown }) => {
    const userId = requireUser(context);
    const rows = await q(`select * from newsletter_subscriptions where id = $1`, [
      text(data.subscriptionId),
    ]);
    if (!rows[0]) throw new Error("Not found");
    if (text(rows[0].user_id) !== userId) await requireStaff(userId);
    if (text(rows[0].status) === "active") return { ok: true };
    const plan = await q(`select period_days, name from newsletter_plans where id = $1`, [
      text(rows[0].plan_id),
    ]);
    const days = num(plan[0]?.period_days) || 30;
    const ends = new Date(Date.now() + days * 86400000);
    await q(
      `update newsletter_subscriptions set status = 'active', starts_at = now(), ends_at = $2
       where id = $1`,
      [text(data.subscriptionId), ends.toISOString()],
    );
    await recordPlatformSale({
      userId: text(rows[0].user_id),
      amountCents: 0, // amount already on row if needed
      sourceType: "newsletter_sub",
      sourceId: text(data.subscriptionId),
      note: text(plan[0]?.name) || "Newsletter",
    });
    return { ok: true, endsAt: ends.toISOString() };
  };

export const myNewsletterSubsFn = async ({ context }: { context: unknown }) => {
    const userId = requireUser(context);
    const rows = await q(
      `select s.*, p.name as plan_name, p.tier, p.slug as plan_slug
       from newsletter_subscriptions s
       left join newsletter_plans p on p.id = s.plan_id
       where s.user_id = $1
       order by s.created_at desc limit 20`,
      [userId],
    ).catch(() => []);
    return {
      subscriptions: rows.map((r) => ({
        id: text(r.id),
        planId: text(r.plan_id),
        planName: text(r.plan_name),
        tier: text(r.tier),
        slug: text(r.plan_slug),
        status: text(r.status),
        endsAt: text(r.ends_at),
      })),
    };
  };

export const listNewsletterIssuesFn = async ({ data }: { data: { tier?: string; limit?: number } }) => {
    const limit = Math.min(30, Math.max(1, num(data.limit) || 10));
    const tier = text(data.tier);
    let sql = `
      select id, title, slug, is_premium, tier, published_at
      from newsletter_issues
      where published_at is not null`;
    const params: unknown[] = [];
    if (tier) {
      sql += ` and tier = $1`;
      params.push(tier);
    }
    sql += ` order by published_at desc limit ${limit}`;
    const rows = await q(sql, params).catch(() => []);
    return {
      issues: rows.map((r) => ({
        id: text(r.id),
        title: text(r.title),
        slug: text(r.slug),
        isPremium: flag(r.is_premium),
        tier: text(r.tier),
        publishedAt: text(r.published_at),
      })),
    };
  };

export const getNewsletterIssueFn = async ({ data, context }: { data: { slug: string }; context: unknown }) => {
    const userId = requireUser(context);
    const rows = await q(`select * from newsletter_issues where slug = $1 limit 1`, [
      text(data.slug),
    ]);
    if (!rows[0]) throw new Error("Issue not found");
    const issue = rows[0];
    if (flag(issue.is_premium)) {
      const tier = text(issue.tier) || "general";
      const sub = await q(
        `select s.id from newsletter_subscriptions s
         join newsletter_plans p on p.id = s.plan_id
         where s.user_id = $1 and s.status = 'active'
           and (s.ends_at is null or s.ends_at > now())
           and (p.tier = $2 or p.tier = 'general' or $2 = 'general')
         limit 1`,
        [userId, tier],
      ).catch(() => []);
      if (!sub[0]) {
        // staff bypass
        try {
          await requireStaff(userId);
        } catch {
          throw new Error("Subscribe to this digest tier to read the full issue.");
        }
      }
    }
    return {
      issue: {
        id: text(issue.id),
        title: text(issue.title),
        slug: text(issue.slug),
        bodyMd: text(issue.body_md),
        isPremium: flag(issue.is_premium),
        tier: text(issue.tier),
        publishedAt: text(issue.published_at),
      },
    };
  };

export const adminPublishNewsletterIssueFn = async ({ data, context }: { data: { title: string; bodyMd: string; tier?: string; isPremium?: boolean; slug?: string }; context: unknown }) => {
    await requireStaff(requireUser(context));
    const id = newId();
    const slug =
      text(data.slug) ||
      text(data.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 80) ||
      id.slice(0, 8);
    // Approved newsletter sponsorships go into this issue, each with a tracked link.
    const sponsors = (await q(
      `select id, brand_name, sponsor_name, headline, blurb from newsletter_sponsorships
       where status = 'approved' and (issue_date is null or issue_date <= current_date)
       order by created_at limit 3`,
    )) as any[];
    const sponsorBlocks = sponsors
      .map(
        (s) =>
          `\n\n---\n\n**Sponsored by ${s.brand_name || s.sponsor_name || "our partner"}**\n\n` +
          (s.headline ? `**${s.headline}**\n\n` : "") +
          `${s.blurb || ""}\n\n[Learn more](/sponsor-click/${s.id})`,
      )
      .join("");
    await q(
      `insert into newsletter_issues (id, title, slug, body_md, is_premium, tier, published_at)
       values ($1,$2,$3,$4,$5,$6,now())
       on conflict (slug) do update set
         title = excluded.title,
         body_md = excluded.body_md,
         is_premium = excluded.is_premium,
         tier = excluded.tier,
         published_at = now()`,
      [
        id,
        text(data.title).slice(0, 200),
        slug,
        (text(data.bodyMd) + sponsorBlocks).slice(0, 100000),
        data.isPremium !== false,
        text(data.tier) || "general",
      ],
    );
    if (sponsors.length) {
      await q(
        `update newsletter_sponsorships set status = 'sent', issue_date = current_date, issue_id = $2
         where id = any($1::text[])`,
        [sponsors.map((x: any) => x.id), id],
      );
    }
    return { id, slug };
  };

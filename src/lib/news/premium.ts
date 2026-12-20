/**
 * Premium article subscriptions — readers pay day/week/month/annual to unlock paywalled stories.
 * Complete purchase flow: order → payment (STK / verify) → activate subscription + profile flag.
 */
import { getSql } from "@/lib/db";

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

export type PremiumPlanId = "day" | "week" | "month" | "monthly" | "annual";

export type PremiumSettings = {
  enabled: boolean;
  dayCents: number;
  weekCents: number;
  monthCents: number;
  annualCents: number;
  currency: string;
};

/** Normalize plan aliases: monthly → month */
export function normalizePlan(plan: string): "day" | "week" | "month" | "annual" {
  const p = (plan || "").toLowerCase().trim();
  if (p === "day" || p === "daily") return "day";
  if (p === "week" || p === "weekly") return "week";
  if (p === "annual" || p === "year" || p === "yearly") return "annual";
  return "month"; // month | monthly | default
}

export function planDurationDays(plan: string): number {
  const n = normalizePlan(plan);
  if (n === "day") return 1;
  if (n === "week") return 7;
  if (n === "annual") return 365;
  return 30;
}

export async function getPremiumSettings(): Promise<PremiumSettings> {
  const sql = await getSql();
  const rows = await sql`
    select enable_premium, premium_day_cents, premium_week_cents, premium_month_cents,
           coalesce(premium_annual_cents, 0) as premium_annual_cents, currency
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  const monthCents = num(r.premium_month_cents) || 80000;
  return {
    enabled: flag(r.enable_premium),
    dayCents: num(r.premium_day_cents) || 5000,
    weekCents: num(r.premium_week_cents) || 25000,
    monthCents,
    // Default annual ≈ 10 months if not configured
    annualCents: num(r.premium_annual_cents) || monthCents * 10,
    currency: text(r.currency) || "KES",
  };
}

export async function savePremiumSettings(
  input: PremiumSettings & { annualCents?: number },
): Promise<void> {
  const sql = await getSql();
  await sql`
    update site_settings set
      enable_premium = ${input.enabled},
      premium_day_cents = ${Math.max(0, input.dayCents)},
      premium_week_cents = ${Math.max(0, input.weekCents)},
      premium_month_cents = ${Math.max(0, input.monthCents)},
      premium_annual_cents = ${Math.max(0, input.annualCents ?? input.monthCents * 10)},
      updated_at = now()
    where id = 1
  `;
}

export function amountForPlan(settings: PremiumSettings, plan: string): number {
  const n = normalizePlan(plan);
  if (n === "day") return settings.dayCents;
  if (n === "week") return settings.weekCents;
  if (n === "annual") return settings.annualCents;
  return settings.monthCents;
}

/**
 * True if the user currently has an active premium entitlement.
 * Checks premium_subscriptions, profiles.premium_until, and profiles.is_premium.
 */
export async function userHasPremium(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false;
  const sql = await getSql();

  try {
    const subs = await sql`
      select 1 as ok from premium_subscriptions
      where user_id = ${userId} and status = 'active' and ends_at > now()
      limit 1
    `;
    if (subs.length > 0) return true;
  } catch {
    /* table may be missing on very old DBs */
  }

  try {
    const prof = await sql`
      select premium_until, coalesce(is_premium, false) as is_premium
      from profiles
      where user_id = ${userId} or id = ${userId}
      limit 1
    `;
    const r = prof[0];
    if (!r) return false;
    if (flag(r.is_premium) && r.premium_until) {
      const until = new Date(String(r.premium_until));
      if (until.getTime() > Date.now()) return true;
    }
    if (r.premium_until) {
      const until = new Date(String(r.premium_until));
      if (until.getTime() > Date.now()) return true;
    }
  } catch {
    /* */
  }

  return false;
}

export async function activatePremiumSubscription(input: {
  userId: string;
  plan: PremiumPlanId | string;
  amountCents: number;
  paymentRef?: string;
  paymentMethod?: string;
}): Promise<string> {
  const sql = await getSql();
  const settings = await getPremiumSettings();
  if (!settings.enabled) throw new Error("Premium subscriptions are disabled.");

  const plan = normalizePlan(input.plan);
  const days = planDurationDays(plan);
  const id = crypto.randomUUID();

  await sql`
    insert into premium_subscriptions (
      id, user_id, plan, amount_cents, currency, status,
      payment_ref, payment_method, starts_at, ends_at
    )
    values (
      ${id}, ${input.userId}, ${plan}, ${input.amountCents}, ${settings.currency}, 'active',
      ${input.paymentRef || ""}, ${input.paymentMethod || ""},
      now(), now() + (${String(days)} || ' days')::interval
    )
  `;

  // Keep profile flag in sync for fast checks elsewhere
  try {
    await sql`
      update profiles set
        is_premium = true,
        premium_until = greatest(coalesce(premium_until, now()), now()) + (${String(days)} || ' days')::interval,
        updated_at = now()
      where user_id = ${input.userId} or id = ${input.userId}
    `;
  } catch {
    /* columns may differ */
  }

  return id;
}

/**
 * Idempotent activation from a paid premium_orders row (STK callback / admin verify / fulfill).
 * Creates subscription + updates profile. Safe to call multiple times for the same order.
 */
export async function activatePremiumFromOrder(input: {
  orderId: string;
  paymentRef?: string;
  paymentMethod?: string;
}): Promise<{ ok: boolean; subscriptionId?: string; message: string }> {
  const sql = await getSql();
  const orderRows = await sql`
    select * from premium_orders where id = ${input.orderId} limit 1
  `;
  const order = orderRows[0] as Record<string, any> | undefined;
  if (!order) return { ok: false, message: "Order not found" };

  const userId = text(order.user_id);
  const plan = normalizePlan(text(order.plan_id) || "month");
  const days = planDurationDays(plan);
  const amountCents = num(order.amount_cents);
  const paymentRef = input.paymentRef || text(order.payment_ref);
  const paymentMethod = input.paymentMethod || "mpesa";

  // Already paid & activated?
  if (text(order.status) === "paid") {
    // Ensure subscription exists
    const existing = await sql`
      select id from premium_subscriptions
      where user_id = ${userId} and payment_ref = ${paymentRef} and status = 'active'
      limit 1
    `.catch(() => []);
    if (existing.length > 0) {
      return { ok: true, subscriptionId: text(existing[0].id), message: "Already active" };
    }
  }

  await sql`
    update premium_orders set
      status = 'paid',
      payment_ref = coalesce(nullif(${paymentRef}, ''), payment_ref),
      starts_at = coalesce(starts_at, now()),
      ends_at = coalesce(ends_at, now() + (${String(days)} || ' days')::interval)
    where id = ${input.orderId}
  `;

  const settings = await getPremiumSettings();
  const subId = crypto.randomUUID();
  try {
    await sql`
      insert into premium_subscriptions (
        id, user_id, plan, amount_cents, currency, status,
        payment_ref, payment_method, starts_at, ends_at
      )
      values (
        ${subId}, ${userId}, ${plan}, ${amountCents}, ${settings.currency}, 'active',
        ${paymentRef}, ${paymentMethod},
        now(), now() + (${String(days)} || ' days')::interval
      )
      on conflict do nothing
    `;
  } catch {
    // Fallback without on conflict if unique constraints differ
    await sql`
      insert into premium_subscriptions (
        id, user_id, plan, amount_cents, currency, status,
        payment_ref, payment_method, starts_at, ends_at
      )
      values (
        ${subId}, ${userId}, ${plan}, ${amountCents}, ${settings.currency}, 'active',
        ${paymentRef}, ${paymentMethod},
        now(), now() + (${String(days)} || ' days')::interval
      )
    `.catch(() => null);
  }

  try {
    await sql`
      update profiles set
        is_premium = true,
        premium_until = greatest(coalesce(premium_until, now()), now()) + (${String(days)} || ' days')::interval,
        updated_at = now()
      where user_id = ${userId} or id = ${userId}
    `;
  } catch {
    /* */
  }

  return { ok: true, subscriptionId: subId, message: "Premium activated" };
}

/**
 * Called from STK callback when CheckoutRequestID matches a pending premium_orders.payment_ref.
 */
export async function handlePremiumStkPaid(
  checkoutId: string,
  mpesaReceipt: string,
  amountKes: number,
): Promise<void> {
  if (!checkoutId) return;
  const sql = await getSql();
  const candidates = await sql`
    select id, amount_cents, status
    from premium_orders
    where status in ('pending', 'draft')
      and (
        payment_ref = ${checkoutId}
        or id = ${checkoutId}
      )
  `.catch(() => []);

  for (const row of candidates as Array<Record<string, any>>) {
    const expectedKes = Math.round(num(row.amount_cents) / 100);
    if (expectedKes > 0 && amountKes > 0 && Math.abs(expectedKes - amountKes) > 1) {
      console.error(
        `[premium-stk] amount mismatch order=${row.id} expected=${expectedKes} got=${amountKes}`,
      );
      continue;
    }
    await activatePremiumFromOrder({
      orderId: text(row.id),
      paymentRef: mpesaReceipt || checkoutId,
      paymentMethod: "mpesa",
    });
  }
}

export async function markArticlePremium(
  adminId: string,
  articleId: string,
  isPremium: boolean,
): Promise<string> {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) {
    throw new Error("Only editors or admins can mark premium articles.");
  }
  await sql`update articles set is_premium = ${isPremium}, updated_at = now() where id = ${articleId}`;
  return isPremium ? "Marked as premium." : "Premium removed.";
}

export async function listPremiumSubs(userId?: string) {
  const sql = await getSql();
  const rows = userId
    ? await sql`select * from premium_subscriptions where user_id = ${userId} order by created_at desc limit 20`
    : await sql`select * from premium_subscriptions order by created_at desc limit 100`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    plan: text(r.plan),
    amountCents: Number(r.amount_cents) || 0,
    currency: text(r.currency) || "KES",
    status: text(r.status),
    paymentRef: text(r.payment_ref),
    paymentMethod: text(r.payment_method),
    startsAt: String(r.starts_at),
    endsAt: String(r.ends_at),
  }));
}

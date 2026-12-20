/**
 * Admin discounts, coupons, trials & free grants for premium / deposit services.
 * Quote API returns base, final, percent off — UI shows strikethrough previous price.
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

export type PriceQuote = {
  serviceKey: string;
  baseCents: number;
  finalCents: number;
  discountCents: number;
  percentOff: number;
  currency: string;
  label: string;
  discountLabel: string;
  isFree: boolean;
  isTrial: boolean;
  trialDays: number;
  trialEndsAt: string | null;
  offerEndsAt: string | null;
  couponApplied: string | null;
  strikethrough: boolean;
};

function applyDiscount(
  base: number,
  type: string,
  value: number,
): { final: number; discount: number; label: string } {
  if (type === "free" || value >= 100 && type === "percent") {
    return { final: 0, discount: base, label: "Free" };
  }
  if (type === "percent") {
    const pct = Math.min(100, Math.max(0, value));
    const discount = Math.round((base * pct) / 100);
    return { final: Math.max(0, base - discount), discount, label: `${pct}% off` };
  }
  // fixed cents
  const discount = Math.min(base, Math.max(0, value));
  return {
    final: Math.max(0, base - discount),
    discount,
    label: `KSh ${(discount / 100).toLocaleString()} off`,
  };
}

async function basePrice(serviceKey: string, overrideCents?: number): Promise<{ base: number; label: string; currency: string }> {
  if (overrideCents != null && overrideCents >= 0) {
    const cat = await q1(`select label, currency from service_offers_catalog where service_key=$1`, [serviceKey]);
    return {
      base: overrideCents,
      label: (cat as any)?.label || serviceKey,
      currency: (cat as any)?.currency || "KES",
    };
  }
  const cat = await q1(`select * from service_offers_catalog where service_key=$1`, [serviceKey]);
  if (cat && Number((cat as any).base_price_cents) > 0) {
    return {
      base: Number((cat as any).base_price_cents),
      label: (cat as any).label,
      currency: (cat as any).currency || "KES",
    };
  }
  // fallback daily_revenue_settings
  const dr = await q1(`select price_cents, label from daily_revenue_settings where feature_key=$1`, [serviceKey]).catch(() => null);
  if (dr) {
    return {
      base: Number((dr as any).price_cents || 0),
      label: (dr as any).label || serviceKey,
      currency: "KES",
    };
  }
  return { base: 0, label: serviceKey, currency: "KES" };
}

async function activeFreeGrant(serviceKey: string, userId: string | null) {
  return q1(
    `select * from service_free_grants
     where service_key=$1 and active=true
       and (starts_at is null or starts_at <= now())
       and (ends_at is null or ends_at >= now())
       and (user_id = '' or user_id = $2)
     order by case when user_id = $2 then 0 else 1 end
     limit 1`,
    [serviceKey, userId || ""],
  );
}

async function activeDiscount(serviceKey: string) {
  return q1(
    `select * from service_discounts
     where service_key=$1 and active=true
       and starts_at <= now()
       and (ends_at is null or ends_at >= now())
     order by created_at desc limit 1`,
    [serviceKey],
  );
}

async function activeTrialOffer(serviceKey: string) {
  return q1(
    `select * from service_trials
     where service_key=$1 and active=true
       and starts_at <= now()
       and (ends_at is null or ends_at >= now())
     order by created_at desc limit 1`,
    [serviceKey],
  );
}

async function findCoupon(code: string, serviceKey: string) {
  const c = String(code || "").trim().toUpperCase();
  if (!c) return null;
  return q1(
    `select * from service_coupons
     where upper(code)=$1 and active=true
       and starts_at <= now()
       and (ends_at is null or ends_at >= now())
       and (service_key = '' or service_key = $2)
       and (max_uses = 0 or used_count < max_uses)`,
    [c, serviceKey],
  );
}

export async function resolvePriceQuote(opts: {
  serviceKey: string;
  baseCentsOverride?: number;
  couponCode?: string;
  userId?: string | null;
}): Promise<PriceQuote> {
  const serviceKey = opts.serviceKey;
  const userId = opts.userId || null;
  const { base, label, currency } = await basePrice(serviceKey, opts.baseCentsOverride);

  // Free grant
  const free = await activeFreeGrant(serviceKey, userId);
  if (free) {
    return {
      serviceKey,
      baseCents: base,
      finalCents: 0,
      discountCents: base,
      percentOff: base > 0 ? 100 : 0,
      currency,
      label,
      discountLabel: (free as any).name || "Free offer",
      isFree: true,
      isTrial: false,
      trialDays: 0,
      trialEndsAt: null,
      offerEndsAt: (free as any).ends_at || null,
      couponApplied: null,
      strikethrough: base > 0,
    };
  }

  // Existing active trial for this user
  if (userId) {
    const myTrial = await q1(
      `select * from service_trial_starts
       where user_id=$1 and service_key=$2 and status='active' and ends_at > now()
       limit 1`,
      [userId, serviceKey],
    );
    if (myTrial) {
      return {
        serviceKey,
        baseCents: base,
        finalCents: 0,
        discountCents: base,
        percentOff: 100,
        currency,
        label,
        discountLabel: "Trial active",
        isFree: true,
        isTrial: true,
        trialDays: 0,
        trialEndsAt: (myTrial as any).ends_at,
        offerEndsAt: (myTrial as any).ends_at,
        couponApplied: null,
        strikethrough: base > 0,
      };
    }
  }

  let final = base;
  let discount = 0;
  let discountLabel = "";
  let offerEndsAt: string | null = null;
  let couponApplied: string | null = null;
  let stackOk = true;

  const disc = await activeDiscount(serviceKey);
  if (disc) {
    const r = applyDiscount(base, (disc as any).discount_type, Number((disc as any).discount_value));
    final = r.final;
    discount = r.discount;
    discountLabel = (disc as any).name || r.label;
    offerEndsAt = (disc as any).ends_at || null;
    stackOk = !!(disc as any).stack_with_coupon;
  }

  if (opts.couponCode) {
    const coupon = await findCoupon(opts.couponCode, serviceKey);
    if (coupon) {
      if (userId) {
        const used = await q1(
          `select count(*)::int as n from service_coupon_redemptions where coupon_id=$1 and user_id=$2`,
          [(coupon as any).id, userId],
        );
        const limit = Number((coupon as any).per_user_limit || 1);
        if (limit > 0 && Number((used as any)?.n || 0) >= limit) {
          /* coupon already used by user — ignore */
        } else if (base >= Number((coupon as any).min_order_cents || 0)) {
          const baseForCoupon = stackOk ? final : base;
          const r = applyDiscount(
            baseForCoupon,
            (coupon as any).discount_type,
            Number((coupon as any).discount_value),
          );
          if (stackOk) {
            discount += baseForCoupon - r.final;
            final = r.final;
          } else {
            discount = r.discount;
            final = r.final;
            discountLabel = r.label;
          }
          discountLabel = [discountLabel, (coupon as any).name || `Code ${(coupon as any).code}`]
            .filter(Boolean)
            .join(" · ");
          couponApplied = (coupon as any).code;
          if ((coupon as any).ends_at) offerEndsAt = (coupon as any).ends_at;
        }
      } else {
        // guest quote — show coupon effect without redemption
        const baseForCoupon = stackOk ? final : base;
        const r = applyDiscount(
          baseForCoupon,
          (coupon as any).discount_type,
          Number((coupon as any).discount_value),
        );
        final = r.final;
        discount = base - final;
        couponApplied = (coupon as any).code;
        discountLabel = [discountLabel, `Code ${(coupon as any).code}`].filter(Boolean).join(" · ");
      }
    }
  }

  // Available trial (not started) — surface for UI; checkout may start trial for free
  const trialOffer = await activeTrialOffer(serviceKey);
  let trialDays = 0;
  if (trialOffer && !userId) {
    trialDays = Number((trialOffer as any).trial_days || 7);
  } else if (trialOffer && userId) {
    const started = await q1(
      `select id from service_trial_starts where trial_id=$1 and user_id=$2`,
      [(trialOffer as any).id, userId],
    );
    if (!started) trialDays = Number((trialOffer as any).trial_days || 7);
  }

  const percentOff = base > 0 ? Math.round((discount / base) * 100) : final === 0 && base > 0 ? 100 : 0;

  return {
    serviceKey,
    baseCents: base,
    finalCents: Math.max(0, final),
    discountCents: discount,
    percentOff,
    currency,
    label,
    discountLabel,
    isFree: final <= 0 && base > 0,
    isTrial: false,
    trialDays,
    trialEndsAt: null,
    offerEndsAt,
    couponApplied,
    strikethrough: discount > 0 && base > final,
  };
}

// ─── Public quote ────────────────────────────────────────────────────────────

export const quoteServicePriceFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      serviceKey: string;
      baseCents?: number;
      couponCode?: string;
      userId?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = data.userId || uid(context as any);
    const quote = await resolvePriceQuote({
      serviceKey: data.serviceKey,
      baseCentsOverride: data.baseCents,
      couponCode: data.couponCode,
      userId,
    });
    try {
      await q(
        `insert into service_price_quotes
         (id, service_key, user_id, coupon_code, base_cents, discount_cents, final_cents, discount_label, is_free, is_trial)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          crypto.randomUUID(),
          quote.serviceKey,
          userId || "",
          quote.couponApplied || "",
          quote.baseCents,
          quote.discountCents,
          quote.finalCents,
          quote.discountLabel,
          quote.isFree,
          quote.isTrial,
        ],
      );
    } catch {
      /* */
    }
    return { quote };
  });

export const redeemCouponFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      code: string;
      serviceKey: string;
      orderId?: string;
      amountBeforeCents: number;
      amountAfterCents: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const coupon = await findCoupon(data.code, data.serviceKey);
    if (!coupon) throw new Error("Invalid or expired coupon.");
    const used = await q1(
      `select count(*)::int as n from service_coupon_redemptions where coupon_id=$1 and user_id=$2`,
      [(coupon as any).id, userId],
    );
    if (Number((coupon as any).per_user_limit || 1) > 0 &&
        Number((used as any)?.n || 0) >= Number((coupon as any).per_user_limit || 1)) {
      throw new Error("You already used this coupon.");
    }
    await q(
      `insert into service_coupon_redemptions
       (id, coupon_id, user_id, service_key, order_id, amount_before_cents, amount_after_cents)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        crypto.randomUUID(),
        (coupon as any).id,
        userId,
        data.serviceKey,
        data.orderId || "",
        data.amountBeforeCents,
        data.amountAfterCents,
      ],
    );
    await q(`update service_coupons set used_count = used_count + 1 where id = $1`, [(coupon as any).id]);
    return { ok: true };
  });

export const startServiceTrialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { serviceKey: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const trial = await activeTrialOffer(data.serviceKey);
    if (!trial) throw new Error("No trial available for this service.");
    if ((trial as any).max_starts > 0 && (trial as any).started_count >= (trial as any).max_starts) {
      throw new Error("Trial capacity reached.");
    }
    const existing = await q1(
      `select id from service_trial_starts where trial_id=$1 and user_id=$2`,
      [(trial as any).id, userId],
    );
    if (existing) throw new Error("You already used this trial.");
    const days = Number((trial as any).trial_days || 7);
    const id = crypto.randomUUID();
    await q(
      `insert into service_trial_starts (id, trial_id, service_key, user_id, ends_at, status)
       values ($1,$2,$3,$4, now() + ($5||' days')::interval, 'active')`,
      [id, (trial as any).id, data.serviceKey, userId, String(days)],
    );
    await q(`update service_trials set started_count = started_count + 1 where id = $1`, [
      (trial as any).id,
    ]);
    // Activate premium-like flags best-effort
    if (data.serviceKey === "premium") {
      await q(
        `update profiles set premium_until = greatest(coalesce(premium_until, now()), now()) + ($2||' days')::interval
         where user_id=$1 or id=$1`,
        [userId, String(days)],
      ).catch(() => null);
    }
    return {
      ok: true,
      trialId: id,
      days,
      message: `Trial started for ${days} day(s).`,
    };
  });

// ─── Admin CRUD ──────────────────────────────────────────────────────────────

export const adminListServiceOffersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const catalog = await q(`select * from service_offers_catalog order by sort_order, label`).catch(() => []);
    const discounts = await q(`select * from service_discounts order by created_at desc limit 100`).catch(() => []);
    const coupons = await q(`select * from service_coupons order by created_at desc limit 100`).catch(() => []);
    const trials = await q(`select * from service_trials order by created_at desc limit 50`).catch(() => []);
    const freeGrants = await q(`select * from service_free_grants order by created_at desc limit 50`).catch(() => []);
    return { catalog, discounts, coupons, trials, freeGrants };
  });

export const adminUpsertCatalogPriceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { serviceKey: string; basePriceCents: number; label?: string; enabled?: boolean }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into service_offers_catalog (service_key, label, base_price_cents, enabled)
       values ($1, coalesce($2,$1), $3, coalesce($4,true))
       on conflict (service_key) do update set
         base_price_cents = $3,
         label = case when $2 is null or $2 = '' then service_offers_catalog.label else $2 end,
         enabled = coalesce($4, service_offers_catalog.enabled)`,
      [data.serviceKey, data.label || null, data.basePriceCents, data.enabled ?? null],
    );
    return { ok: true };
  });

export const adminSaveDiscountFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      serviceKey: string;
      name?: string;
      discountType: "percent" | "fixed" | "free";
      discountValue: number;
      startsAt?: string | null;
      endsAt?: string | null;
      active?: boolean;
      stackWithCoupon?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const id = data.id || crypto.randomUUID();
    const by = uid(context) || "admin";
    await q(
      `insert into service_discounts
       (id, service_key, name, discount_type, discount_value, starts_at, ends_at, active, stack_with_coupon, created_by)
       values ($1,$2,$3,$4,$5, coalesce($6::timestamptz, now()), $7::timestamptz, coalesce($8,true), coalesce($9,false), $10)
       on conflict (id) do update set
         service_key=$2, name=$3, discount_type=$4, discount_value=$5,
         starts_at=coalesce($6::timestamptz, service_discounts.starts_at),
         ends_at=$7::timestamptz, active=coalesce($8, service_discounts.active),
         stack_with_coupon=coalesce($9, service_discounts.stack_with_coupon),
         updated_at=now()`,
      [
        id,
        data.serviceKey,
        data.name || "",
        data.discountType,
        data.discountType === "free" ? 100 : data.discountValue,
        data.startsAt || null,
        data.endsAt || null,
        data.active ?? true,
        data.stackWithCoupon ?? false,
        by,
      ],
    );
    return { ok: true, id };
  });

export const adminSaveCouponFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      code: string;
      serviceKey?: string;
      name?: string;
      discountType: "percent" | "fixed" | "free";
      discountValue: number;
      maxUses?: number;
      perUserLimit?: number;
      startsAt?: string | null;
      endsAt?: string | null;
      active?: boolean;
      minOrderCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const id = data.id || crypto.randomUUID();
    const code = String(data.code || "").trim().toUpperCase();
    if (!code) throw new Error("Coupon code required");
    await q(
      `insert into service_coupons
       (id, code, service_key, name, discount_type, discount_value, max_uses, per_user_limit,
        starts_at, ends_at, active, min_order_cents, created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8, coalesce($9::timestamptz, now()), $10::timestamptz, coalesce($11,true), $12, $13)
       on conflict (id) do update set
         code=$2, service_key=$3, name=$4, discount_type=$5, discount_value=$6,
         max_uses=$7, per_user_limit=$8, starts_at=coalesce($9::timestamptz, service_coupons.starts_at),
         ends_at=$10::timestamptz, active=coalesce($11, service_coupons.active), min_order_cents=$12`,
      [
        id,
        code,
        data.serviceKey || "",
        data.name || "",
        data.discountType,
        data.discountType === "free" ? 100 : data.discountValue,
        data.maxUses ?? 0,
        data.perUserLimit ?? 1,
        data.startsAt || null,
        data.endsAt || null,
        data.active ?? true,
        data.minOrderCents ?? 0,
        uid(context) || "admin",
      ],
    );
    return { ok: true, id, code };
  });

export const adminSaveTrialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      serviceKey: string;
      name?: string;
      trialDays: number;
      startsAt?: string | null;
      endsAt?: string | null;
      active?: boolean;
      maxStarts?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into service_trials
       (id, service_key, name, trial_days, active, starts_at, ends_at, max_starts, created_by)
       values ($1,$2,$3,$4, coalesce($5,true), coalesce($6::timestamptz, now()), $7::timestamptz, $8, $9)
       on conflict (id) do update set
         service_key=$2, name=$3, trial_days=$4, active=coalesce($5, service_trials.active),
         starts_at=coalesce($6::timestamptz, service_trials.starts_at), ends_at=$7::timestamptz, max_starts=$8`,
      [
        id,
        data.serviceKey,
        data.name || "",
        data.trialDays,
        data.active ?? true,
        data.startsAt || null,
        data.endsAt || null,
        data.maxStarts ?? 0,
        uid(context) || "admin",
      ],
    );
    return { ok: true, id };
  });

export const adminSaveFreeGrantFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      serviceKey: string;
      userId?: string;
      name?: string;
      startsAt?: string | null;
      endsAt?: string | null;
      active?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into service_free_grants
       (id, service_key, user_id, name, starts_at, ends_at, active, created_by)
       values ($1,$2,$3,$4, coalesce($5::timestamptz, now()), $6::timestamptz, coalesce($7,true), $8)
       on conflict (id) do update set
         service_key=$2, user_id=$3, name=$4,
         starts_at=coalesce($5::timestamptz, service_free_grants.starts_at),
         ends_at=$6::timestamptz, active=coalesce($7, service_free_grants.active)`,
      [
        id,
        data.serviceKey,
        data.userId || "",
        data.name || "Free access",
        data.startsAt || null,
        data.endsAt || null,
        data.active ?? true,
        uid(context) || "admin",
      ],
    );
    return { ok: true, id };
  });

export const adminDeactivateOfferFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { kind: "discount" | "coupon" | "trial" | "free"; id: string }) => d)
  .handler(async ({ data }) => {
    const table =
      data.kind === "discount"
        ? "service_discounts"
        : data.kind === "coupon"
          ? "service_coupons"
          : data.kind === "trial"
            ? "service_trials"
            : "service_free_grants";
    await q(`update ${table} set active = false where id = $1`, [data.id]);
    return { ok: true };
  });

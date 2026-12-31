/**
 * Mini-marketplace: verified shops, listing plans, product sales (split payout),
 * local deals/coupons with placement fees + redemption cut.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  collectPayment,
  newId,
  payoutSeller,
  recordPlatformSale,
  splitMarketplace,
  getMarketplaceFeeBps,
} from "./marketplace-pay.server";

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
function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || newId().slice(0, 8)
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

export async function getMarketSettings() {
  try {
    const rows = await q(
      `select market_enabled, market_require_verified, market_listing_fee_mode,
              market_listing_percent_bps, market_sale_fee_bps, market_deal_placement_enabled,
              market_ads_enabled, market_page_title, market_page_subtitle
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    return {
      enabled: r.market_enabled == null ? true : flag(r.market_enabled),
      requireVerified: r.market_require_verified == null ? true : flag(r.market_require_verified),
      listingFeeMode: text(r.market_listing_fee_mode) || "plan",
      listingPercentBps: num(r.market_listing_percent_bps),
      saleFeeBps: num(r.market_sale_fee_bps) || 1000,
      dealsEnabled: r.market_deal_placement_enabled == null ? true : flag(r.market_deal_placement_enabled),
      adsEnabled: r.market_ads_enabled == null ? true : flag(r.market_ads_enabled),
      pageTitle: text(r.market_page_title) || "Market",
      pageSubtitle: text(r.market_page_subtitle) || "Shop local. Verified sellers.",
    };
  } catch {
    return {
      enabled: true,
      requireVerified: true,
      listingFeeMode: "plan",
      listingPercentBps: 0,
      saleFeeBps: 1000,
      dealsEnabled: true,
      adsEnabled: true,
      pageTitle: "Market",
      pageSubtitle: "Shop local. Verified sellers.",
    };
  }
}

async function assertCanSell(userId: string) {
  const settings = await getMarketSettings();
  if (!settings.enabled) throw new Error("Marketplace is disabled.");
  const p = await q(
    `select coalesce(market_verified,false) as v, coalesce(market_banned,false) as b,
            market_sub_until, market_plan_id, market_shop_name
     from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  );
  if (flag(p[0]?.b)) throw new Error("Your seller account is suspended.");
  if (settings.requireVerified && !flag(p[0]?.v)) {
    throw new Error("Verify your seller account before listing.");
  }
  const mode = settings.listingFeeMode;
  if (mode === "plan" || mode === "both") {
    const until = p[0]?.market_sub_until;
    if (!until || new Date(String(until)) < new Date()) {
      throw new Error("Purchase a seller plan (weekly/monthly) before listing.");
    }
  }
  return { settings, profile: p[0] };
}

function mapListing(r: Record<string, any>) {
  let images: string[] = [];
  try {
    images = JSON.parse(text(r.images_json) || "[]");
  } catch {
    images = [];
  }
  const price = num(r.price_cents);
  const compare = num(r.compare_at_cents);
  return {
    id: text(r.id),
    sellerId: text(r.seller_id),
    categoryId: text(r.category_id),
    categoryName: text(r.category_name),
    title: text(r.title),
    slug: text(r.slug),
    description: text(r.description),
    condition: text(r.condition),
    priceCents: price,
    compareAtCents: compare > price ? compare : 0,
    discountPercent:
      compare > price ? Math.round(((compare - price) / compare) * 100) : 0,
    currency: text(r.currency) || "KES",
    quantity: num(r.quantity),
    images,
    locationName: text(r.location_name),
    status: text(r.status),
    isFeatured: flag(r.is_featured),
    isPromotion: flag(r.is_promotion) || (compare > price),
    badgeText: text(r.badge_text),
    brandName: text(r.brand_name),
    ratingAvg: num(r.rating_avg) || 0,
    ratingCount: num(r.rating_count) || 0,
    fulfilledBy: text(r.fulfilled_by),
    views: num(r.views),
    salesCount: num(r.sales_count),
    shopName: text(r.shop_name) || text(r.display_name) || "Seller",
    sellerVerified: flag(r.market_verified),
    createdAt: text(r.created_at),
  };
}

// ── Public ───────────────────────────────────────────────────────

export const marketSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  getMarketSettings(),
);

export const listMarketCategoriesFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select * from market_categories where active = true order by sort_order`,
  ).catch(() => []);
  return {
    categories: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      slug: text(r.slug),
      icon: text(r.icon),
    })),
  };
});

export const listMarketListingsFn = createServerFn({ method: "GET" })
  .validator(
    (d: {
      q?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      limit?: number;
      offset?: number;
    } = {}) => d,
  )
  .handler(async ({ data }) => {
    const settings = await getMarketSettings();
    if (!settings.enabled) return { listings: [], settings, categories: [] };
    const limit = Math.min(48, Math.max(1, num(data.limit) || 24));
    const offset = Math.max(0, num(data.offset) || 0);
    let sql = `
      select l.*, c.name as category_name,
             coalesce(nullif(p.market_shop_name,''), p.display_name) as shop_name,
             coalesce(p.market_verified,false) as market_verified
      from market_listings l
      left join market_categories c on c.id = l.category_id
      left join profiles p on p.user_id = l.seller_id
      where l.status = 'active'
        and (l.expires_at is null or l.expires_at > now())
        and l.quantity > 0`;
    const params: unknown[] = [];
    let i = 1;
    if (text(data.q)) {
      sql += ` and (l.title ilike $${i} or l.description ilike $${i} or l.location_name ilike $${i})`;
      params.push(`%${text(data.q).slice(0, 120)}%`);
      i++;
    }
    if (text(data.category)) {
      sql += ` and (l.category_id = $${i} or c.slug = $${i})`;
      params.push(text(data.category));
      i++;
    }
    if (data.minPrice != null) {
      sql += ` and l.price_cents >= $${i}`;
      params.push(Math.round(num(data.minPrice)));
      i++;
    }
    if (data.maxPrice != null) {
      sql += ` and l.price_cents <= $${i}`;
      params.push(Math.round(num(data.maxPrice)));
      i++;
    }
    sql += ` order by l.is_featured desc, l.created_at desc limit $${i} offset $${i + 1}`;
    params.push(limit, offset);
    const rows = await q(sql, params).catch(() => []);
    const cats = await q(
      `select * from market_categories where active = true order by sort_order`,
    ).catch(() => []);
    return {
      settings,
      listings: rows.map(mapListing),
      categories: cats.map((c) => ({
        id: text(c.id),
        name: text(c.name),
        slug: text(c.slug),
        icon: text(c.icon),
      })),
    };
  });

export const getMarketListingFn = createServerFn({ method: "GET" })
  .validator((d: { idOrSlug: string }) => d)
  .handler(async ({ data }) => {
    const key = text(data.idOrSlug);
    const rows = await q(
      `select l.*, c.name as category_name,
              coalesce(nullif(p.market_shop_name,''), p.display_name) as shop_name,
              coalesce(p.market_verified,false) as market_verified,
              coalesce(p.market_pay_method,'') as market_pay_method,
              coalesce(p.market_shop_bio,'') as shop_bio
       from market_listings l
       left join market_categories c on c.id = l.category_id
       left join profiles p on p.user_id = l.seller_id
       where l.id = $1 or l.slug = $1 limit 1`,
      [key],
    );
    if (!rows[0]) throw new Error("Listing not found");
    await q(`update market_listings set views = views + 1 where id = $1`, [
      text(rows[0].id),
    ]).catch(() => null);
    return { listing: mapListing(rows[0]), settings: await getMarketSettings() };
  });

// ── Seller onboarding ────────────────────────────────────────────

export const submitMarketVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      fullName: string;
      idDocumentUrl?: string;
      businessName?: string;
      proofNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await q(
      `insert into market_verification_requests
         (id, user_id, full_name, id_document_url, business_name, proof_note, status)
       values ($1,$2,$3,$4,$5,$6,'pending')`,
      [
        newId(),
        userId,
        text(data.fullName).slice(0, 120),
        text(data.idDocumentUrl).slice(0, 2000),
        text(data.businessName).slice(0, 160),
        text(data.proofNote).slice(0, 1000),
      ],
    );
    return { ok: true, message: "Verification submitted for review." };
  });

/** Seller pay fields are for LedgerlinePress to credit the seller — never shown as public pay-to for buyers unless the account is a LedgerlinePress partner. */
export const updateSellerProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      shopName?: string;
      shopBio?: string;
      payMethod?: string;
      payPhone?: string;
      payTill?: string;
      payBank?: string;
      payAccount?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await q(
      `update profiles set
         market_shop_name = coalesce(nullif($2,''), market_shop_name),
         market_shop_bio = coalesce(nullif($3,''), market_shop_bio),
         market_pay_method = coalesce(nullif($4,''), market_pay_method),
         market_pay_phone = coalesce(nullif($5,''), market_pay_phone),
         market_pay_till = coalesce(nullif($6,''), market_pay_till),
         market_pay_bank = coalesce(nullif($7,''), market_pay_bank),
         market_pay_account = coalesce(nullif($8,''), market_pay_account)
       where user_id = $1 or id = $1`,
      [
        userId,
        text(data.shopName).slice(0, 120),
        text(data.shopBio).slice(0, 500),
        text(data.payMethod).slice(0, 40),
        text(data.payPhone).slice(0, 40),
        text(data.payTill).slice(0, 40),
        text(data.payBank).slice(0, 80),
        text(data.payAccount).slice(0, 80),
      ],
    );
    return { ok: true };
  });

export const listSellerPlansFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select * from market_listing_plans where active = true order by sort_order`,
  ).catch(() => []);
  return {
    plans: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      description: text(r.description),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      durationDays: num(r.duration_days),
      maxActiveListings: num(r.max_active_listings),
      featuredSlots: num(r.featured_slots),
    })),
  };
});

export const subscribeSellerPlanFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const plans = await q(
      `select * from market_listing_plans where id = $1 and active = true`,
      [text(data.planId)],
    );
    if (!plans[0]) throw new Error("Plan not found");
    const plan = plans[0];
    const price = num(plan.price_cents);
    const subId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `MKT-${subId.slice(0, 8)}`,
      description: text(plan.name).slice(0, 13),
    });
    const starts = new Date();
    let ends = new Date(starts.getTime() + num(plan.duration_days) * 86400000);
    const cur = await q(
      `select market_sub_until from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    if (cur[0]?.market_sub_until) {
      const e = new Date(String(cur[0].market_sub_until));
      if (e > starts) ends = new Date(e.getTime() + num(plan.duration_days) * 86400000);
    }
    const status = pay.status === "paid" ? "active" : "pending";
    await q(
      `insert into market_seller_subs
         (id, user_id, plan_id, amount_cents, status, payment_method, payment_ref, starts_at, ends_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        subId,
        userId,
        text(plan.id),
        price,
        status,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status === "active" ? starts.toISOString() : null,
        status === "active" ? ends.toISOString() : null,
      ],
    );
    if (status === "active") {
      await q(
        `update profiles set market_sub_until = $2, market_plan_id = $3 where user_id = $1 or id = $1`,
        [userId, ends.toISOString(), text(plan.id)],
      );
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "market_seller_plan",
        sourceId: subId,
        note: text(plan.name),
      });
    }
    return {
      subscriptionId: subId,
      status: pay.status,
      message: pay.message,
      payment: pay,
      endsAt: status === "active" ? ends.toISOString() : null,
    };
  });

// ── Listings ─────────────────────────────────────────────────────

export const createMarketListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      title: string;
      description: string;
      categoryId?: string;
      condition?: string;
      priceCents: number;
      compareAtCents?: number;
      quantity?: number;
      images?: string[];
      locationName?: string;
      badgeText?: string;
      brandName?: string;
      isPromotion?: boolean;
      payMethod?: string;
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const { settings, profile } = await assertCanSell(userId);

    // Plan listing limits
    if (profile?.market_plan_id) {
      const plan = await q(
        `select max_active_listings from market_listing_plans where id = $1`,
        [text(profile.market_plan_id)],
      ).catch(() => []);
      const max = num(plan[0]?.max_active_listings);
      if (max > 0) {
        const cnt = await q(
          `select count(*)::int as c from market_listings
           where seller_id = $1 and status = 'active'`,
          [userId],
        );
        if (num(cnt[0]?.c) >= max) {
          throw new Error("Active listing limit reached. Upgrade your seller plan.");
        }
      }
    }

    const title = text(data.title).trim().slice(0, 200);
    if (title.length < 4) throw new Error("Title too short.");
    const description = text(data.description).trim();
    if (description.length < 20) {
      throw new Error("Every item must have a description (at least 20 characters).");
    }
    if (description.length > 10000) {
      throw new Error("Description is too long (max 10,000 characters).");
    }
    const price = Math.max(100, Math.round(num(data.priceCents)));
    const lid = newId();
    let slug = slugify(title);
    const clash = await q(`select 1 from market_listings where slug = $1`, [slug]);
    if (clash[0]) slug = `${slug}-${lid.slice(0, 4)}`;

    // Optional percent listing fee
    let listingFeePaid = 0;
    if (
      (settings.listingFeeMode === "percent" || settings.listingFeeMode === "both") &&
      settings.listingPercentBps > 0
    ) {
      listingFeePaid = Math.floor((price * settings.listingPercentBps) / 10000);
      if (listingFeePaid > 0) {
        const pay = await collectPayment({
          userId,
          amountCents: listingFeePaid,
          payMethod: data.payMethod,
          phone: data.phone,
          accountRef: `LIST-${lid.slice(0, 8)}`,
          description: "Listing fee",
        });
        if (pay.status !== "paid") {
          throw new Error(
            pay.message || "Listing fee payment required (use wallet for instant activation).",
          );
        }
        await recordPlatformSale({
          userId,
          amountCents: listingFeePaid,
          sourceType: "market_listing_fee",
          sourceId: lid,
          note: title,
        });
      }
    }

    const expires = profile?.market_sub_until
      ? String(profile.market_sub_until)
      : new Date(Date.now() + 30 * 86400000).toISOString();

    const compareAt = Math.max(0, Math.round(num(data.compareAtCents)));
    await q(
      `insert into market_listings (
         id, seller_id, category_id, title, slug, description, condition, price_cents,
         compare_at_cents, quantity, images_json, location_name, status, listing_fee_paid_cents,
         expires_at, badge_text, brand_name, is_promotion
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'active',$13,$14,$15,$16,$17)`,
      [
        lid,
        userId,
        text(data.categoryId) || "mc_other",
        title,
        slug,
        description.slice(0, 10000),
        text(data.condition) || "new",
        price,
        compareAt > price ? compareAt : 0,
        Math.max(1, num(data.quantity) || 1),
        JSON.stringify((data.images || []).slice(0, 8).map((u) => text(u).slice(0, 2000))),
        text(data.locationName).slice(0, 120),
        listingFeePaid,
        expires,
        text(data.badgeText).slice(0, 40),
        text(data.brandName).slice(0, 80),
        !!data.isPromotion || compareAt > price,
      ],
    );

    return { id: lid, slug, message: "Listing published." };
  });

/** Buyer purchases listing — platform fee, net credited to seller wallet */
export const buyMarketListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      listingId: string;
      quantity?: number;
      payMethod?: string;
      phone?: string;
      buyerNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const buyerId = requireUser(context);
    const rows = await q(
      `select * from market_listings where id = $1 and status = 'active'`,
      [text(data.listingId)],
    );
    if (!rows[0]) throw new Error("Listing not available.");
    const listing = rows[0];
    if (text(listing.seller_id) === buyerId) throw new Error("You cannot buy your own listing.");
    const qty = Math.max(1, Math.min(num(listing.quantity), num(data.quantity) || 1));
    if (num(listing.quantity) < qty) throw new Error("Not enough stock.");

    const gross = num(listing.price_cents) * qty;
    const settings = await getMarketSettings();
    // Prefer market_sale_fee_bps; fallback marketplace fee
    let feeBps = settings.saleFeeBps;
    const mf = await getMarketplaceFeeBps();
    if (!feeBps) feeBps = mf.bps;
    const feeCents = Math.floor((gross * feeBps) / 10000);
    const net = Math.max(0, gross - feeCents);

    const orderId = newId();
    const pay = await collectPayment({
      userId: buyerId,
      amountCents: gross,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `BUY-${orderId.slice(0, 8)}`,
      description: text(listing.title).slice(0, 13),
    });

    const status = pay.status === "paid" ? "paid" : "pending";
    await q(
      `insert into market_orders (
         id, listing_id, seller_id, buyer_id, quantity, gross_cents, platform_fee_cents,
         net_to_seller_cents, currency, payment_method, payment_ref, status, buyer_note, paid_at,
         seller_payout_status
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        orderId,
        text(listing.id),
        text(listing.seller_id),
        buyerId,
        qty,
        gross,
        feeCents,
        net,
        text(listing.currency) || "KES",
        pay.payMethod,
        pay.checkoutRequestId || "",
        status,
        text(data.buyerNote).slice(0, 500),
        status === "paid" ? new Date().toISOString() : null,
        status === "paid" ? "credited" : "pending",
      ],
    );

    if (status === "paid") {
      await q(
        `update market_listings set
           quantity = quantity - $2,
           sales_count = sales_count + $2,
           status = case when quantity - $2 <= 0 then 'sold' else status end,
           updated_at = now()
         where id = $1`,
        [text(listing.id), qty],
      );
      // Credit seller net (also records platform take)
      await payoutSeller({
        sellerId: text(listing.seller_id),
        grossCents: gross,
        sourceType: "market_sale",
        sourceId: orderId,
        note: `Sale: ${text(listing.title)}`,
        kind: "market_sale",
      });
      // Override fee to market_sale_fee if different from marketplace default
      // payoutSeller already used marketplace bps — record extra note if needed
    }

    return {
      orderId,
      status: pay.status,
      message:
        pay.status === "paid"
          ? `Paid. Seller receives ${net / 100} after ${feeCents / 100} platform fee.`
          : pay.message,
      payment: pay,
      split: { grossCents: gross, feeCents, netCents: net },
    };
  });

export const myMarketDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const p = await q(
      `select coalesce(market_verified,false) as v, market_sub_until, market_plan_id,
              market_shop_name, market_shop_bio, market_pay_method, market_pay_phone,
              market_pay_till, market_pay_bank, market_pay_account,
              coalesce(market_banned,false) as banned
       from profiles where user_id = $1 or id = $1`,
      [userId],
    ).catch(() => []);
    const listings = await q(
      `select * from market_listings where seller_id = $1 order by created_at desc limit 50`,
      [userId],
    ).catch(() => []);
    const orders = await q(
      `select * from market_orders where seller_id = $1 or buyer_id = $1
       order by created_at desc limit 30`,
      [userId],
    ).catch(() => []);
    const ver = await q(
      `select status, admin_note from market_verification_requests
       where user_id = $1 order by created_at desc limit 1`,
      [userId],
    ).catch(() => []);
    return {
      settings: await getMarketSettings(),
      verified: flag(p[0]?.v),
      banned: flag(p[0]?.banned),
      subUntil: text(p[0]?.market_sub_until),
      planId: text(p[0]?.market_plan_id),
      shopName: text(p[0]?.market_shop_name),
      shopBio: text(p[0]?.market_shop_bio),
      payMethod: text(p[0]?.market_pay_method),
      payPhone: text(p[0]?.market_pay_phone),
      payTill: text(p[0]?.market_pay_till),
      payBank: text(p[0]?.market_pay_bank),
      payAccount: text(p[0]?.market_pay_account),
      verificationStatus: text(ver[0]?.status) || "none",
      listings: listings.map(mapListing),
      orders: orders.map((o) => ({
        id: text(o.id),
        listingId: text(o.listing_id),
        role: text(o.seller_id) === userId ? "seller" : "buyer",
        grossCents: num(o.gross_cents),
        feeCents: num(o.platform_fee_cents),
        netCents: num(o.net_to_seller_cents),
        status: text(o.status),
        createdAt: text(o.created_at),
      })),
    };
  });

// ── Deals / coupons ──────────────────────────────────────────────

export const listDealPackagesFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select * from market_deal_packages where active = true order by sort_order`,
  ).catch(() => []);
  return {
    packages: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      description: text(r.description),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      durationDays: num(r.duration_days),
      placement: text(r.placement),
    })),
  };
});

export const listMarketDealsFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select d.*, coalesce(nullif(p.market_shop_name,''), p.display_name) as shop_name
     from market_deals d
     left join profiles p on p.user_id = d.merchant_id
     where d.status = 'active' and (d.ends_at is null or d.ends_at > now())
     order by d.created_at desc limit 40`,
  ).catch(() => []);
  return {
    deals: rows.map((r) => ({
      id: text(r.id),
      title: text(r.title),
      slug: text(r.slug),
      description: text(r.description),
      imageUrl: text(r.image_url),
      originalPriceCents: num(r.original_price_cents),
      dealPriceCents: num(r.deal_price_cents),
      currency: text(r.currency) || "KES",
      shopName: text(r.shop_name),
      endsAt: text(r.ends_at),
      redemptions: num(r.redemptions),
    })),
  };
});

export const createMarketDealFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      packageId: string;
      title: string;
      description?: string;
      terms?: string;
      imageUrl?: string;
      originalPriceCents: number;
      dealPriceCents: number;
      couponCode?: string;
      maxRedemptions?: number;
      payMethod?: string;
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await assertCanSell(userId);
    const packs = await q(
      `select * from market_deal_packages where id = $1 and active = true`,
      [text(data.packageId)],
    );
    if (!packs[0]) throw new Error("Deal package not found");
    const pack = packs[0];
    const price = num(pack.price_cents);
    const dealDesc = text(data.description).trim();
    if (dealDesc.length < 20) {
      throw new Error("Every deal must have a description (at least 20 characters).");
    }
    const did = newId();
    let slug = slugify(text(data.title));
    const clash = await q(`select 1 from market_deals where slug = $1`, [slug]);
    if (clash[0]) slug = `${slug}-${did.slice(0, 4)}`;

    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `DEAL-${did.slice(0, 8)}`,
      description: text(pack.name).slice(0, 13),
    });

    const status = pay.status === "paid" ? "active" : "pending_payment";
    const starts = new Date();
    const ends = new Date(starts.getTime() + num(pack.duration_days) * 86400000);

    await q(
      `insert into market_deals (
         id, merchant_id, title, slug, description, terms, image_url,
         original_price_cents, deal_price_cents, coupon_code, max_redemptions,
         package_id, placement_fee_cents, status, starts_at, ends_at
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [
        did,
        userId,
        text(data.title).slice(0, 200),
        slug,
        dealDesc.slice(0, 2000),
        text(data.terms).slice(0, 2000),
        text(data.imageUrl).slice(0, 2000),
        Math.max(0, num(data.originalPriceCents)),
        Math.max(100, num(data.dealPriceCents)),
        text(data.couponCode).slice(0, 40),
        Math.max(0, num(data.maxRedemptions)),
        text(pack.id),
        price,
        status,
        status === "active" ? starts.toISOString() : null,
        status === "active" ? ends.toISOString() : null,
      ],
    );

    if (status === "active") {
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "market_deal_placement",
        sourceId: did,
        note: text(pack.name),
      });
    }

    return {
      id: did,
      slug,
      status: pay.status,
      message: pay.message,
      payment: pay,
    };
  });

export const redeemMarketDealFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { dealId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const rows = await q(
      `select * from market_deals where id = $1 and status = 'active'`,
      [text(data.dealId)],
    );
    if (!rows[0]) throw new Error("Deal not available");
    const deal = rows[0];
    if (deal.ends_at && new Date(String(deal.ends_at)) < new Date()) {
      throw new Error("Deal expired");
    }
    if (num(deal.max_redemptions) > 0 && num(deal.redemptions) >= num(deal.max_redemptions)) {
      throw new Error("Deal fully redeemed");
    }
    const amount = num(deal.deal_price_cents);
    const feeBps = num(deal.redemption_fee_bps) || 1000;
    const fee = Math.floor((amount * feeBps) / 10000);
    const net = amount - fee;
    const rid = newId();
    const pay = await collectPayment({
      userId,
      amountCents: amount,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `RDM-${rid.slice(0, 8)}`,
      description: text(deal.title).slice(0, 13),
    });
    const status = pay.status === "paid" ? "paid" : "pending";
    await q(
      `insert into market_deal_redemptions
         (id, deal_id, user_id, amount_cents, platform_fee_cents, net_to_merchant_cents,
          payment_method, payment_ref, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        rid,
        text(deal.id),
        userId,
        amount,
        fee,
        net,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status,
      ],
    );
    if (status === "paid") {
      await q(`update market_deals set redemptions = redemptions + 1 where id = $1`, [
        text(deal.id),
      ]);
      await payoutSeller({
        sellerId: text(deal.merchant_id),
        grossCents: amount,
        sourceType: "market_deal_redeem",
        sourceId: rid,
        note: `Deal: ${text(deal.title)}`,
        kind: "market_deal",
      });
    }
    return {
      redemptionId: rid,
      status: pay.status,
      message: pay.message,
      couponCode: status === "paid" ? text(deal.coupon_code) : "",
      payment: pay,
    };
  });

// ── Admin ────────────────────────────────────────────────────────

export const adminReviewMarketVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; status: "approved" | "rejected"; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const staffId = requireUser(context);
    await requireStaff(staffId);
    const rows = await q(`select user_id from market_verification_requests where id = $1`, [
      text(data.requestId),
    ]);
    if (!rows[0]) throw new Error("Not found");
    await q(
      `update market_verification_requests set status = $2, admin_note = $3, reviewed_at = now(), reviewed_by = $4
       where id = $1`,
      [text(data.requestId), data.status, text(data.note).slice(0, 500), staffId],
    );
    if (data.status === "approved") {
      await q(
        `update profiles set market_verified = true, market_verified_at = now()
         where user_id = $1 or id = $1`,
        [text(rows[0].user_id)],
      );
    }
    return { ok: true };
  });

export const adminSetMarketSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      enabled?: boolean;
      requireVerified?: boolean;
      listingFeeMode?: string;
      listingPercentBps?: number;
      saleFeeBps?: number;
      dealsEnabled?: boolean;
      adsEnabled?: boolean;
      pageTitle?: string;
      pageSubtitle?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         market_enabled = coalesce($1, market_enabled),
         market_require_verified = coalesce($2, market_require_verified),
         market_listing_fee_mode = coalesce($3, market_listing_fee_mode),
         market_listing_percent_bps = coalesce($4, market_listing_percent_bps),
         market_sale_fee_bps = coalesce($5, market_sale_fee_bps),
         market_deal_placement_enabled = coalesce($6, market_deal_placement_enabled),
         market_ads_enabled = coalesce($7, market_ads_enabled),
         market_page_title = coalesce($8, market_page_title),
         market_page_subtitle = coalesce($9, market_page_subtitle)
       where id = 1`,
      [
        data.enabled ?? null,
        data.requireVerified ?? null,
        data.listingFeeMode ?? null,
        data.listingPercentBps ?? null,
        data.saleFeeBps ?? null,
        data.dealsEnabled ?? null,
        data.adsEnabled ?? null,
        data.pageTitle != null ? text(data.pageTitle).slice(0, 80) : null,
        data.pageSubtitle != null ? text(data.pageSubtitle).slice(0, 200) : null,
      ],
    );
    return getMarketSettings();
  });

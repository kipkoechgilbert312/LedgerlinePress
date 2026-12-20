/**
 * Featured Employer branding packs — upsell on the jobs board.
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

export type BrandingPack = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  durationDays: number;
  featuredBadge: boolean;
  homepageSpotlight: boolean;
  jobsBoardBanner: boolean;
  logoOnListings: boolean;
  priorityBoost: number;
  maxFeaturedJobs: number;
  customColor: boolean;
  analytics: boolean;
};

function mapPack(r: Record<string, any>): BrandingPack {
  return {
    id: text(r.id),
    name: text(r.name),
    description: text(r.description),
    priceCents: num(r.price_cents),
    currency: text(r.currency) || "KES",
    durationDays: num(r.duration_days) || 30,
    featuredBadge: flag(r.featured_badge),
    homepageSpotlight: flag(r.homepage_spotlight),
    jobsBoardBanner: flag(r.jobs_board_banner),
    logoOnListings: flag(r.logo_on_listings),
    priorityBoost: num(r.priority_boost),
    maxFeaturedJobs: num(r.max_featured_jobs),
    customColor: flag(r.custom_color),
    analytics: flag(r.analytics),
  };
}

export async function brandingEnabled(): Promise<boolean> {
  try {
    const rows = await q(
      `select coalesce(employer_branding_enabled, true) as e from site_settings where id = 1`,
    );
    return rows[0]?.e == null ? true : flag(rows[0].e);
  } catch {
    return true;
  }
}

export async function listBrandingPacks(): Promise<BrandingPack[]> {
  const rows = await q(
    `select * from employer_branding_packs where active = true order by sort_order, price_cents`,
  ).catch(() => []);
  if (rows.length) return rows.map(mapPack);
  // fallback defaults
  return [
    mapPack({
      id: "brand_starter",
      name: "Starter Featured",
      description: "Featured badge + logo on job cards.",
      price_cents: 150000,
      duration_days: 30,
      featured_badge: true,
      logo_on_listings: true,
      priority_boost: 10,
      max_featured_jobs: 2,
    }),
  ];
}

async function getOwnedCompanyId(userId: string, preferred?: string): Promise<string> {
  if (preferred) {
    const own = await q(
      `select user_id as id from profiles where user_id = $1 and user_id = $2 limit 1`,
      [preferred, userId],
    );
    if (own[0]) return text(own[0].id);
  }
  const rows = await q(
    `select user_id as id from profiles where user_id = $1 limit 1`,
    [userId],
  );
  if (!rows[0]) throw new Error("Create a company profile before buying a branding pack.");
  return text(rows[0].id);
}

/** Public: featured employers for jobs board / homepage */
export const listFeaturedEmployersFn = createServerFn({ method: "GET" })
  .validator((d: { limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    if (!(await brandingEnabled())) return { employers: [] };
    const limit = Math.min(20, Math.max(1, num(data.limit) || 8));
    const rows = await q(
      `select user_id as id, company_name as name, logo_url, banner_url, brand_color,
              tagline, about_short, website_url, featured_until, featured_pack_id,
              featured_priority, spotlight_enabled
       from profiles
       where featured_until is not null and featured_until > now()
       order by featured_priority desc, featured_until desc
       limit $1`,
      [limit],
    ).catch(() => []);
    return {
      employers: rows.map((r) => ({
        id: text(r.id),
        name: text(r.name),
        logoUrl: text(r.logo_url),
        bannerUrl: text(r.banner_url),
        brandColor: text(r.brand_color),
        tagline: text(r.tagline),
        aboutShort: text(r.about_short),
        websiteUrl: text(r.website_url),
        featuredUntil: text(r.featured_until),
        packId: text(r.featured_pack_id),
        priority: num(r.featured_priority),
        spotlight: flag(r.spotlight_enabled),
      })),
    };
  });

export const listBrandingPacksFn = async () => {
  const enabled = await brandingEnabled();
  const packs = await listBrandingPacks();
  return { enabled, packs };
};

export const myEmployerBrandingFn = async ({ context }: { context: any }) => {
    const userId = requireUser(context);
    const companies = await q(
      `select user_id as id, company_name as name, logo_url, banner_url, brand_color,
              tagline, about_short, website_url, featured_until, featured_pack_id,
              featured_priority, spotlight_enabled
       from profiles where user_id = $1`,
      [userId],
    ).catch(() => []);
    const orders = await q(
      `select * from employer_branding_orders where user_id = $1 order by created_at desc limit 20`,
      [userId],
    ).catch(() => []);
    const packs = await listBrandingPacks();
    return {
      enabled: await brandingEnabled(),
      packs,
      companies: companies.map((c) => ({
        id: text(c.id),
        name: text(c.name),
        logoUrl: text(c.logo_url),
        bannerUrl: text(c.banner_url),
        brandColor: text(c.brand_color),
        tagline: text(c.tagline),
        aboutShort: text(c.about_short),
        websiteUrl: text(c.website_url),
        featuredUntil: text(c.featured_until),
        packId: text(c.featured_pack_id),
        isFeatured: c.featured_until != null && new Date(String(c.featured_until)) > new Date(),
        spotlight: flag(c.spotlight_enabled),
      })),
      orders: orders.map((o) => ({
        id: text(o.id),
        packId: text(o.pack_id),
        packName: text(o.pack_name),
        amountCents: num(o.amount_cents),
        status: text(o.status),
        endsAt: text(o.ends_at),
        createdAt: text(o.created_at),
      })),
    };
  };

export const updateCompanyBrandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      companyId: string;
      logoUrl?: string;
      bannerUrl?: string;
      brandColor?: string;
      tagline?: string;
      aboutShort?: string;
      websiteUrl?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const companyId = await getOwnedCompanyId(userId, text(data.companyId));
    await q(
      `update profiles set
         logo_url = coalesce(nullif($2, ''), logo_url),
         banner_url = coalesce(nullif($3, ''), banner_url),
         brand_color = coalesce(nullif($4, ''), brand_color),
         tagline = coalesce(nullif($5, ''), tagline),
         about_short = coalesce(nullif($6, ''), about_short),
         website_url = coalesce(nullif($7, ''), website_url),
         company_logo = coalesce(nullif($2, ''), company_logo),
         company_about = coalesce(nullif($6, ''), company_about),
         company_website = coalesce(nullif($7, ''), company_website)
       where user_id = $1`,
      [
        companyId,
        text(data.logoUrl).slice(0, 2000),
        text(data.bannerUrl).slice(0, 2000),
        text(data.brandColor).slice(0, 20),
        text(data.tagline).slice(0, 160),
        text(data.aboutShort).slice(0, 500),
        text(data.websiteUrl).slice(0, 500),
      ],
    );
    return { ok: true, companyId };
  });

/**
 * Purchase branding pack.
 * payMethod: wallet | mpesa | pending | mark_paid (staff)
 * Optional phone for M-Pesa STK; falls back to profile payment_phone / preferred method.
 */
export const purchaseBrandingPackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      packId: string;
      companyId?: string;
      payMethod?: "wallet" | "mpesa" | "pending" | "mark_paid" | "paypal" | "other";
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    if (!(await brandingEnabled())) throw new Error("Employer branding is disabled.");
    const packs = await listBrandingPacks();
    const pack = packs.find((p) => p.id === text(data.packId));
    if (!pack) throw new Error("Pack not found.");
    const companyId = await getOwnedCompanyId(userId, data.companyId);

    // Preferred payment from profile when not specified
    let payMethod = text(data.payMethod);
    if (!payMethod) {
      const pref = await q(
        `select coalesce(payment_method, '') as m, coalesce(payment_phone, '') as phone,
                coalesce(mpesa_phone, '') as mpesa_phone
         from profiles where user_id = $1 or id = $1 limit 1`,
        [userId],
      ).catch(() => []);
      payMethod = text(pref[0]?.m) || "mpesa";
      if (!data.phone && (text(pref[0]?.phone) || text(pref[0]?.mpesa_phone))) {
        (data as { phone?: string }).phone = text(pref[0]?.phone) || text(pref[0]?.mpesa_phone);
      }
    }
    if (!["wallet", "mpesa", "pending", "mark_paid", "paypal", "other"].includes(payMethod)) {
      payMethod = "mpesa";
    }

    const orderId = id();
    let status = "pending";
    let stkCheckoutId = "";
    let payPhone = "";

    if (payMethod === "wallet") {
      const w = await q(
        `select available_cents from user_wallets where user_id = $1`,
        [userId],
      ).catch(() => []);
      const bal = num(w[0]?.available_cents);
      if (bal < pack.priceCents) {
        throw new Error(
          `Insufficient wallet balance. Need ${(pack.priceCents / 100).toFixed(0)} ${pack.currency}. Or pay with M-Pesa.`,
        );
      }
      await q(
        `update user_wallets set available_cents = available_cents - $2, updated_at = now() where user_id = $1`,
        [userId, pack.priceCents],
      );
      status = "paid";
    } else if (payMethod === "mark_paid") {
      await requireStaff(userId);
      status = "paid";
    } else if (payMethod === "mpesa") {
      payPhone = text(data.phone).replace(/\s+/g, "");
      if (!payPhone) {
        const pref = await q(
          `select coalesce(payment_phone, mpesa_phone, phone, '') as phone
           from profiles where user_id = $1 or id = $1 limit 1`,
          [userId],
        ).catch(() => []);
        payPhone = text(pref[0]?.phone).replace(/\s+/g, "");
      }
      if (!payPhone) {
        throw new Error("Enter an M-Pesa phone number to receive the STK prompt.");
      }
      try {
        const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
        const cfg = await getMpesaConfigFromSettings();
        const amountKes = Math.max(1, Math.round(pack.priceCents / 100));
        const base =
          process.env.SITE_URL ||
          process.env.VITE_SITE_URL ||
          process.env.BETTER_AUTH_URL ||
          "";
        const callbackUrl = `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
        const result = await stkPush(
          cfg,
          payPhone,
          amountKes,
          `BRAND-${orderId.slice(0, 8)}`,
          `Employer branding: ${pack.name}`.slice(0, 13),
          callbackUrl,
        );
        stkCheckoutId = text(result.checkoutRequestId);
        if (!stkCheckoutId) {
          throw new Error(text((result as { errorMessage?: string }).errorMessage) || "STK push failed");
        }
        status = "pending";
      } catch (e) {
        throw new Error(e instanceof Error ? e.message : "M-Pesa STK failed");
      }
    }
    // pending / paypal / other → order stays pending for manual settlement

    const starts = new Date();
    let ends = new Date(starts.getTime() + pack.durationDays * 86400000);
    const cur = await q(`select featured_until from profiles where user_id = $1`, [companyId]);
    if (cur[0]?.featured_until) {
      const existing = new Date(String(cur[0].featured_until));
      if (existing > starts) {
        ends = new Date(existing.getTime() + pack.durationDays * 86400000);
      }
    }

    await q(
      `insert into employer_branding_orders
         (id, user_id, company_id, pack_id, pack_name, amount_cents, currency, duration_days, status, payment_method, payment_ref, starts_at, ends_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        orderId,
        userId,
        companyId,
        pack.id,
        pack.name,
        pack.priceCents,
        pack.currency,
        pack.durationDays,
        status,
        payMethod,
        stkCheckoutId || payPhone || "",
        status === "paid" ? starts.toISOString() : null,
        status === "paid" ? ends.toISOString() : null,
      ],
    );

    if (status === "paid") {
      await activatePackOnCompany(companyId, pack, ends);
      try {
        const { recordPlatformTake } = await import("./platform-fee-tax.server");
        await recordPlatformTake({
          sourceType: "employer_branding",
          sourceId: orderId,
          userId,
          split: {
            grossCents: pack.priceCents,
            feeCents: pack.priceCents,
            taxCents: 0,
            netCents: 0,
            feeBps: 10000,
            taxBps: 0,
          },
          note: `Branding pack ${pack.name}`,
        });
      } catch {
        /* */
      }
    }

    if (payMethod === "mpesa" && stkCheckoutId) {
      return {
        orderId,
        status: "pending_payment" as const,
        endsAt: null as string | null,
        message: `M-Pesa prompt sent to ${payPhone}. Enter PIN to activate your pack.`,
        payment: {
          method: "mpesa",
          phone: payPhone,
          checkoutRequestId: stkCheckoutId,
          amountCents: pack.priceCents,
        },
      };
    }

    return {
      orderId,
      status,
      endsAt: status === "paid" ? ends.toISOString() : null,
      message:
        status === "paid"
          ? `Pack activated until ${ends.toISOString().slice(0, 10)}.`
          : payMethod === "pending" || payMethod === "paypal" || payMethod === "other"
            ? `Order created. Complete payment via ${payMethod}; admin will activate after confirmation.`
            : "Order created (pending payment).",
      payment: { method: payMethod, amountCents: pack.priceCents },
    };
  });

/** Confirm branding order after M-Pesa callback / admin (idempotent activate) */
export const confirmBrandingPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const rows = await q(`select * from employer_branding_orders where id = $1`, [
      text(data.orderId),
    ]);
    if (!rows[0]) throw new Error("Order not found");
    const isOwner = text(rows[0].user_id) === userId;
    if (!isOwner) await requireStaff(userId);
    if (text(rows[0].status) === "paid") return { ok: true, already: true };

    const packs = await listBrandingPacks();
    const pack = packs.find((p) => p.id === text(rows[0].pack_id));
    if (!pack) throw new Error("Pack missing");
    const starts = new Date();
    let ends = new Date(starts.getTime() + num(rows[0].duration_days) * 86400000);
    const cur = await q(`select featured_until from profiles where user_id = $1`, [
      text(rows[0].company_id),
    ]);
    if (cur[0]?.featured_until) {
      const existing = new Date(String(cur[0].featured_until));
      if (existing > starts) {
        ends = new Date(existing.getTime() + num(rows[0].duration_days) * 86400000);
      }
    }
    await q(
      `update employer_branding_orders set status = 'paid', starts_at = $2, ends_at = $3,
         payment_ref = coalesce(nullif($4,''), payment_ref)
       where id = $1`,
      [
        text(data.orderId),
        starts.toISOString(),
        ends.toISOString(),
        text(data.paymentRef),
      ],
    );
    await activatePackOnCompany(text(rows[0].company_id), pack, ends);
    try {
      const { recordPlatformTake } = await import("./platform-fee-tax.server");
      await recordPlatformTake({
        sourceType: "employer_branding",
        sourceId: text(data.orderId),
        userId: text(rows[0].user_id),
        split: {
          grossCents: num(rows[0].amount_cents),
          feeCents: num(rows[0].amount_cents),
          taxCents: 0,
          netCents: 0,
          feeBps: 10000,
          taxBps: 0,
        },
        note: `Branding pack ${text(rows[0].pack_name)}`,
      });
    } catch {
      /* */
    }
    return { ok: true, endsAt: ends.toISOString() };
  });

async function activatePackOnCompany(companyId: string, pack: BrandingPack, ends: Date) {
  await q(
    `update profiles set
       featured_until = $2,
       featured_pack_id = $3,
       featured_priority = $4,
       spotlight_enabled = $5
     where user_id = $1`,
    [
      companyId,
      ends.toISOString(),
      pack.id,
      pack.priorityBoost,
      pack.homepageSpotlight,
    ],
  );
  // Boost existing published jobs up to max
  await q(
    `update jobs set branding_featured = true, branding_featured_until = $2
     where company_id = $1 and status = 'published'
       and id in (
         select id from jobs where company_id = $1 and status = 'published'
         order by published_at desc nulls last limit $3
       )`,
    [companyId, ends.toISOString(), pack.maxFeaturedJobs],
  ).catch(() => null);
}

export const adminMarkBrandingPaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    const rows = await q(`select * from employer_branding_orders where id = $1`, [
      text(data.orderId),
    ]);
    if (!rows[0]) throw new Error("Order not found");
    if (text(rows[0].status) === "paid") return { ok: true, already: true };
    const packs = await listBrandingPacks();
    const pack = packs.find((p) => p.id === text(rows[0].pack_id));
    if (!pack) throw new Error("Pack missing");
    const starts = new Date();
    const ends = new Date(starts.getTime() + num(rows[0].duration_days) * 86400000);
    await q(
      `update employer_branding_orders set status = 'paid', starts_at = $2, ends_at = $3, payment_method = 'mark_paid'
       where id = $1`,
      [text(data.orderId), starts.toISOString(), ends.toISOString()],
    );
    await activatePackOnCompany(text(rows[0].company_id), pack, ends);
    return { ok: true, endsAt: ends.toISOString() };
  });

export const adminSetBrandingEnabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(`update site_settings set employer_branding_enabled = $1 where id = 1`, [
      !!data.enabled,
    ]);
    return { enabled: !!data.enabled };
  });

export const adminUpsertBrandingPackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      name: string;
      description?: string;
      priceCents: number;
      durationDays: number;
      featuredBadge?: boolean;
      homepageSpotlight?: boolean;
      jobsBoardBanner?: boolean;
      logoOnListings?: boolean;
      priorityBoost?: number;
      maxFeaturedJobs?: number;
      customColor?: boolean;
      analytics?: boolean;
      active?: boolean;
      sortOrder?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    const packId = text(data.id) || `brand_${id().slice(0, 8)}`;
    await q(
      `insert into employer_branding_packs (
         id, name, description, price_cents, duration_days,
         featured_badge, homepage_spotlight, jobs_board_banner, logo_on_listings,
         priority_boost, max_featured_jobs, custom_color, analytics, active, sort_order
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       on conflict (id) do update set
         name = excluded.name,
         description = excluded.description,
         price_cents = excluded.price_cents,
         duration_days = excluded.duration_days,
         featured_badge = excluded.featured_badge,
         homepage_spotlight = excluded.homepage_spotlight,
         jobs_board_banner = excluded.jobs_board_banner,
         logo_on_listings = excluded.logo_on_listings,
         priority_boost = excluded.priority_boost,
         max_featured_jobs = excluded.max_featured_jobs,
         custom_color = excluded.custom_color,
         analytics = excluded.analytics,
         active = excluded.active,
         sort_order = excluded.sort_order`,
      [
        packId,
        text(data.name).slice(0, 80),
        text(data.description).slice(0, 500),
        Math.max(0, num(data.priceCents)),
        Math.max(1, num(data.durationDays) || 30),
        data.featuredBadge !== false,
        !!data.homepageSpotlight,
        !!data.jobsBoardBanner,
        data.logoOnListings !== false,
        num(data.priorityBoost) || 10,
        num(data.maxFeaturedJobs) || 3,
        !!data.customColor,
        !!data.analytics,
        data.active !== false,
        num(data.sortOrder) || 100,
      ],
    );
    return { id: packId };
  });

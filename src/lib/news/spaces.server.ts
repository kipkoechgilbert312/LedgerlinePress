/**
 * Provider Spaces — paid dashboards, discovery, M-Pesa provision.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { randomBytes, createHash } from "node:crypto";
import { stkPush, type MpesaConfig } from "@/lib/news/mpesa";
import { assertRateLimit } from "@/lib/news/rate-limit.server";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }
function flag(v: unknown) { return v === true || v === "t" || v === "true" || v === 1; }
function clean(s: string, max: number) { return s.trim().replace(/\s+/g, " ").slice(0, max); }
function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "space";
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

async function getMpesaCfg(): Promise<MpesaConfig | null> {
  const rows = await q<any>(`select mpesa_enabled, mpesa_env, mpesa_consumer_key, mpesa_consumer_secret,
    mpesa_shortcode, mpesa_initiator, mpesa_security_credential, mpesa_passkey from site_settings limit 1`);
  const r = rows[0];
  if (!r || !flag(r.mpesa_enabled)) return null;
  return {
    enabled: true,
    env: (text(r.mpesa_env) === "production" ? "production" : "sandbox") as "sandbox" | "production",
    consumerKey: text(r.mpesa_consumer_key), consumerSecret: text(r.mpesa_consumer_secret),
    shortcode: text(r.mpesa_shortcode), initiator: text(r.mpesa_initiator),
    securityCredential: text(r.mpesa_security_credential), passkey: text(r.mpesa_passkey),
  };
}

async function originOf(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    return new URL(getRequest().url).origin;
  } catch { return process.env.APP_URL || ""; }
}

export type SpaceCategory = { id: string; parentId: string; name: string; slug: string; description: string; icon: string; sortOrder: number; enabled: boolean; serviceCount: number };
export type SpacePlan = { key: string; name: string; description: string; priceCents: number; currency: string; durationDays: number; maxServices: number; features: Record<string, any>; enabled: boolean };
export type ProviderSpace = {
  id: string; userId: string; slug: string; displayName: string; tagline: string; aboutMd: string;
  logoUrl: string; coverUrl: string; categoryId: string; city: string; country: string; phone: string; email: string; website: string;
  social: Record<string, string>; status: string; planKey: string; canEarn: boolean; videosEnabled: boolean; statsEnabled: boolean; editorsEnabled: boolean;
  expiresAt: string | null; termsAcceptedAt: string | null; views: number; createdAt: string;
};
export type ProviderService = {
  id: string; spaceId: string; userId: string; categoryId: string; title: string; slug: string; summary: string; bodyMd: string;
  priceCents: number; priceLabel: string; currency: string; location: string; availability: string; status: string; featured: boolean;
  tags: string; externalLinks: { label: string; url: string }[]; coverUrl: string; views: number; clicks: number; enquiries: number;
  publishedAt: string | null; createdAt: string; spaceName?: string; spaceSlug?: string; categoryName?: string;
  qualityScore?: number; rank?: number;
};

function mapCategory(r: Record<string, any>): SpaceCategory {
  return { id: text(r.id), parentId: text(r.parent_id), name: text(r.name), slug: text(r.slug), description: text(r.description), icon: text(r.icon), sortOrder: num(r.sort_order), enabled: flag(r.enabled), serviceCount: num(r.service_count) };
}
function mapPlan(r: Record<string, any>): SpacePlan {
  let features: Record<string, any> = {};
  try { features = JSON.parse(text(r.features_json) || "{}"); } catch { /* */ }
  return { key: text(r.key), name: text(r.name), description: text(r.description), priceCents: num(r.price_cents), currency: text(r.currency) || "KES", durationDays: num(r.duration_days), maxServices: num(r.max_services), features, enabled: flag(r.enabled) };
}
function mapSpace(r: Record<string, any>): ProviderSpace {
  let social: Record<string, string> = {};
  try { social = JSON.parse(text(r.social_json) || "{}"); } catch { /* */ }
  return {
    id: text(r.id), userId: text(r.user_id), slug: text(r.slug), displayName: text(r.display_name), tagline: text(r.tagline), aboutMd: text(r.about_md),
    logoUrl: text(r.logo_url), coverUrl: text(r.cover_url), categoryId: text(r.category_id), city: text(r.city), country: text(r.country) || "KE",
    phone: text(r.phone), email: text(r.email), website: text(r.website), social, status: text(r.status), planKey: text(r.plan_key),
    canEarn: flag(r.can_earn), videosEnabled: flag(r.videos_enabled), statsEnabled: flag(r.stats_enabled), editorsEnabled: flag(r.editors_enabled),
    expiresAt: r.expires_at ? text(r.expires_at) : null, termsAcceptedAt: r.terms_accepted_at ? text(r.terms_accepted_at) : null,
    views: num(r.views), createdAt: text(r.created_at),
  };
}
function mapService(r: Record<string, any>): ProviderService {
  let links: { label: string; url: string }[] = [];
  try { links = JSON.parse(text(r.external_links_json) || "[]"); } catch { /* */ }
  return {
    id: text(r.id), spaceId: text(r.space_id), userId: text(r.user_id), categoryId: text(r.category_id), title: text(r.title), slug: text(r.slug),
    summary: text(r.summary), bodyMd: text(r.body_md), priceCents: num(r.price_cents), priceLabel: text(r.price_label), currency: text(r.currency) || "KES",
    location: text(r.location), availability: text(r.availability), status: text(r.status), featured: flag(r.featured), tags: text(r.tags),
    externalLinks: Array.isArray(links) ? links : [], coverUrl: text(r.cover_url), views: num(r.views), clicks: num(r.clicks), enquiries: num(r.enquiries),
    publishedAt: r.published_at ? text(r.published_at) : null, createdAt: text(r.created_at),
    spaceName: r.space_name ? text(r.space_name) : undefined, spaceSlug: r.space_slug ? text(r.space_slug) : undefined, categoryName: r.category_name ? text(r.category_name) : undefined,
    qualityScore: r.quality_score != null ? num(r.quality_score) : undefined,
    rank: r.rank != null ? num(r.rank) : undefined,
  };
}

export const listSpaceCategories = async () => {
  return (await q(`select * from space_categories where enabled = true order by sort_order, name`)).map(mapCategory);
};
export const listSpacePlans = async () => {
  return (await q(`select * from space_plans where enabled = true order by sort_order`)).map(mapPlan);
};

export const searchServices = async (data: { q?: string; category?: string; city?: string; page?: number; limit?: number; sort?: string; source?: string }) => {
    const t0 = Date.now();
    const page = Math.max(1, num(data.page) || 1);
    const limit = Math.min(50, Math.max(1, num(data.limit) || 24));
    const offset = (page - 1) * limit;
    const query = clean(text(data.q), 200);
    const category = clean(text(data.category), 80);
    const city = clean(text(data.city), 80);
    const sort = text(data.sort) || "recent";
    const source = clean(text(data.source) || "web", 20);
    const params: unknown[] = [];
    const where: string[] = [`s.status = 'live'`, `sp.status = 'active'`];
    let rankSelect = "0::float as rank";
    let useFts = false;

    if (query) {
      // Prefer full-text search when the search_vector column exists; fall back to ILIKE.
      try {
        const probe = await q<{ ok: number }>(`select 1 as ok from information_schema.columns where table_name = 'provider_services' and column_name = 'search_vector' limit 1`);
        useFts = probe.length > 0;
      } catch {
        useFts = false;
      }
      if (useFts) {
        params.push(query);
        const qi = params.length;
        where.push(`(s.search_vector @@ plainto_tsquery('english', $${qi}) or s.title ilike '%' || $${qi} || '%' or s.tags ilike '%' || $${qi} || '%')`);
        rankSelect = `ts_rank_cd(coalesce(s.search_vector, ''::tsvector), plainto_tsquery('english', $${qi})) as rank`;
      } else {
        params.push(query);
        where.push(`(s.title ilike '%' || $${params.length} || '%' or s.summary ilike '%' || $${params.length} || '%' or s.tags ilike '%' || $${params.length} || '%')`);
      }
    }
    if (category) {
      params.push(category);
      where.push(`(s.category_id = $${params.length} or c.slug = $${params.length})`);
    }
    if (city) {
      params.push(city);
      where.push(`(s.location ilike '%' || $${params.length} || '%' or sp.city ilike '%' || $${params.length} || '%')`);
    }

    let order = "s.published_at desc nulls last";
    if (sort === "popular") order = "s.views desc";
    else if (sort === "price_asc") order = "s.price_cents asc nulls last";
    else if (sort === "price_desc") order = "s.price_cents desc nulls last";
    else if (sort === "quality") order = "coalesce(s.quality_score, 0) desc nulls last, s.views desc";
    else if (sort === "relevance" && query && useFts) order = "rank desc, s.views desc";
    else if (query && useFts) order = "rank desc, s.published_at desc nulls last";

    const countRows = await q<{ c: number }>(
      `select count(*)::int as c from provider_services s join provider_spaces sp on sp.id = s.space_id left join space_categories c on c.id = s.category_id where ${where.join(" and ")}`,
      params,
    );
    const total = num(countRows[0]?.c);
    params.push(limit, offset);
    const rows = await q(
      `select s.*, sp.display_name as space_name, sp.slug as space_slug, c.name as category_name, ${rankSelect}
       from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       left join space_categories c on c.id = s.category_id
       where ${where.join(" and ")}
       order by ${order}
       limit $${params.length - 1} offset $${params.length}`,
      params,
    );

    // Search analytics + gap intelligence (best-effort, never fail the request)
    try {
      const normalized = query.toLowerCase().replace(/\s+/g, " ").trim();
      if (normalized || category || city) {
        await q(
          `insert into search_events (query, normalized_query, category, city, result_count, source, latency_ms)
           values ($1, $2, $3, $4, $5, $6, $7)`,
          [query, normalized, category, city, total, source, Date.now() - t0],
        );
        if (total === 0 && normalized.length >= 2) {
          await q(
            `insert into search_gaps (normalized_query, hit_count, sample_queries)
             values ($1, 1, $2)
             on conflict (normalized_query) do update set
               hit_count = search_gaps.hit_count + 1,
               last_seen_at = now(),
               sample_queries = $2,
               updated_at = now()`,
            [normalized, JSON.stringify([query].slice(0, 5))],
          );
        }
      }
    } catch {
      /* analytics tables may not exist yet */
    }

    return {
      services: rows.map(mapService),
      total,
      page,
      limit,
      hasMore: offset + rows.length < total,
      fts: useFts && !!query,
      latencyMs: Date.now() - t0,
    };
};

export const getServiceBySlugFn = createServerFn({ method: "GET" })
  .validator((d: { spaceSlug: string; serviceSlug: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(`select s.*, sp.display_name as space_name, sp.slug as space_slug, sp.phone as space_phone, sp.email as space_email, sp.city as space_city, sp.logo_url as space_logo, sp.social_json, c.name as category_name from provider_services s join provider_spaces sp on sp.id = s.space_id left join space_categories c on c.id = s.category_id where sp.slug = $1 and s.slug = $2 and s.status = 'live' and sp.status = 'active'`, [clean(text(data.spaceSlug), 80), clean(text(data.serviceSlug), 80)]);
    if (!rows[0]) return null;
    const svc = mapService(rows[0]);
    void q(`update provider_services set views = views + 1 where id = $1`, [svc.id]);
    void q(`insert into provider_service_events (service_id, space_id, event_type) values ($1,$2,'view')`, [svc.id, svc.spaceId]);
    let social: Record<string, string> = {};
    try { social = JSON.parse(text(rows[0].social_json) || "{}"); } catch { /* */ }
    return { service: svc, media: [], space: { phone: text(rows[0].space_phone), email: text(rows[0].space_email), city: text(rows[0].space_city), logoUrl: text(rows[0].space_logo), social } };
  });

export const getSpacePublicFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    const rows = await q(`select * from provider_spaces where slug = $1 and status = 'active'`, [clean(text(data), 80)]);
    if (!rows[0]) return null;
    const space = mapSpace(rows[0]);
    void q(`update provider_spaces set views = views + 1 where id = $1`, [space.id]);
    const services = await q(`select s.*, c.name as category_name from provider_services s left join space_categories c on c.id = s.category_id where s.space_id = $1 and s.status = 'live' order by s.featured desc, s.published_at desc limit 100`, [space.id]);
    return { space, services: services.map(mapService) };
  });

export const featuredServices = async (limitValue?: number) => {
  const limit = Math.min(24, Math.max(1, num(limitValue) || 8));
  const rows = await q(`select s.*, sp.display_name as space_name, sp.slug as space_slug, c.name as category_name from provider_services s join provider_spaces sp on sp.id = s.space_id left join space_categories c on c.id = s.category_id where s.status = 'live' and sp.status = 'active' order by s.featured desc, s.views desc, s.published_at desc nulls last limit $1`, [limit]);
  return rows.map(mapService);
};

export const submitSpaceRequestPaid = async (data: { contactName: string; contactEmail: string; contactPhone: string; businessName: string; serviceDescription: string; categoryId: string; planKey: string; desiredFeatures?: string; budgetNote?: string; paymentMethod: string; mpesaPhone?: string }) => {
    const contactName = clean(text(data.contactName), 120);
    const contactEmail = clean(text(data.contactEmail), 200).toLowerCase();
    const contactPhone = clean(text(data.contactPhone), 40);
    const businessName = clean(text(data.businessName), 160) || contactName;
    const serviceDescription = clean(text(data.serviceDescription), 4000);
    const categoryId = clean(text(data.categoryId), 40);
    const planKey = clean(text(data.planKey), 40) || "basic";
    const paymentMethod = clean(text(data.paymentMethod), 40) || "mpesa";
    if (!contactName || !contactEmail || !serviceDescription) throw new Error("Name, email, and service description are required.");
    const plans = await q(`select * from space_plans where key = $1 and enabled = true`, [planKey]);
    if (!plans[0]) throw new Error("Invalid plan selected.");
    const plan = mapPlan(plans[0]);
    let categoryName = "";
    if (categoryId) {
      const cats = await q(`select name from space_categories where id = $1`, [categoryId]);
      categoryName = text(cats[0]?.name);
    }
    const id = randomBytes(12).toString("hex");
    await q(`insert into space_requests (id, user_id, contact_name, contact_email, contact_phone, business_name, service_description, desired_features, budget_note, status, plan_key, category_id, category_name, amount_cents, payment_method, login_email) values ($1,'',$2,$3,$4,$5,$6,$7,$8,'pending',$9,$10,$11,$12,$13,$14)`,
      [id, contactName, contactEmail, contactPhone, businessName, serviceDescription, clean(text(data.desiredFeatures), 500), clean(text(data.budgetNote), 300), planKey, categoryId, categoryName, plan.priceCents, paymentMethod, contactEmail]);
    if (paymentMethod === "mpesa" && plan.priceCents > 0) {
      const phone = clean(text(data.mpesaPhone) || contactPhone, 40);
      if (!phone) throw new Error("M-Pesa phone number is required.");
      const cfg = await getMpesaCfg();
      if (!cfg) throw new Error("M-Pesa is not configured.");
      const origin = await originOf();
      const callbackUrl = `${String(origin).replace(/\/$/, "")}/api/mpesa/stk-callback`;
      const accountRef = `SPC${id.slice(0, 8)}`.toUpperCase();
      const amountKes = Math.max(1, Math.round(plan.priceCents / 100));
      const result = await stkPush(cfg, phone, amountKes, accountRef, `Space ${plan.name}`.slice(0, 13), callbackUrl);
      await q(`update space_requests set checkout_request_id = $2, status = 'awaiting_payment', payment_ref = $3, updated_at = now() where id = $1`, [id, result.checkoutRequestId, accountRef]);
      await q(`insert into stk_payment_intents (user_id, feature_key, ref_id, amount_cents, phone, account_ref, description, checkout_request_id, merchant_request_id, status) values ('','spaces',$1,$2,$3,$4,$5,$6,$7,'prompted')`,
        [id, plan.priceCents, phone, accountRef, `Provider space: ${plan.name}`, result.checkoutRequestId, result.merchantRequestId || ""]);
      return { ok: true, requestId: id, status: "awaiting_payment", message: "M-Pesa prompt sent. Enter your PIN on your phone to complete payment.", checkoutRequestId: result.checkoutRequestId };
    }
    await q(`update space_requests set status = 'reviewing', updated_at = now() where id = $1`, [id]);
    return { ok: true, requestId: id, status: "reviewing", message: "Request submitted. An admin will confirm payment and send your login details by email." };
};

export async function provisionSpaceFromRequest(requestId: string) {
  const rows = await q(`select * from space_requests where id = $1`, [requestId]);
  if (!rows[0]) throw new Error("Request not found");
  const req = rows[0];
  if (text(req.space_id)) return { spaceId: text(req.space_id), slug: "", email: text(req.login_email) };
  const planKey = text(req.plan_key) || "basic";
  const plans = await q(`select * from space_plans where key = $1`, [planKey]);
  const plan = plans[0] ? mapPlan(plans[0]) : null;
  const features = plan?.features || {};
  const durationDays = plan?.durationDays || 365;
  const displayName = clean(text(req.business_name) || text(req.contact_name), 160);
  let baseSlug = slugify(displayName);
  let slug = baseSlug; let n = 0;
  while (true) {
    const exists = await q(`select id from provider_spaces where slug = $1`, [slug]);
    if (!exists[0]) break;
    n += 1; slug = `${baseSlug}-${n}`;
  }
  const email = clean(text(req.login_email) || text(req.contact_email), 200).toLowerCase();
  let userId = text(req.user_id);
  if (!userId) {
    const existing = await q<{ id: string }>(`select id from "user" where email = $1`, [email]);
    if (existing[0]) userId = text(existing[0].id);
    else {
      userId = randomBytes(16).toString("hex");
      await q(`insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ($1,$2,$3,true,now(),now()) on conflict (email) do nothing`, [userId, displayName, email]);
      const check = await q<{ id: string }>(`select id from "user" where email = $1`, [email]);
      userId = text(check[0]?.id) || userId;
      await q(`insert into "account" (id, "accountId", "providerId", "userId", "createdAt", "updatedAt") values ($1,$2,'credential',$3,now(),now()) on conflict do nothing`, [randomBytes(12).toString("hex"), email, userId]);
    }
  }
  try { await q(`insert into profiles (user_id, display_name, handle) values ($1,$2,$3) on conflict (user_id) do nothing`, [userId, displayName, slug]); } catch { /* */ }
  const spaceId = randomBytes(12).toString("hex");
  const expiresAt = new Date(Date.now() + durationDays * 86400000).toISOString();
  await q(`insert into provider_spaces (id, user_id, request_id, slug, display_name, tagline, about_md, category_id, phone, email, status, plan_key, can_earn, videos_enabled, stats_enabled, editors_enabled, expires_at, features_json) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'active',$11,$12,$13,$14,$15,$16,$17)`,
    [spaceId, userId, requestId, slug, displayName, clean(text(req.service_description), 200), text(req.service_description), text(req.category_id), text(req.contact_phone), email, planKey, !!features.earn, !!features.videos, features.stats !== false, !!features.editors, expiresAt, JSON.stringify(features)]);
  await q(`update space_requests set status = 'approved', space_id = $2, provisioned_at = now(), updated_at = now() where id = $1`, [requestId, spaceId]);
  return { spaceId, slug, email };
}

export const adminConfirmSpacePaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const requestId = clean(text(data.requestId), 40);
    if (data.paymentRef) await q(`update space_requests set payment_ref = $2, status = 'approved', updated_at = now() where id = $1`, [requestId, clean(text(data.paymentRef), 80)]);
    const result = await provisionSpaceFromRequest(requestId);
    return { ok: true, ...result, message: `Space created for ${result.email}. User can log in or use password reset.` };
  });

export async function handleSpacesStkPaid(checkoutRequestId: string, rawCallback: string) {
  const intents = await q(`select * from stk_payment_intents where checkout_request_id = $1 and feature_key = 'spaces'`, [checkoutRequestId]);
  if (!intents[0] || text(intents[0].status) === "paid") return;
  await q(`update stk_payment_intents set status = 'paid', raw_callback = $2, paid_at = now() where id = $1`, [text(intents[0].id), rawCallback]);
  const requestId = text(intents[0].ref_id);
  await q(`update space_requests set status = 'approved', payment_ref = $2, updated_at = now() where id = $1`, [requestId, checkoutRequestId]);
  await provisionSpaceFromRequest(requestId);
}

export const mySpaceFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(async ({ context }) => {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) return null;
  const rows = await q(`select * from provider_spaces where user_id = $1 order by created_at desc limit 1`, [userId]);
  if (!rows[0]) return null;
  const space = mapSpace(rows[0]);
  const services = await q(`select * from provider_services where space_id = $1 order by updated_at desc`, [space.id]);
  const planRows = await q(`select * from space_plans where key = $1`, [space.planKey]);
  const plan = planRows[0] ? mapPlan(planRows[0]) : null;
  let stats = null;
  if (space.statsEnabled) {
    const ev = await q<{ event_type: string; c: number }>(`select event_type, count(*)::int as c from provider_service_events where space_id = $1 and created_at > now() - interval '30 days' group by event_type`, [space.id]);
    stats = { views30d: num(ev.find((e) => text(e.event_type) === "view")?.c), clicks30d: num(ev.find((e) => text(e.event_type) === "click")?.c), enquiries30d: num(ev.find((e) => text(e.event_type) === "enquiry")?.c), totalServiceViews: services.reduce((a, s) => a + num(s.views), 0) };
  }
  return { space, services: services.map(mapService), plan, stats, serviceCount: services.length, maxServices: plan?.maxServices || 20 };
});

export const updateMySpaceFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { displayName?: string; tagline?: string; aboutMd?: string; city?: string; phone?: string; email?: string; website?: string; social?: Record<string, string>; logoUrl?: string; coverUrl?: string; categoryId?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = text((context as { userId?: string }).userId);
    const rows = await q(`select id from provider_spaces where user_id = $1 limit 1`, [userId]);
    if (!rows[0]) throw new Error("No space found.");
    await q(`update provider_spaces set display_name = coalesce(nullif($2,''), display_name), tagline = coalesce($3, tagline), about_md = coalesce($4, about_md), city = coalesce($5, city), phone = coalesce($6, phone), email = coalesce($7, email), website = coalesce($8, website), social_json = coalesce($9, social_json), logo_url = coalesce($10, logo_url), cover_url = coalesce($11, cover_url), category_id = coalesce(nullif($12,''), category_id), updated_at = now() where id = $1`,
      [text(rows[0].id), clean(text(data.displayName), 160), data.tagline != null ? clean(text(data.tagline), 240) : null, data.aboutMd != null ? text(data.aboutMd).slice(0, 20000) : null, data.city != null ? clean(text(data.city), 80) : null, data.phone != null ? clean(text(data.phone), 40) : null, data.email != null ? clean(text(data.email), 200) : null, data.website != null ? clean(text(data.website), 300) : null, data.social ? JSON.stringify(data.social) : null, data.logoUrl != null ? clean(text(data.logoUrl), 500) : null, data.coverUrl != null ? clean(text(data.coverUrl), 500) : null, data.categoryId != null ? clean(text(data.categoryId), 40) : null]);
    return { ok: true };
  });

export const acceptSpaceTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(async ({ context }) => {
  const userId = text((context as { userId?: string }).userId);
  const rows = await q(`select id from provider_spaces where user_id = $1 limit 1`, [userId]);
  if (!rows[0]) throw new Error("No space found.");
  await q(`insert into space_terms_acceptances (space_id, user_id, terms_version) values ($1,$2,'1')`, [text(rows[0].id), userId]);
  await q(`update provider_spaces set terms_accepted_at = now(), updated_at = now() where id = $1`, [text(rows[0].id)]);
  return { ok: true };
});

export const saveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { id?: string; title: string; summary?: string; bodyMd?: string; categoryId?: string; priceCents?: number; priceLabel?: string; location?: string; availability?: string; tags?: string; externalLinks?: { label: string; url: string }[]; coverUrl?: string; status?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = text((context as { userId?: string }).userId);
    const spaceRows = await q(`select * from provider_spaces where user_id = $1 limit 1`, [userId]);
    if (!spaceRows[0]) throw new Error("No space found.");
    const space = mapSpace(spaceRows[0]);
    if (space.status !== "active") throw new Error("Your space is not active.");
    if (space.expiresAt && new Date(space.expiresAt) < new Date()) throw new Error("Your space has expired.");
    if (!space.termsAcceptedAt) throw new Error("Please accept the posting terms before publishing.");
    const title = clean(text(data.title), 200);
    if (!title) throw new Error("Title is required.");
    let status = clean(text(data.status), 20) || "draft";
    if (status === "live") {
      const settings = await q<{ ugc_auto_approve: boolean }>(`select ugc_auto_approve from site_settings limit 1`);
      if (!flag(settings[0]?.ugc_auto_approve)) status = "pending";
    }
    const linksJson = JSON.stringify(data.externalLinks || []);
    if (data.id) {
      const id = clean(text(data.id), 40);
      await q(`update provider_services set title=$2, summary=$3, body_md=$4, category_id=$5, price_cents=$6, price_label=$7, location=$8, availability=$9, tags=$10, external_links_json=$11, cover_url=$12, status=$13, published_at=case when $13='live' and published_at is null then now() else published_at end, updated_at=now() where id=$1 and space_id=$14`,
        [id, title, clean(text(data.summary), 500), text(data.bodyMd).slice(0, 50000), clean(text(data.categoryId), 40), num(data.priceCents), clean(text(data.priceLabel), 80), clean(text(data.location), 120), clean(text(data.availability), 40) || "available", clean(text(data.tags), 300), linksJson, clean(text(data.coverUrl), 500), status, space.id]);
      return { ok: true, id, status };
    }
    let slug = slugify(title); let n = 0;
    while (true) {
      const exists = await q(`select id from provider_services where space_id = $1 and slug = $2`, [space.id, slug]);
      if (!exists[0]) break;
      n += 1; slug = `${slugify(title)}-${n}`;
    }
    const id = randomBytes(12).toString("hex");
    await q(`insert into provider_services (id, space_id, user_id, category_id, title, slug, summary, body_md, price_cents, price_label, location, availability, status, tags, external_links_json, cover_url, published_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16, case when $13='live' then now() else null end)`,
      [id, space.id, userId, clean(text(data.categoryId), 40), title, slug, clean(text(data.summary), 500), text(data.bodyMd).slice(0, 50000), num(data.priceCents), clean(text(data.priceLabel), 80), clean(text(data.location), 120), clean(text(data.availability), 40) || "available", status, clean(text(data.tags), 300), linksJson, clean(text(data.coverUrl), 500)]);
    return { ok: true, id, status, slug };
  });

export const deleteServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id: string) => id).handler(async ({ data, context }) => {
  await q(`update provider_services set status = 'archived', updated_at = now() where id = $1 and user_id = $2`, [clean(text(data), 40), text((context as { userId?: string }).userId)]);
  return { ok: true };
});

export const recordServiceClickFn = createServerFn({ method: "POST" }).validator((d: { serviceId: string; type?: string }) => d).handler(async ({ data }) => {
  const serviceId = clean(text(data.serviceId), 40);
  const type = clean(text(data.type), 20) || "click";
  const rows = await q(`select space_id from provider_services where id = $1`, [serviceId]);
  if (!rows[0]) return { ok: false };
  if (type === "click") await q(`update provider_services set clicks = clicks + 1 where id = $1`, [serviceId]);
  else if (type === "enquiry") await q(`update provider_services set enquiries = enquiries + 1 where id = $1`, [serviceId]);
  await q(`insert into provider_service_events (service_id, space_id, event_type) values ($1,$2,$3)`, [serviceId, text(rows[0].space_id), type]);
  return { ok: true };
});

export const adminListSpaceRequestsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(async () => {
  const rows = await q(`select * from space_requests order by created_at desc limit 200`);
  return rows.map((r) => ({ id: text(r.id), contactName: text(r.contact_name), contactEmail: text(r.contact_email), contactPhone: text(r.contact_phone), businessName: text(r.business_name), serviceDescription: text(r.service_description), planKey: text(r.plan_key), categoryName: text(r.category_name), amountCents: num(r.amount_cents), paymentMethod: text(r.payment_method), paymentRef: text(r.payment_ref), status: text(r.status), spaceId: text(r.space_id), adminNote: text(r.admin_note), createdAt: text(r.created_at) }));
});

export const adminListSpacesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(async () => {
  return (await q(`select * from provider_spaces order by created_at desc limit 200`)).map(mapSpace);
});

export const adminUpdateSpaceFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { spaceId: string; status?: string; canEarn?: boolean; videosEnabled?: boolean; statsEnabled?: boolean; editorsEnabled?: boolean; expiresAt?: string | null; planKey?: string }) => d)
  .handler(async ({ data }) => {
    await q(`update provider_spaces set status = coalesce(nullif($2,''), status), can_earn = coalesce($3, can_earn), videos_enabled = coalesce($4, videos_enabled), stats_enabled = coalesce($5, stats_enabled), editors_enabled = coalesce($6, editors_enabled), plan_key = coalesce(nullif($7,''), plan_key), updated_at = now() where id = $1`,
      [clean(text(data.spaceId), 40), data.status != null ? clean(text(data.status), 20) : "", data.canEarn != null ? flag(data.canEarn) : null, data.videosEnabled != null ? flag(data.videosEnabled) : null, data.statsEnabled != null ? flag(data.statsEnabled) : null, data.editorsEnabled != null ? flag(data.editorsEnabled) : null, data.planKey != null ? clean(text(data.planKey), 40) : ""]);
    return { ok: true };
  });

// ── Intent / natural-language search ───────────────────────────────────────

export type ParsedIntent = {
  q: string;
  category?: string;
  city?: string;
  priceMaxCents?: number;
  urgency?: "today" | "soon" | "any";
  affordable?: boolean;
  nearMe?: boolean;
};

const CATEGORY_HINTS: { re: RegExp; slug: string }[] = [
  { re: /\b(electric|electrician|wiring|socket)\b/i, slug: "repairs" },
  { re: /\b(plumb|plumber|pipe|leak)\b/i, slug: "repairs" },
  { re: /\b(clean|cleaner|cleaning)\b/i, slug: "cleaning" },
  { re: /\b(web|website|developer|app)\b/i, slug: "web-development" },
  { re: /\b(it support|computer|laptop|network)\b/i, slug: "it-support" },
  { re: /\b(tutor|tuition|teacher|exam)\b/i, slug: "tutoring" },
  { re: /\b(fitness|gym|trainer)\b/i, slug: "fitness" },
  { re: /\b(taxi|transport|delivery|logistics)\b/i, slug: "transport" },
];

const CITY_HINTS = [
  "nairobi", "mombasa", "kisumu", "nakuru", "eldoret", "thika", "kitale",
  "kampala", "lagos", "accra", "dar es salaam", "kigali",
];

export function parseServiceIntent(raw: string): ParsedIntent {
  const text = (raw || "").trim();
  const lower = text.toLowerCase();
  const out: ParsedIntent = { q: text };

  for (const h of CATEGORY_HINTS) {
    if (h.re.test(text)) {
      out.category = h.slug;
      break;
    }
  }
  for (const city of CITY_HINTS) {
    if (lower.includes(city)) {
      out.city = city;
      break;
    }
  }
  if (/\b(near me|nearby|close by)\b/i.test(text)) out.nearMe = true;
  if (/\b(today|asap|urgent|now)\b/i.test(text)) out.urgency = "today";
  else if (/\b(this week|soon)\b/i.test(text)) out.urgency = "soon";
  if (/\b(affordable|cheap|budget|low cost)\b/i.test(text)) {
    out.affordable = true;
    out.priceMaxCents = 500000; // soft hint KES 5,000
  }
  // Strip filler for keyword q
  let q = text
    .replace(/\b(find|looking for|need|want|an?|the|available|near me|today|asap|affordable|cheap)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (out.city) q = q.replace(new RegExp(out.city, "ig"), " ").replace(/\s+/g, " ").trim();
  out.q = q || text;
  return out;
}

export const intentSearchServicesFn = createServerFn({ method: "GET" })
  .validator((d: { query: string; page?: number; limit?: number; userCity?: string }) => d)
  .handler(async ({ data }) => {
    try { await assertRateLimit("search", text(data.query).slice(0, 40) || "anon"); } catch (e) { throw e; }
    const intent = parseServiceIntent(text(data.query));
    const city = intent.city || (intent.nearMe ? clean(text(data.userCity), 80) : undefined);
    const result = await searchServices({
      q: intent.q,
      category: intent.category,
      city,
      page: data.page || 1,
      limit: data.limit || 24,
      sort: intent.affordable ? "price_asc" : "popular",
    });
    // Soft filter by price if affordable
    let services = result.services;
    if (intent.priceMaxCents && intent.priceMaxCents > 0) {
      const filtered = services.filter((s) => !s.priceCents || s.priceCents <= intent.priceMaxCents!);
      if (filtered.length) services = filtered;
    }
    return {
      intent,
      ...result,
      services,
      alternatives:
        result.total === 0
          ? await searchServices({
              q: intent.category || intent.q, page: 1, limit: 12, sort: "popular",
            }).then((r) => r.services)
          : [],
    };
  });

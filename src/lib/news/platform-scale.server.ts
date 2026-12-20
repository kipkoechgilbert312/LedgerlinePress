/**
 * Scale / discovery / network-effect platform features:
 * - Public API key management & gated catalogue access
 * - User collections / wishlists
 * - Service comparison
 * - Price & availability alerts
 * - Affiliate partner network
 * - Feature flags
 * - Listing quality scoring
 * - Search gap intelligence
 * - Event outbox helpers
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { createHash, randomBytes } from "node:crypto";
import { assertRateLimit } from "@/lib/news/rate-limit.server";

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
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  // Prefer .query (Sql surface); fall back to unsafe if a host patches it on.
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function hashKey(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

async function requireUserId(context: unknown): Promise<string> {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function requireAdmin(context: unknown): Promise<string> {
  const userId = await requireUserId(context);
  const rows = await q<{ role: string }>(
    `select coalesce(role, '') as role from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  );
  const role = text(rows[0]?.role);
  if (role !== "admin" && role !== "super_admin") throw new Error("Admin only");
  return userId;
}


// ── Feature flags ───────────────────────────────────────────────────────

export async function isFeatureEnabled(key: string, userId?: string): Promise<boolean> {
  try {
    const rows = await q<{ enabled: boolean; rollout_percent: number; allowlist_json: string }>(
      `select enabled, rollout_percent, allowlist_json from feature_flags where key = $1`,
      [key],
    );
    const r = rows[0];
    if (!r) return false;
    if (!flag(r.enabled)) return false;
    if (userId) {
      try {
        const list = JSON.parse(text(r.allowlist_json) || "[]");
        if (Array.isArray(list) && list.includes(userId)) return true;
      } catch {
        /* */
      }
    }
    const pct = Math.max(0, Math.min(100, num(r.rollout_percent)));
    if (pct >= 100) return true;
    if (pct <= 0) return false;
    // Stable rollout by user id or anonymous bucket
    const seed = userId || "anon";
    const h = createHash("sha256").update(`${key}:${seed}`).digest();
    const bucket = h[0]! % 100;
    return bucket < pct;
  } catch {
    return true; // fail open for core features if table missing
  }
}

export const listFeatureFlagsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(`select key, description, enabled, rollout_percent, allowlist_json, updated_at from feature_flags order by key`);
  });

export const setFeatureFlagFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { key: string; enabled?: boolean; rolloutPercent?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireAdmin(context);
    const key = clean(text(data.key), 80);
    if (!key) throw new Error("key required");
    const enabled = data.enabled === undefined ? true : !!data.enabled;
    const pct = data.rolloutPercent === undefined ? 100 : Math.max(0, Math.min(100, num(data.rolloutPercent)));
    await q(
      `insert into feature_flags (key, enabled, rollout_percent, updated_by, updated_at)
       values ($1, $2, $3, $4, now())
       on conflict (key) do update set enabled = $2, rollout_percent = $3, updated_by = $4, updated_at = now()`,
      [key, enabled, pct, userId],
    );
    return { ok: true };
  });

// ── Public API keys ─────────────────────────────────────────────────────

export const createApiKeyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { name?: string; scopes?: string[]; quotaPerMinute?: number; quotaPerDay?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const raw = `ll_${randomBytes(24).toString("base64url")}`;
    const prefix = raw.slice(0, 11);
    const scopes = JSON.stringify(data.scopes || ["services:read", "categories:read"]);
    const id = randomBytes(16).toString("hex");
    await q(
      `insert into api_keys (id, user_id, name, key_prefix, key_hash, scopes, quota_per_minute, quota_per_day)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        id,
        userId,
        clean(text(data.name) || "Default", 80),
        prefix,
        hashKey(raw),
        scopes,
        Math.max(10, Math.min(1000, num(data.quotaPerMinute) || 60)),
        Math.max(100, Math.min(1_000_000, num(data.quotaPerDay) || 10000)),
      ],
    );
    // Return the raw key once — never stored in plaintext
    return { id, prefix, key: raw, scopes: JSON.parse(scopes) };
  });

export const listApiKeysFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    const rows = await q(
      `select id, name, key_prefix, scopes, quota_per_minute, quota_per_day, enabled, last_used_at, request_count, created_at, revoked_at
       from api_keys where user_id = $1 order by created_at desc`,
      [userId],
    );
    return rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      prefix: text(r.key_prefix),
      scopes: text(r.scopes),
      quotaPerMinute: num(r.quota_per_minute),
      quotaPerDay: num(r.quota_per_day),
      enabled: flag(r.enabled),
      lastUsedAt: r.last_used_at ? text(r.last_used_at) : null,
      requestCount: num(r.request_count),
      createdAt: text(r.created_at),
      revoked: !!r.revoked_at,
    }));
  });

export const revokeApiKeyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    await q(
      `update api_keys set enabled = false, revoked_at = now() where id = $1 and user_id = $2`,
      [text(data.id), userId],
    );
    return { ok: true };
  });

/** Validate API key from Authorization: Bearer ll_… header. Returns key row or null. */
export async function authenticateApiKey(authHeader: string | null): Promise<{
  id: string;
  userId: string;
  scopes: string[];
  quotaPerMinute: number;
} | null> {
  if (!authHeader) return null;
  const m = /^Bearer\s+(ll_[A-Za-z0-9_-]+)$/i.exec(authHeader.trim());
  if (!m) return null;
  const raw = m[1]!;
  const rows = await q<{
    id: string;
    user_id: string;
    scopes: string;
    quota_per_minute: number;
    enabled: boolean;
    revoked_at: string | null;
  }>(
    `select id, user_id, scopes, quota_per_minute, enabled, revoked_at from api_keys where key_hash = $1 limit 1`,
    [hashKey(raw)],
  );
  const r = rows[0];
  if (!r || !flag(r.enabled) || r.revoked_at) return null;
  let scopes: string[] = [];
  try {
    scopes = JSON.parse(text(r.scopes) || "[]");
  } catch {
    scopes = [];
  }
  // Touch usage
  try {
    await q(`update api_keys set last_used_at = now(), request_count = request_count + 1 where id = $1`, [r.id]);
  } catch {
    /* */
  }
  return {
    id: text(r.id),
    userId: text(r.user_id),
    scopes: Array.isArray(scopes) ? scopes.map(String) : [],
    quotaPerMinute: num(r.quota_per_minute) || 60,
  };
}

// ── Collections / wishlists ─────────────────────────────────────────────

export const listCollectionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    return q(
      `select id, title, slug, description, visibility, item_count, share_token, created_at, updated_at
       from user_collections where user_id = $1 order by updated_at desc`,
      [userId],
    );
  });

export const createCollectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { title: string; description?: string; visibility?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const title = clean(text(data.title), 120);
    if (title.length < 2) throw new Error("Title required");
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "list";
    const visibility = ["private", "unlisted", "public"].includes(text(data.visibility))
      ? text(data.visibility)
      : "private";
    const id = randomBytes(16).toString("hex");
    const shareToken = visibility !== "private" ? randomBytes(12).toString("base64url") : "";
    await q(
      `insert into user_collections (id, user_id, title, slug, description, visibility, share_token)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [id, userId, title, `${slug}-${id.slice(0, 6)}`, clean(text(data.description), 500), visibility, shareToken],
    );
    return { id, shareToken };
  });

export const addToCollectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { collectionId: string; serviceId: string; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const owned = await q(
      `select id from user_collections where id = $1 and user_id = $2`,
      [text(data.collectionId), userId],
    );
    if (!owned.length) throw new Error("Collection not found");
    await q(
      `insert into user_collection_items (collection_id, service_id, note)
       values ($1, $2, $3)
       on conflict (collection_id, service_id) do update set note = excluded.note`,
      [text(data.collectionId), text(data.serviceId), clean(text(data.note), 300)],
    );
    await q(
      `update user_collections set item_count = (select count(*)::int from user_collection_items where collection_id = $1), updated_at = now() where id = $1`,
      [text(data.collectionId)],
    );
    return { ok: true };
  });

export const getPublicCollectionFn = createServerFn({ method: "GET" })
  .validator((d: { id?: string; token?: string }) => d)
  .handler(async ({ data }) => {
    const id = clean(text(data.id), 64);
    const token = clean(text(data.token), 64);
    if (!id && !token) throw new Error("id or token required");
    const rows = await q(
      `select * from user_collections
       where ($1 <> '' and id = $1 and visibility in ('public','unlisted'))
          or ($2 <> '' and share_token = $2 and visibility in ('public','unlisted'))
       limit 1`,
      [id, token],
    );
    const col = rows[0];
    if (!col) throw new Error("Collection not found");
    const items = await q(
      `select i.note, i.sort_order, s.id, s.title, s.slug, s.summary, s.price_cents, s.currency, s.cover_url,
              s.location, s.availability, sp.slug as space_slug, sp.display_name as space_name
       from user_collection_items i
       join provider_services s on s.id = i.service_id and s.status = 'live'
       join provider_spaces sp on sp.id = s.space_id and sp.status = 'active'
       where i.collection_id = $1
       order by i.sort_order, i.created_at`,
      [text(col.id)],
    );
    return {
      id: text(col.id),
      title: text(col.title),
      description: text(col.description),
      visibility: text(col.visibility),
      itemCount: num(col.item_count),
      items,
    };
  });

// ── Service comparison ──────────────────────────────────────────────────

export const compareServicesFn = createServerFn({ method: "GET" })
  .validator((d: { ids: string }) => d)
  .handler(async ({ data }) => {
    const ids = text(data.ids)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    if (ids.length < 2) throw new Error("Provide 2–6 service ids");
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(",");
    const rows = await q(
      `select s.*, sp.display_name as space_name, sp.slug as space_slug, sp.city as space_city,
              c.name as category_name, coalesce(s.quality_score, 0) as quality_score
       from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       left join space_categories c on c.id = s.category_id
       where s.id in (${placeholders}) and s.status = 'live' and sp.status = 'active'`,
      ids,
    );
    return {
      services: rows.map((r) => ({
        id: text(r.id),
        title: text(r.title),
        slug: text(r.slug),
        summary: text(r.summary),
        priceCents: num(r.price_cents),
        priceLabel: text(r.price_label),
        currency: text(r.currency) || "KES",
        location: text(r.location) || text(r.space_city),
        availability: text(r.availability),
        tags: text(r.tags),
        coverUrl: text(r.cover_url),
        views: num(r.views),
        enquiries: num(r.enquiries),
        qualityScore: num(r.quality_score),
        spaceName: text(r.space_name),
        spaceSlug: text(r.space_slug),
        categoryName: text(r.category_name),
        featured: flag(r.featured),
      })),
    };
  });

// ── Alerts ──────────────────────────────────────────────────────────────

export const createServiceAlertFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      serviceId?: string;
      query?: string;
      category?: string;
      city?: string;
      maxPriceCents?: number;
      requireAvailable?: boolean;
      channel?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const id = randomBytes(16).toString("hex");
    await q(
      `insert into service_alerts (id, user_id, service_id, query, category, city, max_price_cents, require_available, channel)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id,
        userId,
        clean(text(data.serviceId), 64),
        clean(text(data.query), 200),
        clean(text(data.category), 80),
        clean(text(data.city), 80),
        data.maxPriceCents != null ? num(data.maxPriceCents) : null,
        data.requireAvailable !== false,
        ["inapp", "email", "both"].includes(text(data.channel)) ? text(data.channel) : "inapp",
      ],
    );
    return { id };
  });

export const listServiceAlertsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    return q(
      `select * from service_alerts where user_id = $1 and active = true order by created_at desc limit 100`,
      [userId],
    );
  });

// ── Affiliate partners ──────────────────────────────────────────────────

export const applyAffiliatePartnerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { name: string; email?: string; website?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const name = clean(text(data.name), 120);
    if (name.length < 2) throw new Error("Name required");
    const id = randomBytes(16).toString("hex");
    await q(
      `insert into affiliate_partners (id, user_id, name, email, website, status)
       values ($1, $2, $3, $4, $5, 'pending')`,
      [id, userId, name, clean(text(data.email), 120), clean(text(data.website), 200)],
    );
    return { id, status: "pending" };
  });

export const createPartnerLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { partnerId: string; targetPath?: string; label?: string; campaign?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const partners = await q(
      `select id from affiliate_partners where id = $1 and user_id = $2 and status = 'active'`,
      [text(data.partnerId), userId],
    );
    if (!partners.length) throw new Error("Active partner account required");
    const code = randomBytes(5).toString("base64url").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toLowerCase();
    const id = randomBytes(16).toString("hex");
    const target = clean(text(data.targetPath) || "/", 200) || "/";
    await q(
      `insert into affiliate_partner_links (id, partner_id, code, label, target_path, campaign)
       values ($1, $2, $3, $4, $5, $6)`,
      [id, text(data.partnerId), code, clean(text(data.label), 80), target, clean(text(data.campaign), 80)],
    );
    return { id, code, path: `/go/p/${code}` };
  });

export const trackPartnerClickFn = createServerFn({ method: "POST" })
  .validator((d: { code: string; referrer?: string }) => d)
  .handler(async ({ data }) => {
    const code = clean(text(data.code), 32);
    const links = await q<{ id: string; partner_id: string; target_path: string; enabled: boolean }>(
      `select id, partner_id, target_path, enabled from affiliate_partner_links where code = $1 limit 1`,
      [code],
    );
    const link = links[0];
    if (!link || !flag(link.enabled)) return { ok: false, path: "/" };
    await q(`update affiliate_partner_links set clicks = clicks + 1 where id = $1`, [link.id]);
    await q(`update affiliate_partners set total_clicks = total_clicks + 1 where id = $1`, [link.partner_id]);
    return { ok: true, path: text(link.target_path) || "/" };
  });

// ── Quality scoring ─────────────────────────────────────────────────────

export function scoreServiceListing(input: {
  title: string;
  summary: string;
  bodyMd: string;
  coverUrl: string;
  priceCents: number;
  location: string;
  tags: string;
  availability: string;
}): { score: number; flags: string[] } {
  const flags: string[] = [];
  let score = 0;
  if (input.title.length >= 12) score += 15;
  else flags.push("short_title");
  if (input.summary.length >= 40) score += 15;
  else flags.push("thin_summary");
  if (input.bodyMd.length >= 200) score += 20;
  else if (input.bodyMd.length >= 80) score += 10;
  else flags.push("thin_body");
  if (input.coverUrl) score += 15;
  else flags.push("no_cover");
  if (input.priceCents > 0) score += 10;
  else flags.push("no_price");
  if (input.location.length >= 2) score += 10;
  else flags.push("no_location");
  if (input.tags.split(/[,;]/).filter(Boolean).length >= 2) score += 10;
  else flags.push("few_tags");
  if (input.availability && input.availability !== "unknown") score += 5;
  return { score: Math.min(100, score), flags };
}

export const recomputeServiceQualityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { serviceId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const roleRows = await q<{ role: string }>(`select coalesce(role,'') as role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
    const role = text(roleRows[0]?.role);
    const rows = await q(
      `select * from provider_services where id = $1 limit 1`,
      [text(data.serviceId)],
    );
    const s = rows[0];
    if (!s) throw new Error("Not found");
    if (text(s.user_id) !== userId && role !== "admin" && role !== "super_admin") {
      throw new Error("Forbidden");
    }
    const { score, flags } = scoreServiceListing({
      title: text(s.title),
      summary: text(s.summary),
      bodyMd: text(s.body_md),
      coverUrl: text(s.cover_url),
      priceCents: num(s.price_cents),
      location: text(s.location),
      tags: text(s.tags),
      availability: text(s.availability),
    });
    await q(
      `update provider_services set quality_score = $1, quality_flags = $2, updated_at = now() where id = $3`,
      [score, JSON.stringify(flags), text(data.serviceId)],
    );
    return { score, flags };
  });

// ── Search gap intel (admin) ────────────────────────────────────────────

export const listSearchGapsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from search_gaps where status = 'open' order by hit_count desc, last_seen_at desc limit 200`,
    );
  });

// ── Event outbox ────────────────────────────────────────────────────────

export async function enqueueEvent(eventType: string, payload: Record<string, any>) {
  try {
    await q(
      `insert into event_outbox (event_type, payload_json) values ($1, $2)`,
      [eventType, JSON.stringify(payload)],
    );
  } catch {
    /* table may not exist yet */
  }
}

export const processOutboxBatchFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const rows = await q(
      `select id, event_type, payload_json from event_outbox
       where status in ('pending','failed') and available_at <= now()
       order by created_at limit 50`,
    );
    let done = 0;
    for (const row of rows) {
      try {
        await q(`update event_outbox set status = 'processing', attempts = attempts + 1 where id = $1`, [
          text(row.id),
        ]);
        // Handlers can be expanded (reindex, notify, aggregate views…)
        const type = text(row.event_type);
        if (type === "service.view" || type === "service.reindex" || type === "notify") {
          // no-op placeholder — real workers would process here
        }
        await q(`update event_outbox set status = 'done', processed_at = now() where id = $1`, [text(row.id)]);
        done++;
      } catch (e) {
        await q(
          `update event_outbox set status = 'failed', error = $2, available_at = now() + interval '5 minutes' where id = $1`,
          [text(row.id), text((e as Error)?.message).slice(0, 500)],
        );
      }
    }
    return { processed: done, examined: rows.length };
  });

// ── Secure messaging (enquiry threads) ──────────────────────────────────

export const startServiceThreadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { serviceId: string; subject?: string; body: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const body = clean(text(data.body), 4000);
    if (body.length < 10) throw new Error("Write a longer message");
    const services = await q(
      `select s.id, s.space_id, s.user_id, s.title from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       where s.id = $1 and s.status = 'live' and sp.status = 'active'`,
      [text(data.serviceId)],
    );
    const svc = services[0];
    if (!svc) throw new Error("Service not found");
    if (text(svc.user_id) === userId) throw new Error("Cannot message your own listing");
    const threadId = randomBytes(16).toString("hex");
    const msgId = randomBytes(16).toString("hex");
    await q(
      `insert into service_threads (id, service_id, space_id, customer_id, provider_user_id, subject)
       values ($1, $2, $3, $4, $5, $6)`,
      [
        threadId,
        text(svc.id),
        text(svc.space_id),
        userId,
        text(svc.user_id),
        clean(text(data.subject) || text(svc.title), 200),
      ],
    );
    await q(
      `insert into service_messages (id, thread_id, sender_id, body) values ($1, $2, $3, $4)`,
      [msgId, threadId, userId, body],
    );
    await q(`update provider_services set enquiries = enquiries + 1 where id = $1`, [text(svc.id)]);
    await enqueueEvent("enquiry.created", { threadId, serviceId: text(svc.id), customerId: userId });
    return { threadId };
  });

export const listMyThreadsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    return q(
      `select t.*, s.title as service_title, s.slug as service_slug, sp.slug as space_slug, sp.display_name as space_name
       from service_threads t
       join provider_services s on s.id = t.service_id
       join provider_spaces sp on sp.id = t.space_id
       where t.customer_id = $1 or t.provider_user_id = $1
       order by t.last_message_at desc limit 100`,
      [userId],
    );
  });

export const replyServiceThreadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { threadId: string; body: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const body = clean(text(data.body), 4000);
    if (body.length < 1) throw new Error("Empty message");
    const threads = await q(
      `select * from service_threads where id = $1 and (customer_id = $2 or provider_user_id = $2)`,
      [text(data.threadId), userId],
    );
    if (!threads.length) throw new Error("Thread not found");
    const msgId = randomBytes(16).toString("hex");
    await q(
      `insert into service_messages (id, thread_id, sender_id, body) values ($1, $2, $3, $4)`,
      [msgId, text(data.threadId), userId, body],
    );
    await q(`update service_threads set last_message_at = now() where id = $1`, [text(data.threadId)]);
    return { id: msgId };
  });

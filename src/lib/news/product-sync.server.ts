/**
 * Product-to-Article Linking & Automatic Product Sync
 * Sources: Shopify · WooCommerce · XML feed · Manual/CSV
 */
import { randomBytes } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { collectPayment, recordPlatformSale } from "./marketplace-pay.server";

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

const STAFF = new Set(["admin", "super_admin", "editor"]);
async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

function buildSearchText(p: {
  name: string;
  description?: string;
  brand?: string;
  category?: string;
  tags?: string;
}) {
  return [p.name, p.brand, p.category, p.tags, (p.description || "").slice(0, 500)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/** Block private/internal URLs for SSRF protection on feed fetch */
function assertSafePublicUrl(urlRaw: string) {
  let u: URL;
  try {
    u = new URL(urlRaw);
  } catch {
    throw new Error("Invalid URL");
  }
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Only http(s) URLs allowed");
  const host = u.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    throw new Error("Private or local network URLs are not allowed");
  }
  return u.toString();
}

function mapProduct(r: Record<string, any>) {
  return {
    id: text(r.id),
    sourceId: text(r.source_id),
    externalId: text(r.external_id),
    name: text(r.name),
    description: text(r.description),
    brand: text(r.brand),
    category: text(r.category),
    tags: text(r.tags),
    priceCents: num(r.price_cents),
    compareAtCents: num(r.compare_at_cents),
    currency: text(r.currency) || "KES",
    imageUrl: text(r.image_url),
    productUrl: text(r.product_url),
    availability: text(r.availability) || "in_stock",
    sku: text(r.sku),
    active: flag(r.active),
    lastSyncedAt: text(r.last_synced_at),
    sourceName: text(r.source_name),
    sourceType: text(r.source_type),
  };
}

// ── Settings ─────────────────────────────────────────────────────

export async function getProductSyncSettings() {
  try {
    const rows = await q(
      `select product_sync_enabled, product_auto_recommend, product_max_cards_per_article,
              product_min_relevance_score, product_sync_billing_enabled,
              product_sync_free_products, product_sync_free_sources,
              product_placement_fee_cents, product_auto_match_requires_plan
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    return {
      enabled: r.product_sync_enabled == null ? true : flag(r.product_sync_enabled),
      autoRecommend: flag(r.product_auto_recommend),
      maxCards: num(r.product_max_cards_per_article) || 3,
      minScore: num(r.product_min_relevance_score) || 0.35,
      billingEnabled: r.product_sync_billing_enabled == null ? true : flag(r.product_sync_billing_enabled),
      freeProducts: num(r.product_sync_free_products) ?? 10,
      freeSources: num(r.product_sync_free_sources) ?? 1,
      placementFeeCents: num(r.product_placement_fee_cents) || 50000,
      autoMatchRequiresPlan: r.product_auto_match_requires_plan == null ? true : flag(r.product_auto_match_requires_plan),
    };
  } catch {
    return {
      enabled: true,
      autoRecommend: false,
      maxCards: 3,
      minScore: 0.35,
      billingEnabled: true,
      freeProducts: 10,
      freeSources: 1,
      placementFeeCents: 50000,
      autoMatchRequiresPlan: true,
    };
  }
}

async function getUserProductPlan(userId: string) {
  const settings = await getProductSyncSettings();
  const sub = await q(
    `select s.*, p.name as plan_name, p.max_sources, p.max_products, p.allow_shopify, p.allow_woocommerce,
            p.allow_xml, p.allow_auto_match, p.allow_analytics, p.max_placements_per_month
     from product_sync_subscriptions s
     join product_sync_plans p on p.id = s.plan_id
     where s.user_id = $1 and s.status = 'active' and s.ends_at > now()
     order by s.ends_at desc limit 1`,
    [userId],
  ).catch(() => []);
  if (sub[0]) {
    return {
      active: true,
      planId: text(sub[0].plan_id),
      planName: text(sub[0].plan_name),
      endsAt: text(sub[0].ends_at),
      maxSources: num(sub[0].max_sources),
      maxProducts: num(sub[0].max_products), // 0 = unlimited
      allowShopify: flag(sub[0].allow_shopify),
      allowWoo: flag(sub[0].allow_woocommerce),
      allowXml: flag(sub[0].allow_xml),
      allowAutoMatch: flag(sub[0].allow_auto_match),
      allowAnalytics: flag(sub[0].allow_analytics),
      maxPlacements: num(sub[0].max_placements_per_month),
      placementsUsed: num(sub[0].placements_used),
      subscriptionId: text(sub[0].id),
    };
  }
  // free tier when billing on
  return {
    active: !settings.billingEnabled,
    planId: "",
    planName: settings.billingEnabled ? "Free" : "Unlimited",
    endsAt: "",
    maxSources: settings.billingEnabled ? settings.freeSources : 999,
    maxProducts: settings.billingEnabled ? settings.freeProducts : 0,
    allowShopify: !settings.billingEnabled,
    allowWoo: !settings.billingEnabled,
    allowXml: !settings.billingEnabled,
    allowAutoMatch: !settings.billingEnabled || !settings.autoMatchRequiresPlan,
    allowAnalytics: true,
    maxPlacements: settings.billingEnabled ? 2 : 0,
    placementsUsed: 0,
    subscriptionId: "",
  };
}

// ── Sources ──────────────────────────────────────────────────────

export const listProductSourcesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const role = await q(`select role from profiles where user_id = $1 or id = $1`, [userId]);
    const isStaff = STAFF.has(text(role[0]?.role));
    const rows = isStaff
      ? await q(`select * from product_sources order by created_at desc limit 50`)
      : await q(
          `select * from product_sources where owner_id = $1 order by created_at desc limit 50`,
          [userId],
        );
    return {
      sources: rows.map((r) => ({
        id: text(r.id),
        name: text(r.name),
        sourceType: text(r.source_type),
        storeUrl: text(r.store_url),
        feedUrl: text(r.feed_url),
        status: text(r.status),
        lastSyncAt: text(r.last_sync_at),
        lastSyncStatus: text(r.last_sync_status),
        lastError: text(r.last_error),
        productCount: num(r.product_count),
        autoSync: flag(r.auto_sync),
        syncIntervalMinutes: num(r.sync_interval_minutes),
        // never return credentials_json
      })),
    };
  });

export const connectProductSourceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      name: string;
      sourceType: "shopify" | "woocommerce" | "xml" | "manual" | "csv";
      storeUrl?: string;
      feedUrl?: string;
      /** API key / access token — stored server-side only */
      apiKey?: string;
      apiSecret?: string;
      consumerKey?: string;
      consumerSecret?: string;
      fieldMapJson?: string;
      autoSync?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const settings = await getProductSyncSettings();
    if (!settings.enabled) throw new Error("Product sync is disabled by LedgerlinePress.");
    const plan = await getUserProductPlan(userId);
    const sourceType = text(data.sourceType);
    if (!["shopify", "woocommerce", "xml", "manual", "csv"].includes(sourceType)) {
      throw new Error("Invalid source type");
    }
    if (sourceType === "shopify" && !plan.allowShopify) {
      throw new Error("Upgrade to Business plan for Shopify connections.");
    }
    if (sourceType === "woocommerce" && !plan.allowWoo) {
      throw new Error("Upgrade to Business plan for WooCommerce connections.");
    }
    if (sourceType === "xml" && !plan.allowXml && settings.billingEnabled) {
      throw new Error("Upgrade to Growth or Business for XML feeds.");
    }
    const existingCount = await q(
      `select count(*)::int as c from product_sources where owner_id = $1 and status <> 'disconnected'`,
      [userId],
    );
    if (plan.maxSources > 0 && num(existingCount[0]?.c) >= plan.maxSources) {
      throw new Error(`Source limit reached (${plan.maxSources}). Upgrade your product-sync plan.`);
    }
    let storeUrl = text(data.storeUrl);
    let feedUrl = text(data.feedUrl);
    if (sourceType === "xml" && feedUrl) {
      feedUrl = assertSafePublicUrl(feedUrl);
    }
    if ((sourceType === "shopify" || sourceType === "woocommerce") && storeUrl) {
      storeUrl = assertSafePublicUrl(storeUrl);
    }
    const credentials: Record<string, string> = {};
    if (data.apiKey) credentials.apiKey = text(data.apiKey).slice(0, 500);
    if (data.apiSecret) credentials.apiSecret = text(data.apiSecret).slice(0, 500);
    if (data.consumerKey) credentials.consumerKey = text(data.consumerKey).slice(0, 500);
    if (data.consumerSecret) credentials.consumerSecret = text(data.consumerSecret).slice(0, 500);

    const sid = id();
    await q(
      `insert into product_sources
         (id, owner_id, name, source_type, store_url, credentials_json, feed_url, field_map_json, auto_sync)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        sid,
        userId,
        text(data.name).slice(0, 120) || `${sourceType} source`,
        sourceType,
        storeUrl.slice(0, 500),
        JSON.stringify(credentials),
        feedUrl.slice(0, 2000),
        text(data.fieldMapJson) || "{}",
        data.autoSync !== false,
      ],
    );
    return { id: sid, message: "Source connected. Run a sync to import products." };
  });

export const disconnectProductSourceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const rows = await q(`select owner_id from product_sources where id = $1`, [
      text(data.sourceId),
    ]);
    if (!rows[0]) throw new Error("Source not found");
    if (text(rows[0].owner_id) !== userId) await requireStaff(userId);
    await q(
      `update product_sources set status = 'disconnected', credentials_json = '{}', updated_at = now()
       where id = $1`,
      [text(data.sourceId)],
    );
    return { ok: true };
  });

// ── Upsert helper ────────────────────────────────────────────────

async function upsertProduct(
  sourceId: string,
  p: {
    externalId: string;
    name: string;
    description?: string;
    brand?: string;
    category?: string;
    tags?: string;
    priceCents?: number;
    compareAtCents?: number;
    currency?: string;
    imageUrl?: string;
    productUrl?: string;
    availability?: string;
    sku?: string;
  },
): Promise<"inserted" | "updated"> {
  const externalId = text(p.externalId) || id();
  const name = text(p.name).trim().slice(0, 300);
  if (!name) throw new Error("Product name required");
  const search = buildSearchText({
    name,
    description: p.description,
    brand: p.brand,
    category: p.category,
    tags: p.tags,
  });
  const existing = await q(
    `select id from products where source_id = $1 and external_id = $2`,
    [sourceId, externalId],
  );
  if (existing[0]) {
    await q(
      `update products set
         name = $3, description = $4, brand = $5, category = $6, tags = $7,
         price_cents = $8, compare_at_cents = $9, currency = $10, image_url = $11,
         product_url = $12, availability = $13, sku = $14, search_text = $15,
         active = true, last_synced_at = now(), updated_at = now()
       where id = $1`,
      [
        text(existing[0].id),
        sourceId,
        name,
        text(p.description).slice(0, 5000),
        text(p.brand).slice(0, 120),
        text(p.category).slice(0, 120),
        text(p.tags).slice(0, 500),
        Math.max(0, num(p.priceCents)),
        Math.max(0, num(p.compareAtCents)),
        text(p.currency) || "KES",
        text(p.imageUrl).slice(0, 2000),
        text(p.productUrl).slice(0, 2000),
        text(p.availability) || "in_stock",
        text(p.sku).slice(0, 80),
        search,
      ],
    );
    return "updated";
  }
  await q(
    `insert into products (
       id, source_id, external_id, name, description, brand, category, tags,
       price_cents, compare_at_cents, currency, image_url, product_url,
       availability, sku, search_text, active, last_synced_at
     ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,true,now())`,
    [
      id(),
      sourceId,
      externalId,
      name,
      text(p.description).slice(0, 5000),
      text(p.brand).slice(0, 120),
      text(p.category).slice(0, 120),
      text(p.tags).slice(0, 500),
      Math.max(0, num(p.priceCents)),
      Math.max(0, num(p.compareAtCents)),
      text(p.currency) || "KES",
      text(p.imageUrl).slice(0, 2000),
      text(p.productUrl).slice(0, 2000),
      text(p.availability) || "in_stock",
      text(p.sku).slice(0, 80),
      search,
    ],
  );
  return "inserted";
}

// ── Manual / CSV ─────────────────────────────────────────────────

export const createManualProductFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      sourceId?: string;
      name: string;
      description?: string;
      brand?: string;
      category?: string;
      tags?: string;
      priceCents: number;
      compareAtCents?: number;
      currency?: string;
      imageUrl?: string;
      productUrl: string;
      availability?: string;
      sku?: string;
      externalId?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    let sourceId = text(data.sourceId);
    if (!sourceId) {
      // auto-create manual source for user
      const existing = await q(
        `select id from product_sources where owner_id = $1 and source_type = 'manual' limit 1`,
        [userId],
      );
      if (existing[0]) sourceId = text(existing[0].id);
      else {
        sourceId = id();
        await q(
          `insert into product_sources (id, owner_id, name, source_type, status)
           values ($1,$2,'Manual catalogue','manual','active')`,
          [sourceId, userId],
        );
      }
    }
    {
      const plan = await getUserProductPlan(userId);
      if (plan.maxProducts > 0) {
        const cnt = await q(
          `select count(*)::int as c from products p
           join product_sources s on s.id = p.source_id
           where s.owner_id = $1 and p.active = true`,
          [userId],
        );
        if (num(cnt[0]?.c) >= plan.maxProducts) {
          throw new Error(`Product limit reached (${plan.maxProducts}). Upgrade your plan.`);
        }
      }
    }
    const result = await upsertProduct(sourceId, {
      externalId: text(data.externalId) || `manual-${id()}`,
      name: data.name,
      description: data.description,
      brand: data.brand,
      category: data.category,
      tags: data.tags,
      priceCents: data.priceCents,
      compareAtCents: data.compareAtCents,
      currency: data.currency,
      imageUrl: data.imageUrl,
      productUrl: data.productUrl,
      availability: data.availability,
      sku: data.sku,
    });
    await q(
      `update product_sources set product_count = (select count(*) from products where source_id = $1 and active),
         updated_at = now() where id = $1`,
      [sourceId],
    );
    return { ok: true, result };
  });

export const importCsvProductsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      sourceId?: string;
      /** CSV text: external_id,name,description,brand,category,tags,price,currency,image_url,product_url,availability,sku */
      csv: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    let sourceId = text(data.sourceId);
    if (!sourceId) {
      sourceId = id();
      await q(
        `insert into product_sources (id, owner_id, name, source_type, status)
         values ($1,$2,'CSV import','csv','active')`,
        [sourceId, userId],
      );
    }
    const runId = id();
    await q(
      `insert into product_sync_runs (id, source_id, status, trigger_type)
       values ($1,$2,'running','manual')`,
      [runId, sourceId],
    );
    const lines = text(data.csv)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) throw new Error("CSV needs a header row and at least one product");
    const header = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
    let imported = 0;
    let updated = 0;
    const errors: string[] = [];
    for (let i = 1; i < lines.length && i < 2001; i++) {
      try {
        const cols = parseCsvLine(lines[i]);
        const row: Record<string, string> = {};
        header.forEach((h, idx) => {
          row[h] = cols[idx] || "";
        });
        const name = row.name || row.title || "";
        if (!name) {
          errors.push(`Row ${i + 1}: missing name`);
          continue;
        }
        const priceRaw = row.price || row.price_cents || "0";
        const priceCents = priceRaw.includes(".")
          ? Math.round(parseFloat(priceRaw) * 100)
          : Math.round(num(priceRaw));
        const r = await upsertProduct(sourceId, {
          externalId: row.external_id || row.id || row.sku || `csv-${i}`,
          name,
          description: row.description || "",
          brand: row.brand || "",
          category: row.category || "",
          tags: row.tags || "",
          priceCents,
          compareAtCents: row.compare_at
            ? Math.round(parseFloat(row.compare_at) * 100)
            : 0,
          currency: row.currency || "KES",
          imageUrl: row.image_url || row.image || "",
          productUrl: row.product_url || row.url || "",
          availability: row.availability || "in_stock",
          sku: row.sku || "",
        });
        if (r === "inserted") imported++;
        else updated++;
      } catch (e) {
        errors.push(`Row ${i + 1}: ${e instanceof Error ? e.message : "error"}`);
      }
    }
    await q(
      `update product_sync_runs set finished_at = now(), status = $2,
         imported_count = $3, updated_count = $4, error_count = $5, error_log = $6
       where id = $1`,
      [
        runId,
        errors.length && !imported && !updated ? "failed" : errors.length ? "partial" : "success",
        imported,
        updated,
        errors.length,
        errors.slice(0, 50).join("\n"),
      ],
    );
    await q(
      `update product_sources set
         product_count = (select count(*) from products where source_id = $1 and active),
         last_sync_at = now(), last_sync_status = $2, last_error = $3, updated_at = now()
       where id = $1`,
      [sourceId, errors.length ? "partial" : "success", errors[0] || ""],
    );
    return {
      sourceId,
      runId,
      imported,
      updated,
      errors: errors.slice(0, 20),
      message: `Imported ${imported}, updated ${updated}${errors.length ? `, ${errors.length} errors` : ""}`,
    };
  });

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else inQ = !inQ;
    } else if (c === "," && !inQ) {
      out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  out.push(cur.trim());
  return out;
}

// ── XML feed sync ────────────────────────────────────────────────

export const syncXmlFeedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const sources = await q(`select * from product_sources where id = $1`, [text(data.sourceId)]);
    if (!sources[0]) throw new Error("Source not found");
    if (text(sources[0].owner_id) !== userId) await requireStaff(userId);
    if (text(sources[0].source_type) !== "xml") throw new Error("Not an XML source");
    const feedUrl = assertSafePublicUrl(text(sources[0].feed_url));
    const runId = id();
    await q(
      `insert into product_sync_runs (id, source_id, status, trigger_type)
       values ($1,$2,'running','manual')`,
      [runId, text(data.sourceId)],
    );
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(feedUrl, {
        signal: controller.signal,
        headers: { "User-Agent": "LedgerlineProductSync/1.0" },
        redirect: "follow",
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`Feed HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      if (buf.byteLength > 5_000_000) throw new Error("Feed too large (max 5MB)");
      const xml = new TextDecoder().decode(buf);
      // Disable entity expansion by stripping DOCTYPE
      const safe = xml.replace(/<!DOCTYPE[\s\S]*?>/gi, "").replace(/<!ENTITY[\s\S]*?>/gi, "");
      const items = parseSimpleProductXml(safe);
      let imported = 0;
      let updated = 0;
      const errors: string[] = [];
      for (const item of items.slice(0, 2000)) {
        try {
          const r = await upsertProduct(text(data.sourceId), item);
          if (r === "inserted") imported++;
          else updated++;
        } catch (e) {
          errors.push(e instanceof Error ? e.message : "error");
        }
      }
      await q(
        `update product_sync_runs set finished_at = now(), status = $2,
           imported_count = $3, updated_count = $4, error_count = $5, error_log = $6
         where id = $1`,
        [
          runId,
          errors.length ? "partial" : "success",
          imported,
          updated,
          errors.length,
          errors.slice(0, 30).join("\n"),
        ],
      );
      await q(
        `update product_sources set product_count = (select count(*) from products where source_id = $1 and active),
           last_sync_at = now(), last_sync_status = $2, last_error = $3, updated_at = now()
         where id = $1`,
        [text(data.sourceId), errors.length ? "partial" : "success", errors[0] || ""],
      );
      return { runId, imported, updated, errors: errors.slice(0, 10) };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Sync failed";
      await q(
        `update product_sync_runs set finished_at = now(), status = 'failed', error_log = $2 where id = $1`,
        [runId, msg],
      );
      await q(
        `update product_sources set last_sync_status = 'failed', last_error = $2, updated_at = now() where id = $1`,
        [text(data.sourceId), msg],
      );
      throw new Error(msg);
    }
  });

function parseSimpleProductXml(xml: string): {
  externalId: string;
  name: string;
  description?: string;
  brand?: string;
  category?: string;
  tags?: string;
  priceCents?: number;
  currency?: string;
  imageUrl?: string;
  productUrl?: string;
  availability?: string;
  sku?: string;
}[] {
  const items: ReturnType<typeof parseSimpleProductXml> = [];
  // Support <item>…</item> (RSS/Google Merchant style) and <product>
  const blocks = xml.match(/<(item|product|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  for (const block of blocks) {
    const tag = (name: string) => {
      const m =
        block.match(new RegExp(`<${name}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${name}>`, "i")) ||
        block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, "i"));
      return m ? m[1].trim() : "";
    };
    const name = tag("g:title") || tag("title") || tag("name");
    if (!name) continue;
    const priceStr = tag("g:price") || tag("price") || "0";
    const priceMatch = priceStr.match(/([\d.]+)/);
    const priceCents = priceMatch ? Math.round(parseFloat(priceMatch[1]) * 100) : 0;
    const curr = (priceStr.match(/[A-Z]{3}/) || [])[0] || tag("g:currency") || "KES";
    items.push({
      externalId: tag("g:id") || tag("id") || tag("guid") || name.slice(0, 40),
      name,
      description: tag("g:description") || tag("description") || tag("summary"),
      brand: tag("g:brand") || tag("brand"),
      category: tag("g:product_type") || tag("category"),
      priceCents,
      currency: curr,
      imageUrl: tag("g:image_link") || tag("image_link") || tag("image"),
      productUrl: tag("g:link") || tag("link") || tag("url"),
      availability: (tag("g:availability") || "in_stock").includes("out")
        ? "out_of_stock"
        : "in_stock",
      sku: tag("g:mpn") || tag("sku"),
    });
  }
  return items;
}

// ── Shopify / WooCommerce (API fetch with stored credentials) ────

export const syncStoreSourceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const sources = await q(`select * from product_sources where id = $1`, [text(data.sourceId)]);
    if (!sources[0]) throw new Error("Source not found");
    if (text(sources[0].owner_id) !== userId) await requireStaff(userId);
    const type = text(sources[0].source_type);
    if (type !== "shopify" && type !== "woocommerce") {
      throw new Error("Use XML or CSV sync for this source type");
    }
    let creds: Record<string, string> = {};
    try {
      creds = JSON.parse(text(sources[0].credentials_json) || "{}");
    } catch {
      creds = {};
    }
    const runId = id();
    await q(
      `insert into product_sync_runs (id, source_id, status, trigger_type)
       values ($1,$2,'running','manual')`,
      [runId, text(data.sourceId)],
    );
    try {
      const products =
        type === "shopify"
          ? await fetchShopifyProducts(text(sources[0].store_url), creds)
          : await fetchWooProducts(text(sources[0].store_url), creds);
      let imported = 0;
      let updated = 0;
      for (const p of products) {
        const r = await upsertProduct(text(data.sourceId), p);
        if (r === "inserted") imported++;
        else updated++;
      }
      await q(
        `update product_sync_runs set finished_at = now(), status = 'success',
           imported_count = $2, updated_count = $3 where id = $1`,
        [runId, imported, updated],
      );
      await q(
        `update product_sources set product_count = (select count(*) from products where source_id = $1 and active),
           last_sync_at = now(), last_sync_status = 'success', last_error = '', updated_at = now()
         where id = $1`,
        [text(data.sourceId)],
      );
      return { runId, imported, updated };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Store sync failed";
      await q(
        `update product_sync_runs set finished_at = now(), status = 'failed', error_log = $2 where id = $1`,
        [runId, msg],
      );
      await q(
        `update product_sources set last_sync_status = 'failed', last_error = $2, updated_at = now() where id = $1`,
        [text(data.sourceId), msg],
      );
      throw new Error(msg);
    }
  });

async function fetchShopifyProducts(storeUrl: string, creds: Record<string, string>) {
  const base = assertSafePublicUrl(storeUrl).replace(/\/$/, "");
  const token = creds.apiKey || creds.accessToken || "";
  if (!token) throw new Error("Shopify Admin API access token required");
  const url = `${base}/admin/api/2024-01/products.json?limit=50`;
  const res = await fetch(url, {
    headers: {
      "X-Shopify-Access-Token": token,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) throw new Error(`Shopify API ${res.status}`);
  const json = (await res.json()) as { products?: any[] };
  const out: Parameters<typeof upsertProduct>[1][] = [];
  for (const p of json.products || []) {
    const v = p.variants?.[0];
    const price = v?.price ? Math.round(parseFloat(v.price) * 100) : 0;
    out.push({
      externalId: String(p.id),
      name: p.title || "Product",
      description: (p.body_html || "").replace(/<[^>]+>/g, " ").slice(0, 5000),
      brand: p.vendor || "",
      category: p.product_type || "",
      tags: typeof p.tags === "string" ? p.tags : "",
      priceCents: price,
      currency: "KES",
      imageUrl: p.images?.[0]?.src || p.image?.src || "",
      productUrl: p.handle ? `${base}/products/${p.handle}` : base,
      availability: v?.available === false ? "out_of_stock" : "in_stock",
      sku: v?.sku || "",
    });
  }
  return out;
}

async function fetchWooProducts(storeUrl: string, creds: Record<string, string>) {
  const base = assertSafePublicUrl(storeUrl).replace(/\/$/, "");
  const key = creds.consumerKey || creds.apiKey || "";
  const secret = creds.consumerSecret || creds.apiSecret || "";
  if (!key || !secret) throw new Error("WooCommerce consumer key and secret required");
  const url = `${base}/wp-json/wc/v3/products?per_page=50&consumer_key=${encodeURIComponent(key)}&consumer_secret=${encodeURIComponent(secret)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`WooCommerce API ${res.status}`);
  const json = (await res.json()) as any[];
  return (json || []).map((p) => ({
    externalId: String(p.id),
    name: p.name || "Product",
    description: (p.short_description || p.description || "")
      .replace(/<[^>]+>/g, " ")
      .slice(0, 5000),
    brand: "",
    category: p.categories?.[0]?.name || "",
    tags: (p.tags || []).map((t: any) => t.name).join(","),
    priceCents: p.price ? Math.round(parseFloat(p.price) * 100) : 0,
    compareAtCents: p.regular_price ? Math.round(parseFloat(p.regular_price) * 100) : 0,
    currency: "KES",
    imageUrl: p.images?.[0]?.src || "",
    productUrl: p.permalink || "",
    availability: p.stock_status === "outofstock" ? "out_of_stock" : "in_stock",
    sku: p.sku || "",
  }));
}

// ── Catalogue list ───────────────────────────────────────────────

export const listProductsFn = createServerFn({ method: "GET" })
  .validator(
    (d: {
      q?: string;
      sourceId?: string;
      category?: string;
      activeOnly?: boolean;
      limit?: number;
      offset?: number;
    } = {}) => d,
  )
  .handler(async ({ data }) => {
    const limit = Math.min(100, Math.max(1, num(data.limit) || 40));
    const offset = Math.max(0, num(data.offset) || 0);
    let sql = `
      select p.*, s.name as source_name, s.source_type
      from products p
      join product_sources s on s.id = p.source_id
      where 1=1`;
    const params: unknown[] = [];
    let i = 1;
    if (data.activeOnly !== false) {
      sql += ` and p.active = true and p.availability <> 'discontinued'`;
    }
    if (text(data.sourceId)) {
      sql += ` and p.source_id = $${i++}`;
      params.push(text(data.sourceId));
    }
    if (text(data.category)) {
      sql += ` and p.category ilike $${i++}`;
      params.push(`%${text(data.category)}%`);
    }
    if (text(data.q)) {
      sql += ` and p.search_text ilike $${i++}`;
      params.push(`%${text(data.q).toLowerCase().slice(0, 100)}%`);
    }
    sql += ` order by p.updated_at desc limit $${i++} offset $${i++}`;
    params.push(limit, offset);
    const rows = await q(sql, params).catch(() => []);
    return { products: rows.map(mapProduct) };
  });

// ── Relevance matching ───────────────────────────────────────────

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export function scoreProductRelevance(
  articleText: string,
  product: { name: string; category: string; tags: string; brand: string; search_text?: string },
): number {
  const aTokens = new Set(tokenize(articleText));
  if (!aTokens.size) return 0;
  const pTokens = tokenize(
    [product.name, product.category, product.tags, product.brand, product.search_text || ""].join(
      " ",
    ),
  );
  let hits = 0;
  for (const t of pTokens) {
    if (aTokens.has(t)) hits++;
  }
  const nameTokens = tokenize(product.name);
  let nameHits = 0;
  for (const t of nameTokens) {
    if (aTokens.has(t)) nameHits++;
  }
  const nameScore = nameTokens.length ? nameHits / nameTokens.length : 0;
  const overlap = pTokens.length ? hits / pTokens.length : 0;
  return Math.min(1, nameScore * 0.6 + overlap * 0.4);
}

export const recommendProductsForArticleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      articleId?: string;
      title?: string;
      body?: string;
      category?: string;
      limit?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    requireUser(context);
    let title = text(data.title);
    let body = text(data.body);
    let category = text(data.category);
    if (data.articleId && (!title || !body)) {
      const art = await q(
        `select title, body, category from articles where id = $1 limit 1`,
        [text(data.articleId)],
      );
      if (art[0]) {
        title = title || text(art[0].title);
        body = body || text(art[0].body);
        category = category || text(art[0].category);
      }
    }
    // Use title + first ~3k chars + headings
    const headings = (body.match(/^#{1,3}\s+.+$/gm) || []).join(" ");
    const articleText = `${title} ${category} ${headings} ${body.slice(0, 3000)}`;
    const settings = await getProductSyncSettings();
    const products = await q(
      `select * from products where active = true and availability = 'in_stock' and product_url <> ''
       order by updated_at desc limit 500`,
    ).catch(() => []);
    const scored = products
      .map((p) => ({
        product: mapProduct(p),
        score: scoreProductRelevance(articleText, {
          name: text(p.name),
          category: text(p.category),
          tags: text(p.tags),
          brand: text(p.brand),
          search_text: text(p.search_text),
        }),
      }))
      .filter((x) => x.score >= settings.minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.min(20, num(data.limit) || settings.maxCards * 3));
    return {
      recommendations: scored.map((s) => ({
        ...s.product,
        relevanceScore: Math.round(s.score * 1000) / 1000,
      })),
    };
  });

// ── Article placements ───────────────────────────────────────────

export const setArticleProductLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      articleId: string;
      productId: string;
      placement?: string;
      placementKey?: string;
      rank?: number;
      mode?: "manual" | "auto";
      status?: "suggested" | "approved" | "rejected" | "hidden";
      relevanceScore?: number;
      label?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const settings = await getProductSyncSettings();
    if (!settings.enabled) throw new Error("Product sync is disabled.");
    const plan = await getUserProductPlan(userId);
    if (text(data.status) !== "rejected" && text(data.status) !== "hidden") {
      if (plan.maxPlacements > 0 && plan.placementsUsed >= plan.maxPlacements) {
        throw new Error(
          `Monthly placement limit reached (${plan.maxPlacements}). Upgrade or buy a placement.`,
        );
      }
    }
    const lid = id();
    await q(
      `insert into article_product_links
         (id, article_id, product_id, placement, placement_key, rank, mode, relevance_score, status, label, created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       on conflict (article_id, product_id, placement, placement_key) do update set
         rank = excluded.rank,
         status = excluded.status,
         relevance_score = excluded.relevance_score,
         label = excluded.label,
         mode = excluded.mode`,
      [
        lid,
        text(data.articleId),
        text(data.productId),
        text(data.placement) || "after_section",
        text(data.placementKey),
        num(data.rank) || 100,
        text(data.mode) || "manual",
        num(data.relevanceScore),
        text(data.status) || "approved",
        text(data.label).slice(0, 120),
        userId,
      ],
    );
    if (plan.subscriptionId && (text(data.status) || "approved") === "approved") {
      await q(
        `update product_sync_subscriptions set placements_used = placements_used + 1 where id = $1`,
        [plan.subscriptionId],
      ).catch(() => null);
    }
    return { ok: true };
  });

export const listArticleProductLinksFn = createServerFn({ method: "GET" })
  .validator((d: { articleId: string; publicOnly?: boolean }) => d)
  .handler(async ({ data }) => {
    const publicOnly = data.publicOnly !== false;
    let sql = `
      select l.*, p.name, p.price_cents, p.currency, p.image_url, p.product_url,
             p.availability, p.brand, p.compare_at_cents, p.description
      from article_product_links l
      join products p on p.id = l.product_id
      where l.article_id = $1 and p.active = true`;
    if (publicOnly) {
      sql += ` and l.status = 'approved' and p.availability = 'in_stock' and p.product_url <> ''`;
    }
    sql += ` order by l.rank, l.created_at`;
    const rows = await q(sql, [text(data.articleId)]).catch(() => []);
    return {
      links: rows.map((r) => ({
        id: text(r.id),
        articleId: text(r.article_id),
        productId: text(r.product_id),
        placement: text(r.placement),
        placementKey: text(r.placement_key),
        rank: num(r.rank),
        mode: text(r.mode),
        relevanceScore: num(r.relevance_score),
        status: text(r.status),
        label: text(r.label),
        product: {
          id: text(r.product_id),
          name: text(r.name),
          priceCents: num(r.price_cents),
          compareAtCents: num(r.compare_at_cents),
          currency: text(r.currency) || "KES",
          imageUrl: text(r.image_url),
          productUrl: text(r.product_url),
          availability: text(r.availability),
          brand: text(r.brand),
          description: text(r.description).slice(0, 300),
        },
      })),
    };
  });

export const removeArticleProductLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { linkId: string }) => d)
  .handler(async ({ data, context }) => {
    requireUser(context);
    await q(`delete from article_product_links where id = $1`, [text(data.linkId)]);
    return { ok: true };
  });

/** Apply auto recommendations as suggested placements (editor approves) */
export const applyAutoProductRecommendationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { articleId: string; approve?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const art = await q(`select id, title, body, category from articles where id = $1`, [
      text(data.articleId),
    ]);
    if (!art[0]) throw new Error("Article not found");
    const settings = await getProductSyncSettings();
    const body = text(art[0].body);
    const headings = (body.match(/^#{1,3}\s+.+$/gm) || []).join(" ");
    const articleText = `${text(art[0].title)} ${text(art[0].category)} ${headings} ${body.slice(0, 3000)}`;
    const products = await q(
      `select * from products where active = true and availability = 'in_stock' and product_url <> '' limit 500`,
    ).catch(() => []);
    const scored = products
      .map((p) => ({
        id: text(p.id),
        score: scoreProductRelevance(articleText, {
          name: text(p.name),
          category: text(p.category),
          tags: text(p.tags),
          brand: text(p.brand),
          search_text: text(p.search_text),
        }),
      }))
      .filter((x) => x.score >= settings.minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, settings.maxCards);

    const status = data.approve ? "approved" : "suggested";
    let n = 0;
    for (const r of scored) {
      await q(
        `insert into article_product_links
           (id, article_id, product_id, placement, placement_key, rank, mode, relevance_score, status, created_by)
         values ($1,$2,$3,'end','', $4, 'auto', $5, $6, $7)
         on conflict (article_id, product_id, placement, placement_key) do update set
           relevance_score = excluded.relevance_score,
           status = case when article_product_links.status = 'approved' then article_product_links.status else excluded.status end`,
        [id(), text(data.articleId), r.id, 100 + n, r.score, status, userId],
      );
      n++;
    }
    return { applied: n, status };
  });

// ── Click / impression tracking ──────────────────────────────────

export const trackProductClickFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      productId: string;
      articleId?: string;
      linkId?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `insert into product_click_events (id, product_id, article_id, link_id)
       values ($1,$2,$3,$4)`,
      [id(), text(data.productId), text(data.articleId), text(data.linkId)],
    );
    const rows = await q(`select product_url from products where id = $1`, [
      text(data.productId),
    ]);
    return { ok: true, url: text(rows[0]?.product_url) };
  });

export const trackProductImpressionFn = createServerFn({ method: "POST" })
  .validator((d: { productId: string; articleId?: string; linkId?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into product_impressions (id, product_id, article_id, link_id)
       values ($1,$2,$3,$4)`,
      [id(), text(data.productId), text(data.articleId), text(data.linkId)],
    );
    return { ok: true };
  });

export const productAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { sourceId?: string; days?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const days = Math.min(90, Math.max(1, num(data.days) || 30));
    let sourceFilter = "";
    const params: unknown[] = [days];
    if (text(data.sourceId)) {
      sourceFilter = ` and p.source_id = $2`;
      params.push(text(data.sourceId));
    } else {
      // owner's products only unless staff
      const role = await q(`select role from profiles where user_id = $1 or id = $1`, [userId]);
      if (!STAFF.has(text(role[0]?.role))) {
        sourceFilter = ` and p.source_id in (select id from product_sources where owner_id = $2)`;
        params.push(userId);
      }
    }
    const clicks = await q(
      `select p.id, p.name, count(c.id)::int as clicks
       from products p
       left join product_click_events c on c.product_id = p.id
         and c.created_at > now() - ($1 || ' days')::interval
       where p.active = true ${sourceFilter}
       group by p.id, p.name
       order by clicks desc
       limit 50`,
      params,
    ).catch(() => []);
    const impressions = await q(
      `select count(*)::int as c from product_impressions i
       join products p on p.id = i.product_id
       where i.created_at > now() - ($1 || ' days')::interval ${sourceFilter}`,
      params,
    ).catch(() => []);
    const totalClicks = clicks.reduce((s, r) => s + num(r.clicks), 0);
    return {
      totalClicks,
      totalImpressions: num(impressions[0]?.c),
      byProduct: clicks.map((r) => ({
        productId: text(r.id),
        name: text(r.name),
        clicks: num(r.clicks),
      })),
    };
  });

export const listSyncRunsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data, context }) => {
    requireUser(context);
    const rows = await q(
      `select * from product_sync_runs where source_id = $1 order by started_at desc limit 20`,
      [text(data.sourceId)],
    ).catch(() => []);
    return {
      runs: rows.map((r) => ({
        id: text(r.id),
        status: text(r.status),
        importedCount: num(r.imported_count),
        updatedCount: num(r.updated_count),
        errorCount: num(r.error_count),
        errorLog: text(r.error_log),
        startedAt: text(r.started_at),
        finishedAt: text(r.finished_at),
        triggerType: text(r.trigger_type),
      })),
    };
  });


// ── Billing: plans, subscribe, paid placement, admin ─────────────

export const listProductSyncPlansFn = createServerFn({ method: "GET" }).handler(async () => {
  const settings = await getProductSyncSettings();
  const rows = await q(
    `select * from product_sync_plans where active = true order by sort_order`,
  ).catch(() => []);
  return {
    settings,
    plans: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      description: text(r.description),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      durationDays: num(r.duration_days),
      maxSources: num(r.max_sources),
      maxProducts: num(r.max_products),
      allowShopify: flag(r.allow_shopify),
      allowWoo: flag(r.allow_woocommerce),
      allowXml: flag(r.allow_xml),
      allowAutoMatch: flag(r.allow_auto_match),
      maxPlacements: num(r.max_placements_per_month),
    })),
  };
});

export const myProductSyncBillingFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const plan = await getUserProductPlan(userId);
    const settings = await getProductSyncSettings();
    return { plan, settings };
  });

export const subscribeProductSyncPlanFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const settings = await getProductSyncSettings();
    if (!settings.enabled) throw new Error("Product sync is disabled.");
    if (!settings.billingEnabled) {
      throw new Error("Billing is disabled — all features are free.");
    }
    const plans = await q(
      `select * from product_sync_plans where id = $1 and active = true`,
      [text(data.planId)],
    );
    if (!plans[0]) throw new Error("Plan not found");
    const plan = plans[0];
    const price = num(plan.price_cents);
    const subId = id();
    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `PSP-${subId.slice(0, 8)}`,
      description: text(plan.name).slice(0, 13),
    });
    const starts = new Date();
    let ends = new Date(starts.getTime() + num(plan.duration_days) * 86400000);
    const cur = await q(
      `select ends_at from product_sync_subscriptions
       where user_id = $1 and status = 'active' and ends_at > now()
       order by ends_at desc limit 1`,
      [userId],
    ).catch(() => []);
    if (cur[0]?.ends_at) {
      const e = new Date(String(cur[0].ends_at));
      if (e > starts) ends = new Date(e.getTime() + num(plan.duration_days) * 86400000);
    }
    const status = pay.status === "paid" ? "active" : "pending";
    await q(
      `insert into product_sync_subscriptions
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
        `update profiles set product_sync_plan_id = $2, product_sync_until = $3
         where user_id = $1 or id = $1`,
        [userId, text(plan.id), ends.toISOString()],
      );
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "product_sync_plan",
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

/** Pay per article placement when over plan limit or as sponsored slot */
export const buyProductPlacementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      articleId: string;
      productId: string;
      payMethod?: string;
      phone?: string;
      placement?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const settings = await getProductSyncSettings();
    if (!settings.enabled) throw new Error("Product sync is disabled.");
    const fee = settings.placementFeeCents;
    const orderId = id();
    if (settings.billingEnabled && fee > 0) {
      const pay = await collectPayment({
        userId,
        amountCents: fee,
        payMethod: data.payMethod,
        phone: data.phone,
        accountRef: `PLC-${orderId.slice(0, 8)}`,
        description: "Product place",
      });
      await q(
        `insert into product_placement_orders
           (id, user_id, article_id, product_id, amount_cents, status, payment_method, payment_ref)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          orderId,
          userId,
          text(data.articleId),
          text(data.productId),
          fee,
          pay.status === "paid" ? "paid" : "pending",
          pay.payMethod,
          pay.checkoutRequestId || "",
        ],
      );
      if (pay.status !== "paid") {
        return {
          orderId,
          status: pay.status,
          message: pay.message,
          payment: pay,
        };
      }
      await recordPlatformSale({
        userId,
        amountCents: fee,
        sourceType: "product_placement",
        sourceId: orderId,
        note: "Article product placement",
      });
    }
    await q(
      `insert into article_product_links
         (id, article_id, product_id, placement, placement_key, rank, mode, status, created_by)
       values ($1,$2,$3,$4,'',50,'manual','approved',$5)
       on conflict (article_id, product_id, placement, placement_key) do update set status = 'approved'`,
      [
        id(),
        text(data.articleId),
        text(data.productId),
        text(data.placement) || "end",
        userId,
      ],
    );
    return { orderId, status: "paid", message: "Product placed on article." };
  });

export const adminSetProductSyncSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      enabled?: boolean;
      billingEnabled?: boolean;
      autoRecommend?: boolean;
      freeProducts?: number;
      freeSources?: number;
      placementFeeCents?: number;
      autoMatchRequiresPlan?: boolean;
      maxCards?: number;
      minScore?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         product_sync_enabled = coalesce($1, product_sync_enabled),
         product_sync_billing_enabled = coalesce($2, product_sync_billing_enabled),
         product_auto_recommend = coalesce($3, product_auto_recommend),
         product_sync_free_products = coalesce($4, product_sync_free_products),
         product_sync_free_sources = coalesce($5, product_sync_free_sources),
         product_placement_fee_cents = coalesce($6, product_placement_fee_cents),
         product_auto_match_requires_plan = coalesce($7, product_auto_match_requires_plan),
         product_max_cards_per_article = coalesce($8, product_max_cards_per_article),
         product_min_relevance_score = coalesce($9, product_min_relevance_score)
       where id = 1`,
      [
        data.enabled ?? null,
        data.billingEnabled ?? null,
        data.autoRecommend ?? null,
        data.freeProducts ?? null,
        data.freeSources ?? null,
        data.placementFeeCents ?? null,
        data.autoMatchRequiresPlan ?? null,
        data.maxCards ?? null,
        data.minScore ?? null,
      ],
    );
    return getProductSyncSettings();
  });

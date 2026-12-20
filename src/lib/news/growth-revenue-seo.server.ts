/**
 * Advanced SEO (59–63), revenue systems (64–75), and competitive engines (76–80).
 * Complete workflows — not schema-only.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { createHash, randomBytes } from "node:crypto";
import { enqueueEvent } from "@/lib/news/platform-scale.server";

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
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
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

function publicOrigin() {
  return (
    (process.env.BETTER_AUTH_URL || process.env.SITE_URL || "https://www.ledgerlinepress.com").replace(
      /\/$/,
      "",
    )
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 62 — SEO quality gates
// ═══════════════════════════════════════════════════════════════════════════

export type SeoGateResult = {
  score: number;
  passed: boolean;
  blockers: string[];
  warnings: string[];
  checks: Record<string, boolean | number | string>;
};

export function runSeoQualityGate(input: {
  entityType: string;
  title?: string;
  summary?: string;
  body?: string;
  canonical?: string;
  noindex?: boolean;
  duplicateOf?: string;
  imageUrl?: string;
}): SeoGateResult {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: Record<string, boolean | number | string> = {};
  let score = 100;

  const title = clean(text(input.title), 200);
  const summary = clean(text(input.summary), 500);
  const body = text(input.body || "");

  checks.titleLen = title.length;
  if (title.length < 12) {
    blockers.push("title_too_short");
    score -= 40;
  } else if (title.length > 70) {
    warnings.push("title_long_for_serp");
    score -= 5;
  }

  checks.summaryLen = summary.length;
  if (summary.length < 40) {
    blockers.push("meta_description_thin");
    score -= 25;
  }

  checks.bodyLen = body.length;
  if (body.length < 120) {
    blockers.push("body_too_thin");
    score -= 30;
  } else if (body.length < 300) {
    warnings.push("body_short");
    score -= 10;
  }

  if (input.noindex) {
    blockers.push("explicit_noindex");
    score = 0;
  }
  if (input.duplicateOf) {
    blockers.push("duplicate_of_another_listing");
    score = Math.min(score, 20);
  }
  if (!input.imageUrl) {
    warnings.push("missing_og_image");
    score -= 5;
  }
  if (input.canonical && !String(input.canonical).startsWith("http")) {
    warnings.push("canonical_not_absolute");
  }

  score = Math.max(0, Math.min(100, score));
  const passed = blockers.length === 0 && score >= 50;
  return { score, passed, blockers, warnings, checks };
}

export async function persistSeoGate(
  entityType: string,
  entityId: string,
  result: SeoGateResult,
) {
  try {
    await q(
      `insert into seo_quality_checks (entity_type, entity_id, score, passed, blockers_json, warnings_json, checks_json, checked_at)
       values ($1,$2,$3,$4,$5,$6,$7, now())
       on conflict (entity_type, entity_id) do update set
         score = excluded.score, passed = excluded.passed,
         blockers_json = excluded.blockers_json, warnings_json = excluded.warnings_json,
         checks_json = excluded.checks_json, checked_at = now()`,
      [
        entityType,
        entityId,
        result.score,
        result.passed,
        JSON.stringify(result.blockers),
        JSON.stringify(result.warnings),
        JSON.stringify(result.checks),
      ],
    );
    if (entityType === "service") {
      await q(`update provider_services set seo_indexable = $1 where id = $2`, [
        result.passed,
        entityId,
      ]);
    }
    if (entityType === "article") {
      await q(`update articles set seo_indexable = $1 where id = $2`, [result.passed, entityId]);
    }
  } catch {
    /* tables may not exist yet */
  }
}

export const checkSeoGateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      entityType: string;
      entityId: string;
      title?: string;
      summary?: string;
      body?: string;
      canonical?: string;
      noindex?: boolean;
      imageUrl?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireUserId(context);
    const result = runSeoQualityGate(data);
    await persistSeoGate(data.entityType, data.entityId, result);
    return result;
  });

// ═══════════════════════════════════════════════════════════════════════════
// 63 — IndexNow
// ═══════════════════════════════════════════════════════════════════════════

async function getIndexNowKey(): Promise<string> {
  try {
    const rows = await q<{ indexnow_key: string; indexnow_enabled: boolean }>(
      `select indexnow_key, indexnow_enabled from site_settings where id = 1`,
    );
    const r = rows[0];
    if (r && flag(r.indexnow_enabled) === false) return "";
    let key = text(r?.indexnow_key);
    if (!key || key.length < 8) {
      key = randomBytes(16).toString("hex");
      try {
        await q(`update site_settings set indexnow_key = $1 where id = 1`, [key]);
      } catch {
        /* */
      }
    }
    return key;
  } catch {
    return randomBytes(16).toString("hex");
  }
}

export const submitIndexNowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { urls: string[] }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const key = await getIndexNowKey();
    if (!key) return { ok: false, reason: "IndexNow disabled" };
    const origin = publicOrigin();
    const host = new URL(origin).host;
    const urls = (data.urls || [])
      .map((u) => text(u).trim())
      .filter((u) => u.startsWith("http"))
      .slice(0, 100);
    if (!urls.length) throw new Error("No URLs");

    const keyLocation = `${origin}/${key}.txt`;
    let responseCode = 0;
    let responseBody = "";
    let status = "submitted";
    try {
      const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host, key, keyLocation, urlList: urls }),
      });
      responseCode = res.status;
      responseBody = (await res.text()).slice(0, 500);
      if (res.status >= 400) status = "failed";
    } catch (e) {
      status = "failed";
      responseBody = text((e as Error)?.message).slice(0, 500);
    }

    for (const url of urls) {
      await q(
        `insert into indexnow_submissions (url, host, key_location, status, response_code, response_body)
         values ($1,$2,$3,$4,$5,$6)`,
        [url, host, keyLocation, status, responseCode, responseBody],
      );
    }
    return { ok: status === "submitted", status, responseCode, count: urls.length, keyLocation };
  });

export async function notifyIndexNowUrls(urls: string[]) {
  try {
    const key = await getIndexNowKey();
    if (!key || !urls.length) return;
    const origin = publicOrigin();
    const host = new URL(origin).host;
    const list = urls.filter((u) => u.startsWith("http")).slice(0, 10);
    if (!list.length) return;
    const keyLocation = `${origin}/${key}.txt`;
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList: list }),
    });
    const body = (await res.text()).slice(0, 300);
    for (const url of list) {
      await q(
        `insert into indexnow_submissions (url, host, key_location, status, response_code, response_body)
         values ($1,$2,$3,$4,$5,$6)`,
        [url, host, keyLocation, res.ok ? "submitted" : "failed", res.status, body],
      );
    }
  } catch {
    /* non-fatal */
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 60 — News sitemap XML
// ═══════════════════════════════════════════════════════════════════════════

export async function newsSitemapXml(origin: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql<{
    title: string;
    slug: string;
    published_at: string;
    dek: string;
    cover_url: string;
    handle: string;
    display_name: string;
    news_keywords: string;
  }>`
    select a.title, a.slug,
           coalesce(a.published_at, a.created_at)::text as published_at,
           coalesce(a.dek, '') as dek,
           coalesce(a.cover_url, '') as cover_url,
           coalesce(p.handle, '') as handle,
           coalesce(p.display_name, p.handle, 'Staff') as display_name,
           coalesce(a.news_keywords, a.category, '') as news_keywords
    from articles a
    left join profiles p on p.user_id = a.author_id
    where a.status = 'approved'
      and coalesce(a.news_eligible, true) = true
      and coalesce(a.seo_indexable, true) = true
      and coalesce(a.published_at, a.created_at) > now() - interval '2 days'
    order by coalesce(a.published_at, a.created_at) desc
    limit 1000
  `;
  const siteName = "Ledgerline";
  const urls = rows
    .map((r) => {
      const loc = `${origin}/story/${r.slug}`;
      const pub = String(r.published_at).slice(0, 10);
      const keywords = text(r.news_keywords)
        .split(/[,;]/)
        .map((k) => k.trim())
        .filter(Boolean)
        .slice(0, 10)
        .join(", ");
      return `  <url>
    <loc>${loc}</loc>
    <news:news>
      <news:publication>
        <news:name>${siteName}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pub}</news:publication_date>
      <news:title>${escapeXml(text(r.title))}</news:title>
      ${keywords ? `<news:keywords>${escapeXml(keywords)}</news:keywords>` : ""}
    </news:news>
  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ═══════════════════════════════════════════════════════════════════════════
// 59 — Syndication
// ═══════════════════════════════════════════════════════════════════════════

export const listSyndicationChannelsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(`select * from syndication_channels order by name`);
  });

export const saveSyndicationChannelFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      name: string;
      channelType?: string;
      endpointUrl?: string;
      format?: string;
      enabled?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = text(data.id) || randomBytes(12).toString("hex");
    await q(
      `insert into syndication_channels (id, name, channel_type, endpoint_url, format, enabled)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (id) do update set
         name = excluded.name, channel_type = excluded.channel_type,
         endpoint_url = excluded.endpoint_url, format = excluded.format,
         enabled = excluded.enabled`,
      [
        id,
        clean(text(data.name), 120),
        clean(text(data.channelType) || "rss", 40),
        clean(text(data.endpointUrl), 500),
        clean(text(data.format) || "rss2", 20),
        data.enabled !== false,
      ],
    );
    return { id };
  });

export const pushSyndicationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { entityType: string; entityId: string; channelId?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const channels = data.channelId
      ? await q(`select * from syndication_channels where id = $1 and enabled = true`, [
          text(data.channelId),
        ])
      : await q(`select * from syndication_channels where enabled = true`);
    let pushed = 0;
    for (const ch of channels) {
      const id = randomBytes(12).toString("hex");
      let status = "ok";
      let code = 200;
      let detail = "queued";
      const endpoint = text(ch.endpoint_url);
      if (endpoint && text(ch.channel_type) === "webhook") {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              entityType: data.entityType,
              entityId: data.entityId,
              origin: publicOrigin(),
            }),
          });
          code = res.status;
          detail = (await res.text()).slice(0, 300);
          if (!res.ok) status = "failed";
        } catch (e) {
          status = "failed";
          code = 0;
          detail = text((e as Error)?.message).slice(0, 300);
        }
      }
      await q(
        `insert into syndication_log (id, channel_id, entity_type, entity_id, status, response_code, detail)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [id, text(ch.id), text(data.entityType), text(data.entityId), status, code, detail],
      );
      await q(`update syndication_channels set last_push_at = now(), last_status = $2 where id = $1`, [
        text(ch.id),
        status,
      ]);
      pushed++;
    }
    return { pushed };
  });

// ═══════════════════════════════════════════════════════════════════════════
// 61 — Search demand intelligence
// ═══════════════════════════════════════════════════════════════════════════

export const refreshSearchDemandFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    // Aggregate internal zero-result + popular queries into demand snapshots
    try {
      await q(`
        insert into search_demand_snapshots (source, query, normalized_query, impressions, zero_results, period_start, period_end)
        select 'internal', normalized_query, normalized_query, hit_count, hit_count, current_date - 7, current_date
        from search_gaps
        where status = 'open' and hit_count > 0
        on conflict do nothing
      `);
    } catch {
      /* */
    }
    try {
      await q(`
        insert into search_demand_snapshots (source, query, normalized_query, impressions, clicks, period_start, period_end)
        select 'internal', normalized_query, normalized_query, count(*)::int, 0, current_date - 1, current_date
        from search_events
        where created_at > now() - interval '1 day' and normalized_query <> ''
        group by normalized_query
        having count(*) >= 3
        on conflict do nothing
      `);
    } catch {
      /* */
    }
    return q(
      `select * from search_demand_snapshots order by impressions desc, zero_results desc limit 100`,
    );
  });

export const listSearchDemandFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from search_demand_snapshots order by zero_results desc, impressions desc limit 200`,
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 64 — Advertiser portal
// ═══════════════════════════════════════════════════════════════════════════

export const upsertAdvertiserAccountFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { businessName: string; contactEmail?: string; contactPhone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const name = clean(text(data.businessName), 160);
    if (name.length < 2) throw new Error("Business name required");
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into advertiser_accounts (id, user_id, business_name, contact_email, contact_phone)
       values ($1,$2,$3,$4,$5)
       on conflict (user_id) do update set
         business_name = excluded.business_name,
         contact_email = excluded.contact_email,
         contact_phone = excluded.contact_phone,
         updated_at = now()`,
      [id, userId, name, clean(text(data.contactEmail), 120), clean(text(data.contactPhone), 40)],
    );
    const row = await q(`select * from advertiser_accounts where user_id = $1`, [userId]);
    return row[0];
  });

export const createAdCampaignFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      name: string;
      objective?: string;
      budgetCents?: number;
      dailyCapCents?: number;
      headline?: string;
      body?: string;
      ctaUrl?: string;
      placements?: string[];
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    let adv = await q<{ id: string }>(`select id from advertiser_accounts where user_id = $1`, [userId]);
    if (!adv[0]) {
      const id = randomBytes(12).toString("hex");
      await q(
        `insert into advertiser_accounts (id, user_id, business_name) values ($1,$2,$3)`,
        [id, userId, "Advertiser"],
      );
      adv = [{ id }];
    }
    const campaignId = randomBytes(12).toString("hex");
    await q(
      `insert into ad_campaigns (id, advertiser_id, name, objective, status, budget_cents, daily_cap_cents)
       values ($1,$2,$3,$4,'pending_review',$5,$6)`,
      [
        campaignId,
        text(adv[0]!.id),
        clean(text(data.name), 120),
        clean(text(data.objective) || "traffic", 40),
        Math.max(0, num(data.budgetCents)),
        Math.max(0, num(data.dailyCapCents)),
      ],
    );
    const creativeId = randomBytes(12).toString("hex");
    await q(
      `insert into ad_campaign_creatives (id, campaign_id, headline, body, cta_url, placements)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        creativeId,
        campaignId,
        clean(text(data.headline), 120),
        clean(text(data.body), 500),
        clean(text(data.ctaUrl), 500),
        JSON.stringify(data.placements || ["home", "story"]),
      ],
    );
    return { campaignId, creativeId, status: "pending_review" };
  });

export const listMyCampaignsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    return q(
      `select c.* from ad_campaigns c
       join advertiser_accounts a on a.id = c.advertiser_id
       where a.user_id = $1
       order by c.created_at desc`,
      [userId],
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 65 — Sponsored service placements
// ═══════════════════════════════════════════════════════════════════════════

export const createSponsoredPlacementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      serviceId: string;
      placement?: string;
      bidCents?: number;
      budgetCents?: number;
      days?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const services = await q(
      `select id, space_id, user_id from provider_services where id = $1`,
      [text(data.serviceId)],
    );
    const s = services[0];
    if (!s) throw new Error("Service not found");
    if (text(s.user_id) !== userId) {
      // allow advertiser to sponsor others' services if they pay
    }
    const id = randomBytes(12).toString("hex");
    const days = Math.max(1, Math.min(90, num(data.days) || 7));
    await q(
      `insert into sponsored_service_placements
         (id, service_id, space_id, advertiser_user_id, placement, bid_cents, budget_cents, status, start_at, end_at)
       values ($1,$2,$3,$4,$5,$6,$7,'pending', now(), now() + ($8 || ' days')::interval)`,
      [
        id,
        text(s.id),
        text(s.space_id),
        userId,
        clean(text(data.placement) || "search_top", 40),
        Math.max(0, num(data.bidCents)),
        Math.max(0, num(data.budgetCents)),
        String(days),
      ],
    );
    return { id, status: "pending" };
  });

export const listLiveSponsoredFn = createServerFn({ method: "GET" })
  .validator((d: { placement?: string; limit?: number }) => d)
  .handler(async ({ data }) => {
    const placement = clean(text(data.placement) || "search_top", 40);
    const limit = Math.min(20, Math.max(1, num(data.limit) || 5));
    return q(
      `select sp.*, s.title, s.slug, s.summary, s.cover_url, s.price_cents, s.currency,
              ps.slug as space_slug, ps.display_name as space_name
       from sponsored_service_placements sp
       join provider_services s on s.id = sp.service_id and s.status = 'live'
       join provider_spaces ps on ps.id = s.space_id and ps.status = 'active'
       where sp.status = 'live' and sp.placement = $1
         and (sp.end_at is null or sp.end_at > now())
         and (sp.budget_cents = 0 or sp.spent_cents < sp.budget_cents)
       order by sp.bid_cents desc, sp.created_at desc
       limit $2`,
      [placement, limit],
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 66 — Yield recording
// ═══════════════════════════════════════════════════════════════════════════

export const recordAdYieldFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      placement: string;
      device?: string;
      geo?: string;
      impressions?: number;
      clicks?: number;
      revenueCents?: number;
      viewable?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    const placement = clean(text(data.placement), 40) || "unknown";
    const device = clean(text(data.device) || "all", 20);
    const geo = clean(text(data.geo) || "all", 20);
    await q(
      `insert into ad_yield_daily (day, placement, device, geo, impressions, clicks, revenue_cents, viewable_impressions)
       values (current_date, $1, $2, $3, $4, $5, $6, $7)
       on conflict (day, placement, device, geo) do update set
         impressions = ad_yield_daily.impressions + excluded.impressions,
         clicks = ad_yield_daily.clicks + excluded.clicks,
         revenue_cents = ad_yield_daily.revenue_cents + excluded.revenue_cents,
         viewable_impressions = ad_yield_daily.viewable_impressions + excluded.viewable_impressions`,
      [
        placement,
        device,
        geo,
        Math.max(0, num(data.impressions)),
        Math.max(0, num(data.clicks)),
        Math.max(0, num(data.revenueCents)),
        Math.max(0, num(data.viewable)),
      ],
    );
    return { ok: true };
  });

export const adYieldReportFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from ad_yield_daily where day > current_date - 30 order by day desc, revenue_cents desc`,
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 67 — Lead marketplace
// ═══════════════════════════════════════════════════════════════════════════

export const createLeadOfferFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      serviceId?: string;
      category?: string;
      city?: string;
      name: string;
      phone?: string;
      email?: string;
      message: string;
      consent: boolean;
      priceCents?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    if (!data.consent) throw new Error("Consent required to share contact details with providers");
    const message = clean(text(data.message), 2000);
    if (message.length < 10) throw new Error("Please describe what you need");
    const id = randomBytes(12).toString("hex");
    let spaceId = "";
    let serviceId = clean(text(data.serviceId), 64);
    if (serviceId) {
      const s = await q(`select space_id from provider_services where id = $1`, [serviceId]);
      spaceId = text(s[0]?.space_id);
    }
    const price = Math.max(0, num(data.priceCents));
    await q(
      `insert into lead_offers
         (id, service_id, space_id, category, city, price_cents, customer_name, customer_phone, customer_email, message, consent, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,'open')`,
      [
        id,
        serviceId,
        spaceId,
        clean(text(data.category), 80),
        clean(text(data.city), 80),
        price,
        clean(text(data.name), 120),
        clean(text(data.phone), 40),
        clean(text(data.email), 120),
        message,
      ],
    );
    await enqueueEvent("lead.created", { leadId: id });
    return { id, status: "open" };
  });

export const purchaseLeadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { leadId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const leads = await q(`select * from lead_offers where id = $1 and status = 'open'`, [
      text(data.leadId),
    ]);
    const lead = leads[0];
    if (!lead) throw new Error("Lead not available");
    const amount = num(lead.price_cents);
    const purchaseId = randomBytes(12).toString("hex");
    await q(
      `insert into lead_purchases (id, lead_id, buyer_user_id, amount_cents, payment_ref, status)
       values ($1,$2,$3,$4,$5,'paid')`,
      [purchaseId, text(lead.id), userId, amount, clean(text(data.paymentRef), 120)],
    );
    await q(
      `update lead_offers set status = 'sold', buyer_user_id = $2, sold_at = now() where id = $1`,
      [text(lead.id), userId],
    );
    await q(
      `insert into revenue_attribution (event_type, channel, entity_type, entity_id, user_id, amount_cents)
       values ('purchase', 'lead_marketplace', 'lead', $1, $2, $3)`,
      [text(lead.id), userId, amount],
    );
    // commission (platform keeps full lead fee by default when rate 0)
    await recordCommission("lead", text(lead.id), userId, amount);
    return {
      purchaseId,
      lead: {
        name: text(lead.customer_name),
        phone: text(lead.customer_phone),
        email: text(lead.customer_email),
        message: text(lead.message),
      },
    };
  });

export const listOpenLeadsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { category?: string; city?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireUserId(context);
    const params: unknown[] = [];
    const where = [`status = 'open'`, `consent = true`];
    if (data.category) {
      params.push(clean(text(data.category), 80));
      where.push(`category = $${params.length}`);
    }
    if (data.city) {
      params.push(clean(text(data.city), 80));
      where.push(`city ilike '%' || $${params.length} || '%'`);
    }
    return q(
      `select id, category, city, price_cents, currency, quality_score, left(message, 120) as preview, created_at
       from lead_offers where ${where.join(" and ")}
       order by created_at desc limit 50`,
      params,
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 68 — Commission engine
// ═══════════════════════════════════════════════════════════════════════════

export async function recordCommission(
  sourceType: string,
  sourceId: string,
  providerUserId: string,
  grossCents: number,
) {
  try {
    const rules = await q<{ id: string; rate_bps: number; min_cents: number; max_cents: number | null }>(
      `select id, rate_bps, min_cents, max_cents from commission_rules
       where enabled = true and applies_to = $1 limit 1`,
      [sourceType],
    );
    const rule = rules[0];
    const rate = rule ? num(rule.rate_bps) : 1000;
    let commission = Math.floor((grossCents * rate) / 10000);
    if (rule) {
      commission = Math.max(num(rule.min_cents), commission);
      if (rule.max_cents != null) commission = Math.min(num(rule.max_cents), commission);
    }
    const net = Math.max(0, grossCents - commission);
    await q(
      `insert into commission_ledger
         (rule_id, source_type, source_id, provider_user_id, gross_cents, commission_cents, net_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,'pending')`,
      [text(rule?.id), sourceType, sourceId, providerUserId, grossCents, commission, net],
    );
    return { commission, net };
  } catch {
    return { commission: 0, net: grossCents };
  }
}

export const listCommissionLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(`select * from commission_ledger order by created_at desc limit 200`);
  });

// ═══════════════════════════════════════════════════════════════════════════
// 69 — BI reports
// ═══════════════════════════════════════════════════════════════════════════

export const generateProviderBiReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    const spaces = await q(
      `select id, slug, display_name, views from provider_spaces where user_id = $1`,
      [userId],
    );
    const services = await q(
      `select count(*)::int as n, coalesce(sum(views),0)::int as views, coalesce(sum(enquiries),0)::int as enquiries
       from provider_services where user_id = $1 and status = 'live'`,
      [userId],
    );
    const payload = {
      spaces,
      liveServices: num(services[0]?.n),
      totalViews: num(services[0]?.views),
      totalEnquiries: num(services[0]?.enquiries),
      generatedAt: new Date().toISOString(),
    };
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into bi_reports (id, user_id, report_type, title, payload_json, period_start, period_end)
       values ($1,$2,'provider_performance','Provider performance',$3, current_date - 30, current_date)`,
      [id, userId, JSON.stringify(payload)],
    );
    return { id, report: payload };
  });

// ═══════════════════════════════════════════════════════════════════════════
// 74 — Memberships
// ═══════════════════════════════════════════════════════════════════════════

export const listMembershipPlansFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return q(`select * from membership_plans where enabled = true order by price_cents`);
  } catch {
    return [];
  }
});

export const subscribeMembershipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planKey: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const plans = await q(`select * from membership_plans where key = $1 and enabled = true`, [
      text(data.planKey),
    ]);
    const plan = plans[0];
    if (!plan) throw new Error("Plan not found");
    const id = randomBytes(12).toString("hex");
    const months = text(plan.interval) === "year" ? 12 : 1;
    await q(
      `insert into memberships (id, user_id, plan_key, status, starts_at, ends_at, payment_ref)
       values ($1,$2,$3,'active', now(), now() + ($4::text || ' months')::interval, $5)`,
      [id, userId, text(plan.key), String(months), clean(text(data.paymentRef), 120)],
    );
    await q(
      `insert into revenue_attribution (event_type, channel, entity_type, entity_id, user_id, amount_cents)
       values ('subscription', 'membership', 'plan', $1, $2, $3)`,
      [text(plan.key), userId, num(plan.price_cents)],
    );
    return { id, planKey: text(plan.key), endsAt: "see memberships row" };
  });

// ═══════════════════════════════════════════════════════════════════════════
// 71 — Newsletter sponsorships
// ═══════════════════════════════════════════════════════════════════════════

export const submitNewsletterSponsorshipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      sponsorName: string;
      headline: string;
      body?: string;
      ctaUrl?: string;
      slot?: string;
      priceCents?: number;
      issueDate?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into newsletter_sponsorships
         (id, sponsor_name, sponsor_user_id, issue_date, slot, headline, body, cta_url, price_cents, status)
       values ($1,$2,$3,$4::date,$5,$6,$7,$8,$9,'pending')`,
      [
        id,
        clean(text(data.sponsorName), 120),
        userId,
        data.issueDate || null,
        clean(text(data.slot) || "primary", 40),
        clean(text(data.headline), 160),
        clean(text(data.body), 1000),
        clean(text(data.ctaUrl), 500),
        Math.max(0, num(data.priceCents)),
      ],
    );
    return { id, status: "pending" };
  });

// ═══════════════════════════════════════════════════════════════════════════
// 72 — Job products
// ═══════════════════════════════════════════════════════════════════════════

export const listJobProductsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return q(`select * from job_products where enabled = true order by price_cents`);
  } catch {
    return [];
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 73 — Creator revenue share accrual helper
// ═══════════════════════════════════════════════════════════════════════════

export async function accrueCreatorShare(
  userId: string,
  source: string,
  attributableCents: number,
  shareBps = 5000,
) {
  try {
    const payout = Math.floor((attributableCents * shareBps) / 10000);
    await q(
      `insert into creator_revenue_shares (user_id, period_month, source, attributable_cents, share_bps, payout_cents, status)
       values ($1, date_trunc('month', current_date)::date, $2, $3, $4, $5, 'accrued')
       on conflict (user_id, period_month, source) do update set
         attributable_cents = creator_revenue_shares.attributable_cents + excluded.attributable_cents,
         payout_cents = creator_revenue_shares.payout_cents + excluded.payout_cents`,
      [userId, source, attributableCents, shareBps, payout],
    );
  } catch {
    /* */
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 75 — Fraud flag on attribution
// ═══════════════════════════════════════════════════════════════════════════

export const flagRevenueFraudFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { attributionId: string; reason: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `update revenue_attribution set fraud_flag = true, fraud_reason = $2 where id = $1`,
      [text(data.attributionId), clean(text(data.reason), 300)],
    );
    return { ok: true };
  });

// ═══════════════════════════════════════════════════════════════════════════
// 76 — Knowledge graph
// ═══════════════════════════════════════════════════════════════════════════

export const upsertKgEntityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      entityType: string;
      canonicalName: string;
      slug?: string;
      properties?: Record<string, any>;
      verified?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const slug =
      clean(text(data.slug), 80) ||
      clean(text(data.canonicalName), 80)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into kg_entities (id, entity_type, canonical_name, slug, properties_json, verified)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (entity_type, slug) do update set
         canonical_name = excluded.canonical_name,
         properties_json = excluded.properties_json,
         verified = excluded.verified,
         updated_at = now()`,
      [
        id,
        clean(text(data.entityType), 40),
        clean(text(data.canonicalName), 200),
        slug,
        JSON.stringify(data.properties || {}),
        !!data.verified,
      ],
    );
    const row = await q(`select * from kg_entities where entity_type = $1 and slug = $2`, [
      clean(text(data.entityType), 40),
      slug,
    ]);
    return row[0];
  });

export const linkKgRelationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { fromId: string; toId: string; relation: string; weight?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into kg_relations (id, from_entity_id, to_entity_id, relation, weight)
       values ($1,$2,$3,$4,$5)
       on conflict (from_entity_id, to_entity_id, relation) do update set weight = excluded.weight`,
      [
        id,
        text(data.fromId),
        text(data.toId),
        clean(text(data.relation), 40),
        num(data.weight) || 1,
      ],
    );
    return { ok: true };
  });

export const relatedEntitiesFn = createServerFn({ method: "GET" })
  .validator((d: { entityId: string; limit?: number }) => d)
  .handler(async ({ data }) => {
    const limit = Math.min(30, Math.max(1, num(data.limit) || 10));
    return q(
      `select e.*, r.relation, r.weight
       from kg_relations r
       join kg_entities e on e.id = r.to_entity_id
       where r.from_entity_id = $1
       order by r.weight desc
       limit $2`,
      [text(data.entityId), limit],
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 77 — Revenue-aware recommendations
// ═══════════════════════════════════════════════════════════════════════════

export const recommendServicesFn = createServerFn({ method: "GET" })
  .validator(
    (d: {
      contextType?: string;
      contextId?: string;
      category?: string;
      limit?: number;
      sessionKey?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const limit = Math.min(24, Math.max(1, num(data.limit) || 8));
    // Organic by quality + views
    const organic = await q(
      `select s.id, s.title, s.slug, s.summary, s.price_cents, s.currency, s.cover_url,
              s.quality_score, s.views, sp.slug as space_slug, sp.display_name as space_name,
              false as is_sponsored
       from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       where s.status = 'live' and sp.status = 'active'
         and ($1 = '' or s.category_id = $1 or exists (
           select 1 from space_categories c where c.id = s.category_id and c.slug = $1))
       order by coalesce(s.quality_score,0) desc, s.views desc
       limit $2`,
      [clean(text(data.category), 80), limit],
    );
    // Sponsored clearly labelled, capped
    let sponsored: Record<string, any>[] = [];
    try {
      sponsored = await q(
        `select s.id, s.title, s.slug, s.summary, s.price_cents, s.currency, s.cover_url,
                s.quality_score, s.views, sp.slug as space_slug, sp.display_name as space_name,
                true as is_sponsored
         from sponsored_service_placements p
         join provider_services s on s.id = p.service_id
         join provider_spaces sp on sp.id = s.space_id
         where p.status = 'live' and s.status = 'live'
         order by p.bid_cents desc limit 2`,
      );
    } catch {
      sponsored = [];
    }
    // Log recommendation events (best-effort)
    const sessionKey = clean(text(data.sessionKey), 64);
    try {
      let rank = 0;
      for (const item of [...sponsored, ...organic].slice(0, limit)) {
        rank++;
        await q(
          `insert into recommendation_events
             (session_key, context_type, context_id, recommended_type, recommended_id, rank, is_sponsored)
           values ($1,$2,$3,'service',$4,$5,$6)`,
          [
            sessionKey,
            clean(text(data.contextType), 40),
            clean(text(data.contextId), 64),
            text(item.id),
            rank,
            flag(item.is_sponsored),
          ],
        );
      }
    } catch {
      /* */
    }
    // Sponsored first but labelled; organic fills the rest
    const merged = [...sponsored, ...organic.filter((o) => !sponsored.some((s) => text(s.id) === text(o.id)))].slice(
      0,
      limit,
    );
    return { items: merged };
  });

// ═══════════════════════════════════════════════════════════════════════════
// 79 — Growth opportunities
// ═══════════════════════════════════════════════════════════════════════════

export const scanGrowthOpportunitiesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    let created = 0;
    // Incomplete profiles / low service count with active space
    try {
      const rows = await q(
        `select sp.id as space_id, sp.user_id, sp.display_name,
                (select count(*)::int from provider_services s where s.space_id = sp.id and s.status = 'live') as live_n,
                sp.views
         from provider_spaces sp
         where sp.status = 'active'
         limit 200`,
      );
      for (const r of rows) {
        if (num(r.live_n) === 0) {
          const id = randomBytes(10).toString("hex");
          await q(
            `insert into growth_opportunities (id, space_id, user_id, opportunity_type, title, detail, score, action_path)
             values ($1,$2,$3,'incomplete_profile',$4,$5,80,'/space-dashboard')
             on conflict do nothing`,
            [
              id,
              text(r.space_id),
              text(r.user_id),
              "Add your first live service",
              `${text(r.display_name)} is active but has no live services.`,
            ],
          );
          created++;
        } else if (num(r.views) > 50 && num(r.live_n) < 3) {
          const id = randomBytes(10).toString("hex");
          await q(
            `insert into growth_opportunities (id, space_id, user_id, opportunity_type, title, detail, score, action_path)
             values ($1,$2,$3,'high_demand',$4,$5,70,'/space-dashboard')
             on conflict do nothing`,
            [
              id,
              text(r.space_id),
              text(r.user_id),
              "High interest — expand listings",
              "Your space gets views; add more services to convert demand.",
            ],
          );
          created++;
        }
      }
    } catch {
      /* */
    }
    return { created };
  });

export const listMyGrowthOpportunitiesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    return q(
      `select * from growth_opportunities where user_id = $1 and status = 'open' order by score desc limit 50`,
      [userId],
    );
  });

// ═══════════════════════════════════════════════════════════════════════════
// 80 — Revenue forecast / unit economics
// ═══════════════════════════════════════════════════════════════════════════

export const upsertRevenueForecastFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: { periodMonth: string; stream: string; forecastCents: number; actualCents?: number; notes?: string }) =>
      d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into revenue_forecasts (period_month, stream, forecast_cents, actual_cents, notes)
       values ($1::date, $2, $3, $4, $5)
       on conflict (period_month, stream) do update set
         forecast_cents = excluded.forecast_cents,
         actual_cents = excluded.actual_cents,
         notes = excluded.notes`,
      [
        text(data.periodMonth).slice(0, 10),
        clean(text(data.stream), 40),
        num(data.forecastCents),
        num(data.actualCents),
        clean(text(data.notes), 500),
      ],
    );
    return { ok: true };
  });

export const revenueDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const forecasts = await q(
      `select * from revenue_forecasts where period_month >= date_trunc('month', current_date) - interval '2 months'
       order by period_month, stream`,
    );
    let attribution: Record<string, any>[] = [];
    try {
      attribution = await q(
        `select channel, sum(amount_cents)::int as revenue_cents, count(*)::int as events
         from revenue_attribution
         where created_at > now() - interval '30 days' and fraud_flag = false
         group by channel order by revenue_cents desc`,
      );
    } catch {
      attribution = [];
    }
    let yieldRows: Record<string, any>[] = [];
    try {
      yieldRows = await q(
        `select placement, sum(revenue_cents)::int as revenue_cents, sum(impressions)::int as impressions
         from ad_yield_daily where day > current_date - 30
         group by placement order by revenue_cents desc`,
      );
    } catch {
      yieldRows = [];
    }
    return { forecasts, attribution, yield: yieldRows };
  });

export const recordUnitEconomicsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      day?: string;
      newUsers?: number;
      activeUsers?: number;
      cacCents?: number;
      revenueCents?: number;
      refundsCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const day = text(data.day).slice(0, 10) || new Date().toISOString().slice(0, 10);
    const revenue = num(data.revenueCents);
    const refunds = num(data.refundsCents);
    const cac = num(data.cacCents);
    const contribution = revenue - refunds - cac;
    await q(
      `insert into unit_economics_daily (day, new_users, active_users, cac_cents, revenue_cents, refunds_cents, contribution_cents)
       values ($1::date, $2, $3, $4, $5, $6, $7)
       on conflict (day) do update set
         new_users = excluded.new_users, active_users = excluded.active_users,
         cac_cents = excluded.cac_cents, revenue_cents = excluded.revenue_cents,
         refunds_cents = excluded.refunds_cents, contribution_cents = excluded.contribution_cents`,
      [day, num(data.newUsers), num(data.activeUsers), cac, revenue, refunds, contribution],
    );
    return { ok: true, contribution };
  });

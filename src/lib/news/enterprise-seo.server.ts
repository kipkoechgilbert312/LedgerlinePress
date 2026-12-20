/**
 * Enterprise technical SEO & growth (features 1–35).
 * Complete workflows: crawl intelligence, indexation, programmatic landings,
 * internal links, facets, search intel, structured data, authority, SEO revenue.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { createHash, randomBytes } from "node:crypto";
import { runSeoQualityGate, persistSeoGate, notifyIndexNowUrls } from "@/lib/news/growth-revenue-seo.server";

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
function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "page"
  );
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
  if (!["admin", "super_admin"].includes(text(rows[0]?.role))) throw new Error("Admin only");
  return userId;
}

function publicOrigin() {
  return (process.env.BETTER_AUTH_URL || process.env.SITE_URL || "https://www.ledgerlinepress.com").replace(
    /\/$/,
    "",
  );
}

function detectBot(ua: string): string {
  const u = ua.toLowerCase();
  if (u.includes("googlebot")) return "googlebot";
  if (u.includes("bingbot") || u.includes("msnbot")) return "bingbot";
  if (u.includes("yandex")) return "yandex";
  if (u.includes("baiduspider")) return "baidu";
  if (u.includes("duckduckbot")) return "duckduckbot";
  if (u.includes("bytespider") || u.includes("gptbot") || u.includes("claudebot")) return "ai_crawler";
  if (/bot|spider|crawler|slurp/i.test(ua)) return "other_bot";
  return "human";
}

// ── 1–2 Crawl budget + log analysis ─────────────────────────────────────

export const recordCrawlHitFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      url: string;
      userAgent?: string;
      statusCode?: number;
      bytes?: number;
      responseMs?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    const url = clean(text(data.url), 500);
    if (!url) return { ok: false };
    const bot = detectBot(text(data.userAgent));
    if (bot === "human") return { ok: true, skipped: true };
    const status = num(data.statusCode) || 200;
    const valuable =
      !url.includes("/desk") &&
      !url.includes("/api/") &&
      !url.includes("?") &&
      status >= 200 &&
      status < 400;
    try {
      await q(
        `insert into crawl_events (url, bot, status_code, bytes, response_ms, is_valuable)
         values ($1,$2,$3,$4,$5,$6)`,
        [url, bot, status, num(data.bytes), num(data.responseMs), valuable],
      );
      await q(
        `insert into crawl_budget_daily (day, bot, total_requests, valuable_requests, wasted_requests, error_requests)
         values (current_date, $1, 1, $2, $3, $4)
         on conflict (day, bot) do update set
           total_requests = crawl_budget_daily.total_requests + 1,
           valuable_requests = crawl_budget_daily.valuable_requests + $2,
           wasted_requests = crawl_budget_daily.wasted_requests + $3,
           error_requests = crawl_budget_daily.error_requests + $4`,
        [bot, valuable ? 1 : 0, valuable ? 0 : 1, status >= 400 ? 1 : 0],
      );
    } catch {
      /* */
    }
    return { ok: true, bot, valuable };
  });

export const crawlBudgetReportFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const daily = await q(
      `select * from crawl_budget_daily where day > current_date - 30 order by day desc, total_requests desc`,
    );
    const topWasted = await q(
      `select url, count(*)::int as hits, max(bot) as bot
       from crawl_events
       where created_at > now() - interval '7 days' and is_valuable = false
       group by url order by hits desc limit 50`,
    );
    const rarelyCrawled = await q(
      `select url, max(created_at) as last_hit, count(*)::int as hits
       from crawl_events
       where is_valuable = true and created_at > now() - interval '30 days'
       group by url
       having count(*) <= 2
       order by last_hit asc nulls first
       limit 50`,
    );
    return { daily, topWasted, rarelyCrawled };
  });

export const importBotLogFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { lines: string; notes?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const lines = text(data.lines).split("\n").filter(Boolean).slice(0, 5000);
    let google = 0;
    let bing = 0;
    let errors = 0;
    for (const line of lines) {
      const bot = detectBot(line);
      const statusMatch = line.match(/\s(40\d|50\d)\s/);
      if (bot === "googlebot") google++;
      if (bot === "bingbot") bing++;
      if (statusMatch) errors++;
      const urlMatch = line.match(/"(?:GET|HEAD)\s+([^?\s"]+)/);
      if (urlMatch && bot !== "human") {
        try {
          await q(
            `insert into crawl_events (url, bot, status_code, is_valuable)
             values ($1,$2,$3,$4)`,
            [
              urlMatch[1],
              bot,
              statusMatch ? Number(statusMatch[1]) : 200,
              !String(urlMatch[1]).includes("/api/"),
            ],
          );
        } catch {
          /* */
        }
      }
    }
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into bot_log_imports (id, source, line_count, googlebot_hits, bingbot_hits, error_hits, notes)
       values ($1,'paste',$2,$3,$4,$5,$6)`,
      [id, lines.length, google, bing, errors, clean(text(data.notes), 300)],
    );
    return { id, lineCount: lines.length, google, bing, errors };
  });

// ── 3 URL health monitor ────────────────────────────────────────────────

export const reportUrlHealthIssueFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      url: string;
      issueType: string;
      severity?: string;
      detail?: string;
      sourceUrl?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into url_health_issues (id, url, issue_type, severity, detail, source_url)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        id,
        clean(text(data.url), 500),
        clean(text(data.issueType), 40),
        clean(text(data.severity) || "medium", 20),
        clean(text(data.detail), 500),
        clean(text(data.sourceUrl), 500),
      ],
    );
    return { id };
  });

export const scanInternalLinkHealthFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    // Sample: flag services without category links as potential orphans
    let issues = 0;
    try {
      const orphans = await q(
        `select s.id, s.slug, sp.slug as space_slug
         from provider_services s
         join provider_spaces sp on sp.id = s.space_id
         where s.status = 'live' and (s.category_id is null or s.category_id = '')
         limit 100`,
      );
      for (const o of orphans) {
        const url = `/spaces/${o.space_slug}/${o.slug}`;
        await q(
          `insert into url_health_issues (url, issue_type, severity, detail)
           values ($1,'orphan_risk','medium','Live service with no category')
           on conflict do nothing`,
          [url],
        );
        issues++;
      }
    } catch {
      /* */
    }
    return { issues };
  });

export const listUrlHealthFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from url_health_issues where status = 'open' order by
         case severity when 'critical' then 0 when 'high' then 1 when 'medium' then 2 else 3 end,
         detected_at desc
       limit 200`,
    );
  });

// ── 4 Indexation intelligence ───────────────────────────────────────────

export const upsertIndexationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      url: string;
      entityType?: string;
      entityId?: string;
      submitted?: boolean;
      crawled?: boolean;
      indexed?: boolean;
      excluded?: boolean;
      exclusionReason?: string;
      priority?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into indexation_status
         (url, entity_type, entity_id, submitted, discovered, crawled, indexed, excluded, exclusion_reason, priority, last_checked_at)
       values ($1,$2,$3,$4,true,$5,$6,$7,$8,$9, now())
       on conflict (url) do update set
         submitted = coalesce(excluded.submitted, indexation_status.submitted),
         crawled = coalesce(excluded.crawled, indexation_status.crawled),
         indexed = coalesce(excluded.indexed, indexation_status.indexed),
         excluded = coalesce(excluded.excluded, indexation_status.excluded),
         exclusion_reason = coalesce(nullif(excluded.exclusion_reason,''), indexation_status.exclusion_reason),
         priority = coalesce(excluded.priority, indexation_status.priority),
         last_checked_at = now()`,
      [
        clean(text(data.url), 500),
        clean(text(data.entityType) || "page", 40),
        clean(text(data.entityId), 64),
        !!data.submitted,
        !!data.crawled,
        !!data.indexed,
        !!data.excluded,
        clean(text(data.exclusionReason), 200),
        data.priority != null ? num(data.priority) : 50,
      ],
    );
    return { ok: true };
  });

export const indexationGapsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from indexation_status
       where submitted = true and indexed = false and excluded = false
       order by priority desc, last_checked_at asc
       limit 100`,
    );
  });

// ── 5 Duplicate detector ────────────────────────────────────────────────

export const detectServiceDuplicatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const rows = await q<{ id: string; title: string; summary: string; space_slug: string; slug: string }>(
      `select s.id, s.title, s.summary, sp.slug as space_slug, s.slug
       from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       where s.status = 'live'
       limit 2000`,
    );
    const clusters = new Map<string, string[]>();
    for (const r of rows) {
      const fp = createHash("sha256")
        .update(
          `${text(r.title).toLowerCase().replace(/\s+/g, " ").trim()}|${text(r.summary)
            .toLowerCase()
            .slice(0, 120)}`,
        )
        .digest("hex")
        .slice(0, 16);
      const url = `/spaces/${r.space_slug}/${r.slug}`;
      if (!clusters.has(fp)) clusters.set(fp, []);
      clusters.get(fp)!.push(url);
    }
    let saved = 0;
    for (const [fp, urls] of clusters) {
      if (urls.length < 2) continue;
      await q(
        `insert into duplicate_clusters (fingerprint, canonical_url, member_urls, member_count)
         values ($1,$2,$3,$4)
         on conflict (fingerprint) do update set
           member_urls = excluded.member_urls, member_count = excluded.member_count`,
        [fp, urls[0], JSON.stringify(urls), urls.length],
      );
      saved++;
    }
    return { clusters: saved };
  });

export const listDuplicateClustersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from duplicate_clusters where status = 'open' and member_count > 1 order by member_count desc limit 100`,
    );
  });

// ── 6 Programmatic landing engine ───────────────────────────────────────

export const createProgrammaticLandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      title: string;
      introMd: string;
      category?: string;
      city?: string;
      industry?: string;
      demandScore?: number;
      publish?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const title = clean(text(data.title), 160);
    const intro = text(data.introMd);
    if (title.length < 12 || intro.length < 200) {
      throw new Error("Landing pages need a full title and substantial unique intro (200+ chars). Thin city-swap pages are rejected.");
    }
    const gate = runSeoQualityGate({
      entityType: "landing",
      title,
      summary: intro.slice(0, 160),
      body: intro,
    });
    const contentHash = createHash("sha256").update(intro.toLowerCase()).digest("hex").slice(0, 24);
    // Reject near-duplicate intros
    const dup = await q(
      `select id from programmatic_landings where content_hash = $1 limit 1`,
      [contentHash],
    );
    if (dup.length) throw new Error("Near-duplicate landing content already exists — write unique copy.");

    const slug = slugify(
      [text(data.category), text(data.city), text(data.industry), title].filter(Boolean).join("-"),
    );
    const id = randomBytes(12).toString("hex");
    const indexable = gate.passed && num(data.demandScore) >= 10;
    await q(
      `insert into programmatic_landings
         (id, slug, title, h1, intro_md, category, city, industry, demand_score, uniqueness_score, indexable, content_hash, published_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        id,
        slug,
        title,
        title,
        intro,
        clean(text(data.category), 80),
        clean(text(data.city), 80),
        clean(text(data.industry), 80),
        num(data.demandScore),
        gate.score,
        indexable && !!data.publish,
        contentHash,
        data.publish && indexable ? new Date().toISOString() : null,
      ],
    );
    await persistSeoGate("landing", id, gate);
    if (indexable && data.publish) {
      const url = `${publicOrigin()}/services/s/${slug}`;
      await enqueueUrlChange(url, "create", "landing", id);
    }
    return { id, slug, indexable, gate };
  });

export const listProgrammaticLandingsFn = createServerFn({ method: "GET" })
  .validator((d: { indexableOnly?: boolean }) => d)
  .handler(async ({ data }) => {
    if (data.indexableOnly) {
      return q(
        `select * from programmatic_landings where indexable = true and published_at is not null order by demand_score desc limit 100`,
      );
    }
    return q(`select * from programmatic_landings order by updated_at desc limit 100`);
  });

// ── 7 Internal link graph + orphans ─────────────────────────────────────

export const recordInternalLinkFn = createServerFn({ method: "POST" })
  .validator((d: { fromUrl: string; toUrl: string; anchor?: string; linkType?: string }) => d)
  .handler(async ({ data }) => {
    try {
      await q(
        `insert into internal_links (from_url, to_url, anchor, link_type)
         values ($1,$2,$3,$4)
         on conflict (from_url, to_url, link_type) do nothing`,
        [
          clean(text(data.fromUrl), 500),
          clean(text(data.toUrl), 500),
          clean(text(data.anchor), 120),
          clean(text(data.linkType) || "auto", 20),
        ],
      );
    } catch {
      /* */
    }
    return { ok: true };
  });

export const rebuildOrphanReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    await q(`delete from orphan_pages`);
    // Services with zero recorded inbound internal links
    const services = await q(
      `select s.id, sp.slug as space_slug, s.slug
       from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       where s.status = 'live'
       limit 3000`,
    );
    let orphans = 0;
    for (const s of services) {
      const url = `/spaces/${s.space_slug}/${s.slug}`;
      const inbound = await q<{ c: number }>(
        `select count(*)::int as c from internal_links where to_url = $1 or to_url like '%' || $1`,
        [url],
      );
      const count = num(inbound[0]?.c);
      if (count === 0) {
        await q(
          `insert into orphan_pages (url, entity_type, entity_id, inbound_count, depth)
           values ($1,'service',$2,0,99)
           on conflict (url) do update set inbound_count = 0, detected_at = now()`,
          [url, text(s.id)],
        );
        orphans++;
      }
    }
    return { orphans };
  });

export const listOrphanPagesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(`select * from orphan_pages order by inbound_count asc, detected_at desc limit 200`);
  });

export async function autoLinkServiceToCategory(serviceUrl: string, categorySlug: string) {
  if (!categorySlug) return;
  const catUrl = `/spaces/category/${categorySlug}`;
  try {
    await q(
      `insert into internal_links (from_url, to_url, anchor, link_type)
       values ($1,$2,$3,'auto')
       on conflict do nothing`,
      [catUrl, serviceUrl, "View service"],
    );
    await q(
      `insert into internal_links (from_url, to_url, anchor, link_type)
       values ($1,$2,$3,'auto')
       on conflict do nothing`,
      [serviceUrl, catUrl, "Category"],
    );
  } catch {
    /* */
  }
}

// ── 8 Location pages ────────────────────────────────────────────────────

export const upsertLocationPageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      city: string;
      region?: string;
      country?: string;
      title?: string;
      bodyMd?: string;
      lat?: number;
      lng?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const city = clean(text(data.city), 80);
    if (!city) throw new Error("City required");
    const body = text(data.bodyMd);
    if (body.length < 150) {
      throw new Error("Location pages need unique local content (150+ chars), not empty templates.");
    }
    const slug = slugify(`${city}-${text(data.region) || text(data.country) || "ke"}`);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into location_pages (id, country, region, city, slug, title, body_md, lat, lng, indexable)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)
       on conflict (slug) do update set
         title = excluded.title, body_md = excluded.body_md, lat = excluded.lat, lng = excluded.lng`,
      [
        id,
        clean(text(data.country) || "KE", 8),
        clean(text(data.region), 80),
        city,
        slug,
        clean(text(data.title) || `Services in ${city}`, 160),
        body,
        data.lat ?? null,
        data.lng ?? null,
      ],
    );
    return { slug };
  });

// ── 9 Faceted navigation controller ─────────────────────────────────────

export const getFacetSeoRulesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return q(`select * from facet_seo_rules order by facet_key`);
  } catch {
    return [];
  }
});

export function evaluateFacetIndexability(
  rules: { facet_key: string; allow_index: boolean; allow_follow: boolean; canonical_strategy: string }[],
  activeFacets: string[],
): { index: boolean; follow: boolean; canonicalStrategy: string; robots: string } {
  let index = true;
  let follow = true;
  let canonicalStrategy = "self";
  for (const f of activeFacets) {
    const rule = rules.find((r) => text(r.facet_key) === f);
    if (!rule) {
      index = false;
      continue;
    }
    if (!flag(rule.allow_index)) index = false;
    if (!flag(rule.allow_follow)) follow = false;
    if (text(rule.canonical_strategy) === "strip") canonicalStrategy = "strip";
  }
  const robots = `${index ? "index" : "noindex"},${follow ? "follow" : "nofollow"}`;
  return { index, follow, canonicalStrategy, robots };
}

export const resolveFacetSeoFn = createServerFn({ method: "GET" })
  .validator((d: { facets?: string }) => d)
  .handler(async ({ data }) => {
    const facets = text(data.facets)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const rules = (await getFacetSeoRulesFn()) as {
      facet_key: string;
      allow_index: boolean;
      allow_follow: boolean;
      canonical_strategy: string;
    }[];
    return evaluateFacetIndexability(rules, facets);
  });

// ── 10 Extended indexability score ──────────────────────────────────────

export function scorePageIndexability(input: {
  uniqueness: number;
  usefulness: number;
  completeness: number;
  discoverability: number;
  businessValue: number;
  isDuplicate?: boolean;
}): { total: number; indexable: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (input.isDuplicate) reasons.push("duplicate");
  if (input.uniqueness < 40) reasons.push("low_uniqueness");
  if (input.usefulness < 40) reasons.push("low_usefulness");
  if (input.completeness < 40) reasons.push("incomplete");
  const total = Math.round(
    input.uniqueness * 0.25 +
      input.usefulness * 0.25 +
      input.completeness * 0.2 +
      input.discoverability * 0.15 +
      input.businessValue * 0.15,
  );
  const indexable = !input.isDuplicate && total >= 50 && reasons.length === 0;
  return { total, indexable, reasons };
}

// ── 11–12 Sitemap shards + URL change queue ─────────────────────────────

export async function enqueueUrlChange(
  url: string,
  changeType: string,
  entityType: string,
  entityId: string,
) {
  try {
    await q(
      `insert into url_change_queue (url, change_type, entity_type, entity_id, status)
       values ($1,$2,$3,$4,'pending')`,
      [url, changeType, entityType, entityId],
    );
  } catch {
    /* */
  }
}

export const processUrlChangeQueueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const rows = await q(
      `select * from url_change_queue where status = 'pending' order by created_at limit 50`,
    );
    const urls = rows.map((r) => text(r.url)).filter((u) => u.startsWith("http"));
    if (urls.length) await notifyIndexNowUrls(urls);
    for (const r of rows) {
      await q(
        `update url_change_queue set status = 'notified', attempts = attempts + 1, processed_at = now() where id = $1`,
        [text(r.id)],
      );
      // Mark submitted in indexation table
      try {
        await q(
          `insert into indexation_status (url, entity_type, entity_id, submitted, discovered)
           values ($1,$2,$3,true,true)
           on conflict (url) do update set submitted = true, discovered = true, last_checked_at = now()`,
          [text(r.url), text(r.entity_type), text(r.entity_id)],
        );
      } catch {
        /* */
      }
    }
    // Refresh shard counts (best-effort)
    try {
      const svc = await q<{ c: number }>(
        `select count(*)::int as c from provider_services s join provider_spaces sp on sp.id = s.space_id where s.status='live' and sp.status='active'`,
      );
      await q(
        `update sitemap_shards set url_count = $1, last_built_at = now(), lastmod = current_date where shard_key = 'services'`,
        [num(svc[0]?.c)],
      );
    } catch {
      /* */
    }
    return { processed: rows.length };
  });

export async function locationsSitemapXml(origin: string): Promise<string> {
  const rows = await q<{ slug: string }>(
    `select slug from location_pages where indexable = true order by city limit 10000`,
  );
  const body = rows
    .map((r) => `  <url><loc>${origin}/locations/${r.slug}</loc><changefreq>weekly</changefreq></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function landingsSitemapXml(origin: string): Promise<string> {
  const rows = await q<{ slug: string; updated_at: string }>(
    `select slug, coalesce(updated_at, created_at)::text as updated_at
     from programmatic_landings where indexable = true and published_at is not null
     order by demand_score desc limit 20000`,
  );
  const body = rows
    .map(
      (r) =>
        `  <url><loc>${origin}/services/s/${r.slug}</loc><lastmod>${String(r.updated_at).slice(0, 10)}</lastmod></url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// ── 13–20 Search intelligence ───────────────────────────────────────────

export const mapKeywordToPageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: { keyword: string; targetUrl: string; intent?: string; volumeEst?: number }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const kw = clean(text(data.keyword), 120);
    const norm = kw.toLowerCase();
    // Detect cannibalization: other maps to different URL with same norm prefix
    const existing = await q(
      `select target_url from keyword_page_map where normalized_keyword = $1 and target_url <> $2`,
      [norm, clean(text(data.targetUrl), 500)],
    );
    const cannibal = existing.map((e) => text(e.target_url));
    await q(
      `insert into keyword_page_map (keyword, normalized_keyword, target_url, intent, cannibalization_urls, volume_est)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (normalized_keyword) do update set
         target_url = excluded.target_url, intent = excluded.intent,
         cannibalization_urls = excluded.cannibalization_urls, volume_est = excluded.volume_est, updated_at = now()`,
      [
        kw,
        norm,
        clean(text(data.targetUrl), 500),
        clean(text(data.intent) || "service", 40),
        JSON.stringify(cannibal),
        num(data.volumeEst),
      ],
    );
    return { cannibalization: cannibal };
  });

export const resolveSearchIntentFn = createServerFn({ method: "GET" })
  .validator((d: { q: string; city?: string }) => d)
  .handler(async ({ data }) => {
    const qstr = clean(text(data.q), 200).toLowerCase();
    const rules = await q<{ pattern: string; intent: string; target_template: string; priority: number }>(
      `select pattern, intent, target_template, priority from search_intent_rules order by priority`,
    );
    for (const r of rules) {
      try {
        const re = new RegExp(text(r.pattern), "i");
        if (re.test(qstr)) {
          const path = text(r.target_template)
            .replace("{q}", encodeURIComponent(text(data.q)))
            .replace("{city}", encodeURIComponent(text(data.city)));
          return { intent: text(r.intent), path, matched: text(r.pattern) };
        }
      } catch {
        /* bad regex */
      }
    }
    return { intent: "service", path: `/spaces/search?q=${encodeURIComponent(text(data.q))}`, matched: null };
  });

export const recordSerpSnapshotFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      query: string;
      position?: number;
      url?: string;
      impressions?: number;
      clicks?: number;
      device?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const clicks = num(data.clicks);
    const impressions = num(data.impressions);
    const ctr = impressions > 0 ? clicks / impressions : null;
    await q(
      `insert into serp_snapshots (query, device, position, url, impressions, clicks, ctr)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        clean(text(data.query), 200),
        clean(text(data.device) || "mobile", 20),
        data.position != null ? num(data.position) : null,
        clean(text(data.url), 500),
        impressions,
        clicks,
        ctr,
      ],
    );
    return { ok: true };
  });

export const detectContentDecayFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    // Compare last 7d vs prior 28d clicks from serp_snapshots
    const rows = await q<{ url: string; recent: number; prior: number }>(`
      select url,
        sum(case when captured_at > now() - interval '7 days' then clicks else 0 end)::int as recent,
        sum(case when captured_at <= now() - interval '7 days' and captured_at > now() - interval '35 days' then clicks else 0 end)::int as prior
      from serp_snapshots
      where url <> ''
      group by url
      having sum(case when captured_at <= now() - interval '7 days' and captured_at > now() - interval '35 days' then clicks else 0 end) >= 20
    `);
    let flagged = 0;
    for (const r of rows) {
      const prior = num(r.prior);
      const recent = num(r.recent);
      if (prior <= 0) continue;
      const decay = ((prior / 4 - recent) / (prior / 4)) * 100; // weekly average vs recent week
      if (decay >= 30) {
        await q(
          `insert into content_decay (url, peak_clicks, recent_clicks, decay_pct, status)
           values ($1,$2,$3,$4,'open')
           on conflict (url) do update set recent_clicks = excluded.recent_clicks, decay_pct = excluded.decay_pct, flagged_at = now()`,
          [text(r.url), prior, recent, decay],
        );
        flagged++;
      }
    }
    return { flagged };
  });

export const createSeoExperimentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      name: string;
      url: string;
      experimentType?: string;
      variants: { id: string; value: string }[];
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (!data.variants?.length) throw new Error("Variants required");
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into seo_experiments (id, name, url, experiment_type, variants_json, status)
       values ($1,$2,$3,$4,$5,'running')`,
      [
        id,
        clean(text(data.name), 120),
        clean(text(data.url), 500),
        clean(text(data.experimentType) || "title", 40),
        JSON.stringify(data.variants),
      ],
    );
    return { id };
  });

export const addCompetitorGapFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      competitorDomain: string;
      topic: string;
      theirUrl?: string;
      ourUrl?: string;
      gapType?: string;
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into competitor_gaps (id, competitor_domain, topic, their_url, our_url, gap_type, notes)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        id,
        clean(text(data.competitorDomain), 120),
        clean(text(data.topic), 200),
        clean(text(data.theirUrl), 500),
        clean(text(data.ourUrl), 500),
        clean(text(data.gapType) || "missing", 40),
        clean(text(data.notes), 500),
      ],
    );
    return { id };
  });

// ── 21–25 Structured data & AI visibility ───────────────────────────────

export function buildServiceJsonLd(input: {
  name: string;
  description: string;
  url: string;
  providerName?: string;
  areaServed?: string;
  priceCents?: number;
  currency?: string;
  image?: string;
}) {
  const ld: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    url: input.url,
  };
  if (input.providerName) {
    ld.provider = { "@type": "LocalBusiness", name: input.providerName };
  }
  if (input.areaServed) ld.areaServed = input.areaServed;
  if (input.image) ld.image = input.image;
  if (input.priceCents && input.priceCents > 0) {
    ld.offers = {
      "@type": "Offer",
      price: (input.priceCents / 100).toFixed(2),
      priceCurrency: input.currency || "KES",
    };
  }
  return ld;
}

export const registerStructuredDataFn = createServerFn({ method: "POST" })
  .validator(
    (d: { url: string; schemaType: string; payload: Record<string, any>; valid?: boolean; errors?: string[] }) =>
      d,
  )
  .handler(async ({ data }) => {
    await q(
      `insert into structured_data_registry (url, schema_type, payload_json, valid, errors_json, last_validated_at)
       values ($1,$2,$3,$4,$5, now())
       on conflict (url, schema_type) do update set
         payload_json = excluded.payload_json, valid = excluded.valid,
         errors_json = excluded.errors_json, last_validated_at = now()`,
      [
        clean(text(data.url), 500),
        clean(text(data.schemaType), 40),
        JSON.stringify(data.payload || {}),
        data.valid !== false,
        JSON.stringify(data.errors || []),
      ],
    );
    return { ok: true };
  });

export const auditStructuredDataFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { url: string; schemaType: string; visibleName?: string; visiblePrice?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const rows = await q(
      `select payload_json from structured_data_registry where url = $1 and schema_type = $2`,
      [text(data.url), text(data.schemaType)],
    );
    const errors: string[] = [];
    let payload: Record<string, any> = {};
    try {
      payload = JSON.parse(text(rows[0]?.payload_json) || "{}");
    } catch {
      errors.push("invalid_json");
    }
    if (data.visibleName && text(payload.name) && text(payload.name) !== text(data.visibleName)) {
      errors.push("name_mismatch_with_visible_content");
    }
    if (data.visiblePrice != null && payload.offers) {
      const offer = payload.offers as { price?: string };
      const schemaPrice = Math.round(Number(offer.price) * 100);
      if (Number.isFinite(schemaPrice) && schemaPrice !== num(data.visiblePrice)) {
        errors.push("price_mismatch");
      }
    }
    if (payload.aggregateRating && !payload.review) {
      // soft warning — fabricated ratings without reviews
      errors.push("rating_without_reviews_risk");
    }
    const valid = errors.length === 0;
    await q(
      `update structured_data_registry set valid = $3, errors_json = $4, last_validated_at = now()
       where url = $1 and schema_type = $2`,
      [text(data.url), text(data.schemaType), valid, JSON.stringify(errors)],
    );
    return { valid, errors };
  });

export const recordAiCitationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: { topic: string; citedUrl?: string; engine?: string; competitorCited?: boolean; notes?: string }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into ai_citations (topic, cited_url, engine, competitor_cited, notes)
       values ($1,$2,$3,$4,$5)`,
      [
        clean(text(data.topic), 200),
        clean(text(data.citedUrl), 500),
        clean(text(data.engine) || "unknown", 40),
        !!data.competitorCited,
        clean(text(data.notes), 500),
      ],
    );
    return { ok: true };
  });

export const getCrawlerAccessRulesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return q(`select * from crawler_access_rules order by path_prefix`);
  } catch {
    return [];
  }
});

export const setHreflangFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { url: string; lang: string; region?: string; alternateUrl: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into hreflang_entries (url, lang, region, alternate_url)
       values ($1,$2,$3,$4)
       on conflict (url, lang, region) do update set alternate_url = excluded.alternate_url`,
      [
        clean(text(data.url), 500),
        clean(text(data.lang), 12),
        clean(text(data.region), 12),
        clean(text(data.alternateUrl), 500),
      ],
    );
    return { ok: true };
  });

// ── 26–30 Authority ─────────────────────────────────────────────────────

export const addBacklinkOpportunityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      domain: string;
      pageUrl?: string;
      opportunityType?: string;
      relevanceScore?: number;
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into backlink_opportunities (id, domain, page_url, opportunity_type, relevance_score, notes)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        id,
        clean(text(data.domain), 120),
        clean(text(data.pageUrl), 500),
        clean(text(data.opportunityType) || "mention", 40),
        Math.max(0, Math.min(100, num(data.relevanceScore) || 50)),
        clean(text(data.notes), 500),
      ],
    );
    return { id };
  });

export const publishOriginalDataReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: { title: string; summary?: string; bodyMd: string; data?: Record<string, any>; publish?: boolean }) =>
      d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const title = clean(text(data.title), 200);
    const body = text(data.bodyMd);
    if (body.length < 300) throw new Error("Original-data reports need substantial unique analysis.");
    const slug = slugify(title);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into original_data_reports (id, slug, title, summary, body_md, data_json, published_at)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (slug) do update set title = excluded.title, body_md = excluded.body_md, data_json = excluded.data_json, published_at = excluded.published_at`,
      [
        id,
        slug,
        title,
        clean(text(data.summary), 400),
        body,
        JSON.stringify(data.data || {}),
        data.publish !== false ? new Date().toISOString() : null,
      ],
    );
    if (data.publish !== false) {
      await enqueueUrlChange(`${publicOrigin()}/reports/${slug}`, "create", "report", id);
    }
    return { id, slug };
  });

export const flagReviewSignalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      reviewId?: string;
      entityType?: string;
      entityId?: string;
      signal: string;
      action?: string;
      detail?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into review_moderation_events (review_id, entity_type, entity_id, signal, action, detail)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        clean(text(data.reviewId), 64),
        clean(text(data.entityType) || "service", 40),
        clean(text(data.entityId), 64),
        clean(text(data.signal), 40),
        clean(text(data.action) || "flagged", 20),
        clean(text(data.detail), 500),
      ],
    );
    return { ok: true };
  });

export const recordBrokenBacklinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { brokenPath: string; externalUrl?: string; suggestedUrl?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into broken_backlink_targets (external_url, broken_path, suggested_url)
       values ($1,$2,$3)`,
      [
        clean(text(data.externalUrl), 500),
        clean(text(data.brokenPath), 500),
        clean(text(data.suggestedUrl), 500),
      ],
    );
    return { ok: true };
  });

// ── 31–35 SEO-to-revenue ────────────────────────────────────────────────

export const recordSeoRevenueFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      landingUrl: string;
      queryGroup?: string;
      registrations?: number;
      enquiries?: number;
      subscriptions?: number;
      purchases?: number;
      revenueCents?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `insert into seo_revenue_attribution
         (landing_url, query_group, registrations, enquiries, subscriptions, purchases, revenue_cents)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        clean(text(data.landingUrl), 500),
        clean(text(data.queryGroup), 120),
        num(data.registrations),
        num(data.enquiries),
        num(data.subscriptions),
        num(data.purchases),
        num(data.revenueCents),
      ],
    );
    return { ok: true };
  });

export const prioritizeHighIntentPagesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    // Rank by demand (search events) * conversion proxy (enquiries from seo_revenue)
    try {
      await q(`
        insert into high_intent_pages (url, intent_score, demand_score, conversion_rate, priority_rank, updated_at)
        select landing_url,
               least(100, (sum(enquiries) + sum(purchases) * 3 + sum(subscriptions) * 2)::int),
               least(100, sum(enquiries + purchases + subscriptions)::int),
               case when sum(registrations + enquiries) > 0
                 then sum(purchases + subscriptions)::float / nullif(sum(registrations + enquiries),0)
                 else 0 end,
               100,
               now()
        from seo_revenue_attribution
        where period_end > current_date - 30
        group by landing_url
        on conflict (url) do update set
          intent_score = excluded.intent_score,
          demand_score = excluded.demand_score,
          conversion_rate = excluded.conversion_rate,
          updated_at = now()
      `);
    } catch {
      /* */
    }
    const pages = await q(
      `select * from high_intent_pages order by intent_score desc, demand_score desc limit 100`,
    );
    return { pages };
  });

export const recordOrganicRetentionFn = createServerFn({ method: "POST" })
  .validator((d: { action: string; url?: string; sessionKey?: string; userId?: string }) => d)
  .handler(async ({ data }) => {
    const action = clean(text(data.action), 40);
    if (!["save", "share", "follow", "alert_subscribe", "return"].includes(action)) {
      throw new Error("Invalid action");
    }
    await q(
      `insert into organic_retention_events (user_id, session_key, action, url)
       values ($1,$2,$3,$4)`,
      [
        clean(text(data.userId), 64),
        clean(text(data.sessionKey), 64),
        action,
        clean(text(data.url), 500),
      ],
    );
    return { ok: true };
  });

export const recordFunnelStepFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      landingUrl: string;
      step: string;
      device?: string;
      geo?: string;
      source?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const step = clean(text(data.step), 20);
    if (!["land", "engage", "enquiry", "convert", "abandon"].includes(step)) {
      throw new Error("Invalid step");
    }
    await q(
      `insert into landing_conversion_funnel (landing_url, device, geo, source, step, sessions, day)
       values ($1,$2,$3,$4,$5,1,current_date)
       on conflict (landing_url, device, geo, source, step, day) do update set
         sessions = landing_conversion_funnel.sessions + 1`,
      [
        clean(text(data.landingUrl), 500),
        clean(text(data.device) || "unknown", 20),
        clean(text(data.geo), 40),
        clean(text(data.source) || "organic", 40),
        step,
      ],
    );
    return { ok: true };
  });

export const recordTrafficQualityFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      signal: string;
      userAgent?: string;
      ip?: string;
      url?: string;
      block?: boolean;
    }) => d,
  )
  .handler(async ({ data }) => {
    const signal = clean(text(data.signal), 40);
    const allowed = ["bot", "spam_form", "click_fraud", "fake_referral", "suspicious_provider"];
    if (!allowed.includes(signal)) throw new Error("Invalid signal");
    // Never mark verified search crawlers as abuse
    const bot = detectBot(text(data.userAgent));
    if (["googlebot", "bingbot", "yandex", "duckduckbot"].includes(bot) && signal === "bot") {
      return { ok: true, skipped: "search_crawler" };
    }
    const ipHash = text(data.ip)
      ? createHash("sha256").update(text(data.ip)).digest("hex").slice(0, 32)
      : "";
    await q(
      `insert into traffic_quality_signals (ip_hash, user_agent, signal, url, blocked)
       values ($1,$2,$3,$4,$5)`,
      [
        ipHash,
        clean(text(data.userAgent), 300),
        signal,
        clean(text(data.url), 500),
        !!data.block,
      ],
    );
    return { ok: true };
  });

export const seoRevenueDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const byLanding = await q(
      `select landing_url,
              sum(registrations)::int as registrations,
              sum(enquiries)::int as enquiries,
              sum(revenue_cents)::int as revenue_cents
       from seo_revenue_attribution
       where period_end > current_date - 30
       group by landing_url
       order by revenue_cents desc
       limit 50`,
    );
    const funnel = await q(
      `select step, sum(sessions)::int as sessions
       from landing_conversion_funnel
       where day > current_date - 14
       group by step`,
    );
    const highIntent = await q(
      `select * from high_intent_pages order by intent_score desc limit 30`,
    );
    return { byLanding, funnel, highIntent };
  });

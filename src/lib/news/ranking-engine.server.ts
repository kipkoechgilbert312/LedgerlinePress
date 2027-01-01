/**
 * LedgerlinePress Content Discovery & Ranking Engine
 *
 * SCOPE: homepage visibility & discovery only.
 * Earnings, payouts, and reward eligibility use separate systems and are never
 * written or adjusted by this module.
 *
 * Features:
 * - 130 ranking methods (ranking-methods.catalog)
 * - Admin weights, exclusions, featured placements
 * - Cross-section rotation / dedupe
 * - New-content discovery boost
 * - Personalization when reader context is available
 * - Short-TTL in-memory cache for homepage performance
 * - Rank explanations for admin analytics
 */
import rankingCatalog from "./ranking-methods.catalog";
import { getSql } from "@/lib/db";

const LIVE =
  "a.status in ('published','live') and coalesce(a.published_at, a.created_at) is not null";

/** Ranking is display-only — never touches earnings tables */
export const RANKING_SEPARATE_FROM_EARNINGS = true as const;

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

export type RankingWeights = {
  engagement: number;
  readingQuality: number;
  freshness: number;
  sharing: number;
  editorialQuality: number;
  personalRelevance: number;
  communityImpact: number;
  usefulness: number;
};

export const DEFAULT_RANKING_WEIGHTS: RankingWeights = {
  engagement: 0.25,
  readingQuality: 0.2,
  freshness: 0.15,
  sharing: 0.1,
  editorialQuality: 0.1,
  personalRelevance: 0.1,
  communityImpact: 0.05,
  usefulness: 0.05,
};

export type RankingSettings = {
  weights: RankingWeights;
  /** Article IDs or slugs excluded from organic ranking */
  excludedIds: string[];
  excludedSlugs: string[];
  /** Featured placements: forced into eligible automatic slots */
  featuredIds: string[];
  featuredSlugs: string[];
  /** Max times one story may appear across homepage sections (rotation) */
  maxHomepageAppearances: number;
  /** Hours during which new quality work gets a discovery boost */
  newContentBoostHours: number;
  newContentBoostFactor: number;
  enabled: boolean;
};

export const DEFAULT_RANKING_SETTINGS: RankingSettings = {
  weights: { ...DEFAULT_RANKING_WEIGHTS },
  excludedIds: [],
  excludedSlugs: [],
  featuredIds: [],
  featuredSlugs: [],
  maxHomepageAppearances: 2,
  newContentBoostHours: 48,
  newContentBoostFactor: 1.35,
  enabled: true,
};

export type RankingMethod = {
  key: string;
  title: string;
  group: string;
  contentTypes: string[];
  window: string;
  signal: string;
  description: string;
};

export type RankedItem = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  category: string;
  imageUrl?: string;
  photos?: any[];
  views: number;
  likes: number;
  shares: number;
  comments: number;
  publishedOn?: string | null;
  authorName?: string;
  authorId?: string;
  rankingScore?: number;
  rankingMethod?: string;
  rankingReasons?: string[];
  isFeaturedPlacement?: boolean;
  isNewBoost?: boolean;
};

export type ReaderContext = {
  userId?: string;
  categories?: string[];
  authorIds?: string[];
  readSlugs?: string[];
  locationHint?: string;
};

// --- short TTL cache (performance) ---
type CacheEntry = { at: number; data: any };
const memCache = new Map<string, CacheEntry>();
const CACHE_FRESH_MS = 25_000;

function cacheGet<T>(key: string): T | null {
  const e = memCache.get(key);
  if (!e) return null;
  if (Date.now() - e.at > CACHE_FRESH_MS) {
    memCache.delete(key);
    return null;
  }
  return e.data as T;
}
function cacheSet(key: string, data: any) {
  memCache.set(key, { at: Date.now(), data });
  if (memCache.size > 200) {
    const first = memCache.keys().next().value;
    if (first) memCache.delete(first);
  }
}

export function listRankingMethods(): RankingMethod[] {
  return (rankingCatalog as any).methods as RankingMethod[];
}

export function getRankingMethod(key: string): RankingMethod | undefined {
  return listRankingMethods().find((m) => m.key === key);
}

export async function ensureRankingSchema() {
  await q(`
    create table if not exists ranking_engine_settings (
      id text primary key default 'default',
      weights jsonb not null default '{}'::jsonb,
      method_overrides jsonb not null default '{}'::jsonb,
      excluded_ids jsonb not null default '[]'::jsonb,
      excluded_slugs jsonb not null default '[]'::jsonb,
      featured_ids jsonb not null default '[]'::jsonb,
      featured_slugs jsonb not null default '[]'::jsonb,
      max_homepage_appearances int not null default 2,
      new_content_boost_hours int not null default 48,
      new_content_boost_factor numeric not null default 1.35,
      enabled boolean not null default true,
      updated_by text,
      updated_at timestamptz not null default now()
    )
  `).catch(() => null);
  // additive columns for older installs
  for (const col of [
    `alter table ranking_engine_settings add column if not exists excluded_ids jsonb not null default '[]'::jsonb`,
    `alter table ranking_engine_settings add column if not exists excluded_slugs jsonb not null default '[]'::jsonb`,
    `alter table ranking_engine_settings add column if not exists featured_ids jsonb not null default '[]'::jsonb`,
    `alter table ranking_engine_settings add column if not exists featured_slugs jsonb not null default '[]'::jsonb`,
    `alter table ranking_engine_settings add column if not exists max_homepage_appearances int not null default 2`,
    `alter table ranking_engine_settings add column if not exists new_content_boost_hours int not null default 48`,
    `alter table ranking_engine_settings add column if not exists new_content_boost_factor numeric not null default 1.35`,
  ]) {
    await q(col).catch(() => null);
  }
  await q(
    `insert into ranking_engine_settings (id, weights)
     values ('default', $1::jsonb)
     on conflict (id) do nothing`,
    [JSON.stringify(DEFAULT_RANKING_WEIGHTS)],
  ).catch(() => null);

  await q(`
    create table if not exists ranking_analytics_snapshots (
      id text primary key,
      method_key text not null,
      payload jsonb not null default '{}'::jsonb,
      created_at timestamptz not null default now()
    )
  `).catch(() => null);
}

function asStringArray(v: any): string[] {
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      if (Array.isArray(p)) return p.map(String).filter(Boolean);
    } catch {
      return v
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function normalizeWeights(raw: any): RankingWeights {
  const w = { ...DEFAULT_RANKING_WEIGHTS, ...(raw || {}) };
  const keys = Object.keys(DEFAULT_RANKING_WEIGHTS) as (keyof RankingWeights)[];
  let sum = 0;
  for (const k of keys) {
    const n = Number(w[k]);
    w[k] = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : DEFAULT_RANKING_WEIGHTS[k];
    sum += w[k];
  }
  if (sum > 0 && Math.abs(sum - 1) > 0.01) {
    for (const k of keys) w[k] = w[k] / sum;
  }
  return w as RankingWeights;
}

export async function getRankingSettings(): Promise<RankingSettings> {
  await ensureRankingSchema();
  const cached = cacheGet<RankingSettings>("settings");
  if (cached) return cached;
  const rows = await q(`select * from ranking_engine_settings where id = 'default' limit 1`);
  const r = rows[0] || {};
  const settings: RankingSettings = {
    weights: normalizeWeights(r.weights),
    excludedIds: asStringArray(r.excluded_ids),
    excludedSlugs: asStringArray(r.excluded_slugs),
    featuredIds: asStringArray(r.featured_ids),
    featuredSlugs: asStringArray(r.featured_slugs),
    maxHomepageAppearances: Math.max(1, Math.min(6, Number(r.max_homepage_appearances) || 2)),
    newContentBoostHours: Math.max(1, Math.min(168, Number(r.new_content_boost_hours) || 48)),
    newContentBoostFactor: Math.max(1, Math.min(3, Number(r.new_content_boost_factor) || 1.35)),
    enabled: r.enabled !== false && r.enabled !== "f",
  };
  cacheSet("settings", settings);
  return settings;
}

export async function getRankingWeights(): Promise<RankingWeights> {
  return (await getRankingSettings()).weights;
}

export async function saveRankingSettings(
  patch: Partial<RankingSettings> & { weights?: Partial<RankingWeights> },
  actorId?: string,
) {
  await ensureRankingSchema();
  const cur = await getRankingSettings();
  const next: RankingSettings = {
    weights: normalizeWeights({ ...cur.weights, ...(patch.weights || {}) }),
    excludedIds: patch.excludedIds != null ? asStringArray(patch.excludedIds) : cur.excludedIds,
    excludedSlugs: patch.excludedSlugs != null ? asStringArray(patch.excludedSlugs) : cur.excludedSlugs,
    featuredIds: patch.featuredIds != null ? asStringArray(patch.featuredIds) : cur.featuredIds,
    featuredSlugs: patch.featuredSlugs != null ? asStringArray(patch.featuredSlugs) : cur.featuredSlugs,
    maxHomepageAppearances:
      patch.maxHomepageAppearances != null
        ? Math.max(1, Math.min(6, Number(patch.maxHomepageAppearances)))
        : cur.maxHomepageAppearances,
    newContentBoostHours:
      patch.newContentBoostHours != null
        ? Math.max(1, Math.min(168, Number(patch.newContentBoostHours)))
        : cur.newContentBoostHours,
    newContentBoostFactor:
      patch.newContentBoostFactor != null
        ? Math.max(1, Math.min(3, Number(patch.newContentBoostFactor)))
        : cur.newContentBoostFactor,
    enabled: patch.enabled != null ? !!patch.enabled : cur.enabled,
  };
  await q(
    `insert into ranking_engine_settings (
       id, weights, excluded_ids, excluded_slugs, featured_ids, featured_slugs,
       max_homepage_appearances, new_content_boost_hours, new_content_boost_factor, enabled, updated_by, updated_at
     ) values (
       'default', $1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7, $8, $9, $10, now()
     )
     on conflict (id) do update set
       weights = excluded.weights,
       excluded_ids = excluded.excluded_ids,
       excluded_slugs = excluded.excluded_slugs,
       featured_ids = excluded.featured_ids,
       featured_slugs = excluded.featured_slugs,
       max_homepage_appearances = excluded.max_homepage_appearances,
       new_content_boost_hours = excluded.new_content_boost_hours,
       new_content_boost_factor = excluded.new_content_boost_factor,
       enabled = excluded.enabled,
       updated_by = excluded.updated_by,
       updated_at = now()`,
    [
      JSON.stringify(next.weights),
      JSON.stringify(next.excludedIds),
      JSON.stringify(next.excludedSlugs),
      JSON.stringify(next.featuredIds),
      JSON.stringify(next.featuredSlugs),
      next.maxHomepageAppearances,
      next.newContentBoostHours,
      next.newContentBoostFactor,
      next.enabled,
      actorId || null,
    ],
  );
  memCache.clear();
  return next;
}

export async function saveRankingWeights(weights: Partial<RankingWeights>, actorId?: string) {
  return (await saveRankingSettings({ weights: weights as RankingWeights }, actorId)).weights;
}

function windowInterval(win: string): string {
  switch (win) {
    case "hour":
      return "1 hour";
    case "day":
      return "24 hours";
    case "week":
      return "7 days";
    case "month":
      return "30 days";
    default:
      return "365 days";
  }
}

function storyCard(r: any, extra?: Partial<RankedItem>): RankedItem {
  const photos = Array.isArray(r.photos)
    ? r.photos
    : (() => {
        try {
          return JSON.parse(String(r.photos || "[]"));
        } catch {
          return [];
        }
      })();
  const img =
    r.share_image ||
    r.shareImage ||
    r.image_url ||
    r.imageUrl ||
    (typeof photos[0] === "string" ? photos[0] : photos[0]?.url) ||
    "";
  return {
    id: String(r.id),
    slug: String(r.slug || ""),
    title: String(r.title || ""),
    dek: String(r.dek || r.summary || ""),
    category: String(r.category || ""),
    imageUrl: img || undefined,
    photos,
    views: Number(r.views || 0),
    likes: Number(r.likes || r.like_count || 0),
    shares: Number(r.shares || r.share_count || 0),
    comments: Number(r.comments || r.comments_count || r.comment_count || 0),
    publishedOn: r.published_at || r.publishedOn || null,
    authorName: r.author_name || r.authorName || undefined,
    authorId: r.author_id || r.authorId || undefined,
    rankingScore: r.ranking_score != null ? Number(r.ranking_score) : undefined,
    rankingMethod: r.ranking_method || undefined,
    rankingReasons: r.ranking_reasons || undefined,
    ...extra,
  };
}

function buildReasons(r: any, methodKey: string, settings: RankingSettings): string[] {
  const reasons: string[] = [];
  reasons.push(`Method: ${methodKey}`);
  if (Number(r.views || 0) > 0) reasons.push(`Views ${Number(r.views || 0)}`);
  if (Number(r.likes || 0) > 0) reasons.push(`Likes ${Number(r.likes || 0)}`);
  if (Number(r.shares || 0) > 0) reasons.push(`Shares ${Number(r.shares || 0)}`);
  if (Number(r.comments || 0) > 0) reasons.push(`Comments ${Number(r.comments || 0)}`);
  if (r.featured) reasons.push("Editor featured flag");
  if (r.is_breaking) reasons.push("Breaking flag");
  if (r.is_investigation) reasons.push("Investigation flag");
  if (r.is_exclusive) reasons.push("Exclusive flag");
  if (r.isNewBoost) reasons.push(`New-content boost (${settings.newContentBoostHours}h)`);
  if (r.isFeaturedPlacement) reasons.push("Admin featured placement");
  if (r.personalBoost) reasons.push("Matched reader interests");
  if (r.ranking_score != null) reasons.push(`Score ${Number(r.ranking_score).toFixed(3)}`);
  return reasons;
}

/**
 * Rank articles for a method. Applies exclusions, featured placements,
 * new-content boost, optional personalization, and returns score reasons.
 */
export async function rankByMethod(
  methodKey: string,
  opts?: {
    limit?: number;
    excludeIds?: string[];
    category?: string;
    reader?: ReaderContext;
    forHomepage?: boolean;
  },
): Promise<RankedItem[]> {
  const settings = await getRankingSettings();
  if (!settings.enabled) return [];

  const method = getRankingMethod(methodKey);
  const limit = Math.min(Math.max(opts?.limit || 8, 1), 40);
  const exclude = new Set(
    [...(opts?.excludeIds || []), ...settings.excludedIds].filter(Boolean).map(String),
  );
  const excludeSlugs = new Set(settings.excludedSlugs.map((s) => s.toLowerCase()));

  const cacheKey = `rank:${methodKey}:${limit}:${[...exclude].slice(0, 20).join(",")}:${opts?.category || ""}:${opts?.reader?.userId || "anon"}`;
  const hit = cacheGet<RankedItem[]>(cacheKey);
  if (hit) return hit;

  const exclList = [...exclude].slice(0, 50);
  const exclSql = exclList.length
    ? `and a.id not in (${exclList.map((_, i) => `$${i + 2}`).join(",")})`
    : "";
  const params: unknown[] = [Math.max(limit * 3, 24), ...exclList]; // over-fetch for rotation/filter

  if (excludeSlugs.size) {
    // filter in JS after fetch for simplicity
  }

  const win = method?.window || "week";
  const interval = windowInterval(win);
  let catSql = "";
  if (opts?.category) {
    catSql = ` and lower(coalesce(a.category,'')) = lower($${params.length + 1}) `;
    params.push(opts.category);
  }

  const w = settings.weights;
  const boostH = settings.newContentBoostHours;
  const boostF = settings.newContentBoostFactor;

  const scoreExpr = `
    (
      (${w.engagement} * ln(2 + coalesce(a.likes, a.like_count, 0) * 2 + coalesce(a.comments_count, a.comment_count, 0) * 2))
      + (${w.readingQuality} * ln(2 + coalesce(a.views, a.view_count, 0)))
      + (${w.sharing} * ln(2 + coalesce(a.shares, a.share_count, 0) * 3))
      + (${w.editorialQuality} * (
          coalesce(a.editorial_priority, 0) * 2.0
          + case when a.featured then 3.0 else 0 end
          + case when a.is_breaking then 2.5 else 0 end
          + case when a.is_investigation then 2.0 else 0 end
          + case when a.is_exclusive then 2.0 else 0 end
          + case when a.is_long_read then 1.5 else 0 end
        ))
      + (${w.freshness} * greatest(0, 72 - extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0) * 0.12)
      + (${w.communityImpact} * ln(2 + coalesce(a.comments_count, a.comment_count, 0)))
      + (${w.usefulness} * least(4.0, length(coalesce(a.dek, a.title, '')) / 40.0))
      + (${w.personalRelevance} * 0.5)
      /* new content discovery boost */
      * case when coalesce(a.published_at, a.created_at) > now() - interval '${boostH} hours'
             and coalesce(a.editorial_priority, 0) >= 0
        then ${boostF} else 1.0 end
      /* viral decay */
      * (1.0 / (1.0 + greatest(0, extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/86400.0 - 3.0) * 0.08))
    )
  `;

  let orderSql = `${scoreExpr} desc`;
  const signal = method?.signal || "discovery";
  if (signal === "freshness") orderSql = `coalesce(a.published_at, a.created_at) desc`;
  else if (methodKey.includes("most-read") || methodKey.includes("most-viewed"))
    orderSql = `coalesce(a.views, a.view_count, 0) desc`;
  else if (methodKey.includes("most-shared")) orderSql = `coalesce(a.shares, a.share_count, 0) desc`;
  else if (methodKey.includes("most-liked")) orderSql = `coalesce(a.likes, a.like_count, 0) desc`;
  else if (methodKey.includes("comment") || methodKey.includes("discussed"))
    orderSql = `coalesce(a.comments_count, a.comment_count, 0) desc`;
  else if (signal === "trending" || methodKey.includes("trending") || methodKey.includes("viral"))
    orderSql = `(coalesce(a.views, a.view_count, 0)::float / greatest(extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0, 1)) desc`;
  else if (signal === "discovery" || methodKey.includes("hidden") || methodKey.includes("underrated"))
    orderSql = `(${scoreExpr} / ln(3 + coalesce(a.views, a.view_count, 0))) desc`;

  const timeSql =
    win === "all" ? "" : ` and coalesce(a.published_at, a.created_at) > now() - interval '${interval}' `;

  const rows = await q(
    `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
            a.featured, a.is_breaking, a.is_investigation, a.is_exclusive, a.is_long_read,
            a.editorial_priority, a.author_id,
            coalesce(a.views, a.view_count, 0)::int as views,
            coalesce(a.likes, a.like_count, 0)::int as likes,
            coalesce(a.shares, a.share_count, 0)::int as shares,
            coalesce(a.comments_count, a.comment_count, 0)::int as comments,
            coalesce(a.published_at, a.created_at) as published_at,
            ${scoreExpr} as ranking_score,
            case when coalesce(a.published_at, a.created_at) > now() - interval '${boostH} hours' then true else false end as is_new_boost
     from articles a
     where ${LIVE}
       ${timeSql}
       ${exclSql}
       ${catSql}
     order by ${orderSql}
     limit $1`,
    params,
  ).catch(() => []);

  let items = (rows || [])
    .filter((r: any) => !excludeSlugs.has(String(r.slug || "").toLowerCase()))
    .map((r: any) => {
      const isNewBoost = !!r.is_new_boost;
      const card = storyCard(
        { ...r, ranking_method: methodKey },
        { isNewBoost, rankingReasons: [] },
      );
      card.rankingReasons = buildReasons({ ...r, isNewBoost }, methodKey, settings);
      return card;
    });

  // Featured placements (admin) — prepend when present and not excluded
  if (settings.featuredIds.length || settings.featuredSlugs.length) {
    const featRows = await q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.likes, a.like_count, 0)::int as likes,
              coalesce(a.shares, a.share_count, 0)::int as shares,
              coalesce(a.comments_count, a.comment_count, 0)::int as comments,
              coalesce(a.published_at, a.created_at) as published_at
       from articles a
       where ${LIVE}
         and (
           a.id = any($1::text[])
           or lower(a.slug) = any($2::text[])
         )
       limit 12`,
      [settings.featuredIds, settings.featuredSlugs.map((s) => s.toLowerCase())],
    ).catch(() => []);
    const featured = (featRows || [])
      .filter((r: any) => !exclude.has(String(r.id)) && !excludeSlugs.has(String(r.slug || "").toLowerCase()))
      .map((r: any) =>
        storyCard(
          { ...r, ranking_method: methodKey, ranking_score: 9999 },
          {
            isFeaturedPlacement: true,
            rankingReasons: buildReasons({ ...r, isFeaturedPlacement: true }, methodKey, settings),
          },
        ),
      );
    const featIds = new Set(featured.map((f) => f.id));
    items = [...featured, ...items.filter((i) => !featIds.has(i.id))];
  }

  // Personalization boost
  const reader = opts?.reader;
  if (reader && (reader.categories?.length || reader.authorIds?.length)) {
    const cats = new Set((reader.categories || []).map((c) => c.toLowerCase()));
    const authors = new Set((reader.authorIds || []).map(String));
    const read = new Set((reader.readSlugs || []).map((s) => s.toLowerCase()));
    items = items
      .map((it) => {
        let personalBoost = 0;
        const reasons = [...(it.rankingReasons || [])];
        if (cats.has(String(it.category || "").toLowerCase())) {
          personalBoost += 0.15;
          reasons.push("Favourite category match");
        }
        if (it.authorId && authors.has(String(it.authorId))) {
          personalBoost += 0.2;
          reasons.push("Followed author");
        }
        if (read.has(String(it.slug || "").toLowerCase())) {
          personalBoost -= 0.5; // already read
          reasons.push("Already read (downranked)");
        }
        return {
          ...it,
          rankingScore: (it.rankingScore || 0) * (1 + personalBoost),
          rankingReasons: reasons,
        };
      })
      .sort((a, b) => (b.rankingScore || 0) - (a.rankingScore || 0));
  }

  // Diversity: soft category rotation in result set
  const out: RankedItem[] = [];
  const catCount = new Map<string, number>();
  for (const it of items) {
    if (out.length >= limit) break;
    const cat = String(it.category || "general").toLowerCase();
    const n = catCount.get(cat) || 0;
    if (n >= Math.max(2, Math.ceil(limit / 3)) && out.length + 1 < limit) {
      continue; // skip to keep category diversity
    }
    catCount.set(cat, n + 1);
    out.push(it);
  }
  // fill remaining if diversity filter was too strict
  if (out.length < limit) {
    const have = new Set(out.map((o) => o.id));
    for (const it of items) {
      if (out.length >= limit) break;
      if (have.has(it.id)) continue;
      out.push(it);
    }
  }

  cacheSet(cacheKey, out);
  return out;
}

/** Apply homepage rotation: track appearance counts across sections */
export function applyHomepageRotation(
  items: RankedItem[],
  appearanceCounts: Map<string, number>,
  maxAppearances: number,
): RankedItem[] {
  const result: RankedItem[] = [];
  for (const it of items) {
    const n = appearanceCounts.get(it.id) || 0;
    if (n >= maxAppearances) continue;
    result.push(it);
    appearanceCounts.set(it.id, n + 1);
  }
  return result;
}

export function selectionModeToMethod(mode: string, sectionSlug?: string): string {
  const slug = String(sectionSlug || "");
  if (slug && getRankingMethod(slug)) return slug;
  const m = String(mode || "automatic");
  if (m === "popularity") return "most-read";
  if (m === "trending") return "trending-today";
  if (m === "engagement") return "most-engaging";
  if (m === "freshness") return "just-published";
  if (m === "editorial") return "editors-picks";
  if (m === "hybrid" || m === "automatic" || m === "ai" || m === "ai-assisted")
    return "todays-essential-reading";
  return "todays-essential-reading";
}

export async function rankForEditorialSection(
  selectionMode: string,
  sectionSlug: string,
  limit: number,
  excludeIds: string[],
  reader?: ReaderContext,
) {
  const methodKey = selectionModeToMethod(selectionMode, sectionSlug);
  return rankByMethod(methodKey, {
    limit,
    excludeIds,
    reader,
    forHomepage: true,
  });
}

/** Admin analytics: top items + reasons for a method */
export async function getRankingAnalytics(methodKey: string, limit = 15) {
  const items = await rankByMethod(methodKey, { limit });
  const settings = await getRankingSettings();
  return {
    method: getRankingMethod(methodKey) || { key: methodKey },
    weights: settings.weights,
    separateFromEarnings: RANKING_SEPARATE_FROM_EARNINGS,
    generatedAt: new Date().toISOString(),
    items: items.map((it, i) => ({
      rank: i + 1,
      id: it.id,
      slug: it.slug,
      title: it.title,
      score: it.rankingScore,
      reasons: it.rankingReasons || [],
      isFeaturedPlacement: !!it.isFeaturedPlacement,
      isNewBoost: !!it.isNewBoost,
    })),
  };
}

export function rankingEngineMeta() {
  return {
    version: (rankingCatalog as any).version,
    methodCount: listRankingMethods().length,
    defaultWeights: DEFAULT_RANKING_WEIGHTS,
    rules: (rankingCatalog as any).rules,
    groups: [...new Set(listRankingMethods().map((m) => m.group))],
    separateFromEarnings: RANKING_SEPARATE_FROM_EARNINGS,
    features: {
      contentRotation: true,
      newContentDiscovery: true,
      personalization: true,
      adminWeights: true,
      adminExclusions: true,
      featuredPlacements: true,
      performanceCache: true,
      rankAnalytics: true,
      earningsSeparated: true,
    },
  };
}

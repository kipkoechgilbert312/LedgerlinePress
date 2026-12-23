/**
 * LedgerlinePress Content Discovery & Ranking Engine
 * -------------------------------------------------
 * Central scoring for homepage and discovery surfaces.
 * - 70+ ranking method keys (see ranking-methods.catalog.json)
 * - Admin-configurable overall weights
 * - Separate signals for articles, jobs, events, recipes, hope
 * - Time windows + viral decay + diversity / dedupe helpers
 * - Automatic section population via editorial selection modes
 */
import rankingCatalog from "./ranking-methods.catalog";
import { getSql } from "@/lib/db";

const LIVE =
  "a.status in ('published','live') and coalesce(a.published_at, a.created_at) is not null";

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

export type RankingMethod = {
  key: string;
  title: string;
  group: string;
  contentTypes: string[];
  window: string;
  signal: string;
  description: string;
};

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
      enabled boolean not null default true,
      updated_by text,
      updated_at timestamptz not null default now()
    )
  `).catch(() => null);
  await q(`
    insert into ranking_engine_settings (id, weights)
    values ('default', $1::jsonb)
    on conflict (id) do nothing
  `, [JSON.stringify(DEFAULT_RANKING_WEIGHTS)]).catch(() => null);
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

export async function getRankingWeights(): Promise<RankingWeights> {
  await ensureRankingSchema();
  const rows = await q(`select weights from ranking_engine_settings where id = 'default' limit 1`);
  return normalizeWeights(rows[0]?.weights);
}

export async function saveRankingWeights(weights: Partial<RankingWeights>, actorId?: string) {
  await ensureRankingSchema();
  const next = normalizeWeights({ ...(await getRankingWeights()), ...weights });
  await q(
    `insert into ranking_engine_settings (id, weights, updated_by, updated_at)
     values ('default', $1::jsonb, $2, now())
     on conflict (id) do update set weights = excluded.weights, updated_by = excluded.updated_by, updated_at = now()`,
    [JSON.stringify(next), actorId || null],
  );
  return next;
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

function storyCard(r: any) {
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
    rankingScore: r.ranking_score != null ? Number(r.ranking_score) : undefined,
    rankingMethod: r.ranking_method || undefined,
  };
}

/**
 * Rank articles for a method key. Uses time windows, viral decay, and weighted discovery score.
 */
export async function rankByMethod(
  methodKey: string,
  opts?: { limit?: number; excludeIds?: string[]; category?: string },
): Promise<any[]> {
  const method = getRankingMethod(methodKey);
  const limit = Math.min(Math.max(opts?.limit || 8, 1), 40);
  const exclude = (opts?.excludeIds || []).filter(Boolean).slice(0, 50);
  const exclSql = exclude.length
    ? `and a.id not in (${exclude.map((_, i) => `$${i + 2}`).join(",")})`
    : "";
  const params: unknown[] = [limit, ...exclude];
  const win = method?.window || "week";
  const interval = windowInterval(win);
  const cat = opts?.category || "";

  // Module / category filters for content-specific methods
  let catSql = "";
  if (cat) {
    catSql = ` and lower(coalesce(a.category,'')) = lower($${params.length + 1}) `;
    params.push(cat);
  } else if (method?.key.includes("entertainment")) {
    catSql = ` and lower(coalesce(a.category,'')) similar to '%(entertain|celebrity|culture)%' `;
  } else if (method?.key.includes("business")) {
    catSql = ` and lower(coalesce(a.category,'')) similar to '%(business|economy|market)%' `;
  } else if (method?.key.includes("sport")) {
    catSql = ` and lower(coalesce(a.category,'')) similar to '%(sport|football)%' `;
  } else if (method?.key.includes("politic")) {
    catSql = ` and lower(coalesce(a.category,'')) like '%politic%' `;
  } else if (method?.key.includes("world")) {
    catSql = ` and lower(coalesce(a.category,'')) like '%world%' `;
  } else if (method?.key.includes("technolog")) {
    catSql = ` and lower(coalesce(a.category,'')) similar to '%(tech|science)%' `;
  } else if (method?.key.includes("local") || method?.key.includes("community")) {
    catSql = ` and lower(coalesce(a.category,'')) similar to '%(local|community)%' `;
  }

  const signal = method?.signal || "discovery";
  const weights = await getRankingWeights();

  // Build weighted discovery_score expression from admin weights
  const w = weights;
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
      /* viral decay: older high-view items lose dominance outside their window */
      * (1.0 / (1.0 + greatest(0, extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/86400.0 - 3.0) * 0.08))
    )
  `;

  let orderSql = `${scoreExpr} desc`;
  if (signal === "freshness") {
    orderSql = `coalesce(a.published_at, a.created_at) desc`;
  } else if (signal === "popularity" || methodKey.includes("most-read") || methodKey.includes("most-viewed") || methodKey.includes("most-visited")) {
    orderSql = `coalesce(a.views, a.view_count, 0) desc, coalesce(a.published_at, a.created_at) desc`;
  } else if (methodKey.includes("most-shared") || methodKey.includes("reposted")) {
    orderSql = `coalesce(a.shares, a.share_count, 0) desc`;
  } else if (methodKey.includes("most-liked")) {
    orderSql = `coalesce(a.likes, a.like_count, 0) desc`;
  } else if (methodKey.includes("comment") || methodKey.includes("discussed")) {
    orderSql = `coalesce(a.comments_count, a.comment_count, 0) desc`;
  } else if (signal === "trending" || methodKey.includes("trending") || methodKey.includes("viral") || methodKey.includes("fastest") || methodKey.includes("surge")) {
    orderSql = `(coalesce(a.views, a.view_count, 0)::float / greatest(extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0, 1)) desc`;
  } else if (signal === "quality" || methodKey.includes("editor") || methodKey.includes("exclusive") || methodKey.includes("investigat")) {
    orderSql = `coalesce(a.editorial_priority, 0) desc, a.featured desc, ${scoreExpr} desc`;
  } else if (signal === "discovery" || methodKey.includes("hidden") || methodKey.includes("underrated") || methodKey.includes("overlooked")) {
    // High quality, lower exposure
    orderSql = `(${scoreExpr} / ln(3 + coalesce(a.views, a.view_count, 0))) desc`;
  }

  const timeSql =
    win === "all"
      ? ""
      : ` and coalesce(a.published_at, a.created_at) > now() - interval '${interval}' `;

  const rows = await q(
    `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
            coalesce(a.views, a.view_count, 0)::int as views,
            coalesce(a.likes, a.like_count, 0)::int as likes,
            coalesce(a.shares, a.share_count, 0)::int as shares,
            coalesce(a.comments_count, a.comment_count, 0)::int as comments,
            coalesce(a.published_at, a.created_at) as published_at,
            ${scoreExpr} as ranking_score
     from articles a
     where ${LIVE}
       ${timeSql}
       ${exclSql}
       ${catSql}
     order by ${orderSql}
     limit $1`,
    params,
  ).catch(() => []);

  return (rows || []).map((r: any) =>
    storyCard({ ...r, ranking_method: methodKey }),
  );
}

/**
 * Map editorial selection modes + section slugs onto ranking methods.
 */
export function selectionModeToMethod(mode: string, sectionSlug?: string): string {
  const slug = String(sectionSlug || "");
  if (slug && getRankingMethod(slug)) return slug;
  const m = String(mode || "automatic");
  if (m === "popularity") return "most-read";
  if (m === "trending") return "trending-today";
  if (m === "engagement") return "most-engaging";
  if (m === "freshness") return "just-published";
  if (m === "editorial") return "editors-picks";
  if (m === "hybrid" || m === "automatic" || m === "ai" || m === "ai-assisted") return "todays-essential-reading";
  return "todays-essential-reading";
}

export async function rankForEditorialSection(
  selectionMode: string,
  sectionSlug: string,
  limit: number,
  excludeIds: string[],
) {
  const methodKey = selectionModeToMethod(selectionMode, sectionSlug);
  return rankByMethod(methodKey, { limit, excludeIds });
}

export function rankingEngineMeta() {
  return {
    version: (rankingCatalog as any).version,
    methodCount: listRankingMethods().length,
    defaultWeights: DEFAULT_RANKING_WEIGHTS,
    rules: (rankingCatalog as any).rules,
    groups: [...new Set(listRankingMethods().map((m) => m.group))],
  };
}

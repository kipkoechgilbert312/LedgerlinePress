/**
 * Unified Content Discovery — adapters + cross-category recommendations + Discover feed.
 * Reuses distribution_settings / exposure where possible; pulls live from source modules
 * (articles, jobs, entertainment, community) without duplicating primary records.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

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

/** Canonical content types the discovery engine understands */
export type DiscoveryKind =
  | "article"
  | "job"
  | "entertainment"
  | "meme"
  | "joke"
  | "community"
  | "event"
  | "ad"
  | "poll";

export type DiscoveryCard = {
  id: string;
  kind: DiscoveryKind;
  sourceType: string;
  sourceId: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  href: string;
  category: string;
  tags: string[];
  authorName: string;
  publishedAt: string;
  engagement: number;
  sponsored: boolean;
  priority: number;
};

export type DiscoveryContext = {
  kind?: string;
  category?: string;
  tags?: string[];
  title?: string;
  keywords?: string;
  placement?: string;
  limit?: number;
  excludeIds?: string[];
  sort?: "for_you" | "latest" | "trending" | "discussed" | "recommended";
};

const DEFAULT_TYPE_WEIGHTS: Record<string, number> = {
  article: 25,
  job: 15,
  entertainment: 12,
  meme: 10,
  joke: 5,
  community: 8,
  event: 5,
  ad: 8,
  poll: 4,
  business: 8,
};

/** Ensure discovery config tables (extends distribution engine). */
export async function ensureDiscoverySchema() {
  await q(`
    create table if not exists discovery_settings (
      id int primary key default 1,
      mixed_enabled boolean not null default true,
      cross_category boolean not null default true,
      personalization boolean not null default true,
      trending_enabled boolean not null default true,
      fair_rotation boolean not null default true,
      exposure_tracking boolean not null default true,
      type_weights jsonb not null default '{}'::jsonb,
      diversity_max_same_type int not null default 2,
      diversity_max_same_author int not null default 2,
      placement_matrix jsonb not null default '{}'::jsonb,
      updated_at timestamptz not null default now()
    )
  `);
  await q(`insert into discovery_settings (id) values (1) on conflict (id) do nothing`);

  await q(`
    create table if not exists discovery_impressions (
      id text primary key,
      content_key text not null,
      placement text not null default '',
      viewer_key text not null default '',
      event_type text not null default 'impression',
      created_at timestamptz not null default now()
    )
  `);
  await q(`create index if not exists discovery_imp_content on discovery_impressions (content_key, created_at desc)`);
  await q(`create index if not exists discovery_imp_placement on discovery_impressions (placement, created_at desc)`);

  // Seed default placement matrix if empty
  const rows = await q(`select placement_matrix from discovery_settings where id = 1`);
  const matrix = rows[0]?.placement_matrix;
  if (!matrix || (typeof matrix === "object" && !Object.keys(matrix).length)) {
    const defaultMatrix = {
      story_after: ["article", "job", "entertainment", "meme", "ad"],
      job_detail: ["job", "article", "entertainment", "meme", "ad"],
      entertainment_detail: ["entertainment", "meme", "joke", "article", "ad"],
      discover_feed: ["article", "job", "entertainment", "meme", "joke", "community", "ad"],
      home_discover: ["article", "job", "entertainment", "meme", "ad"],
      search_related: ["article", "job", "entertainment"],
    };
    await q(`update discovery_settings set placement_matrix = $1::jsonb where id = 1`, [
      JSON.stringify(defaultMatrix),
    ]);
  }
  const tw = rows[0]?.type_weights;
  if (!tw || (typeof tw === "object" && !Object.keys(tw).length)) {
    await q(`update discovery_settings set type_weights = $1::jsonb where id = 1`, [
      JSON.stringify(DEFAULT_TYPE_WEIGHTS),
    ]);
  }
}

export async function getDiscoverySettings() {
  try {
    await ensureDiscoverySchema();
    const rows = await q(`select * from discovery_settings where id = 1`);
    const r = rows[0] || {};
    let typeWeights = DEFAULT_TYPE_WEIGHTS;
    let placementMatrix: Record<string, string[]> = {};
    try {
      typeWeights =
        typeof r.type_weights === "string"
          ? JSON.parse(r.type_weights)
          : r.type_weights && Object.keys(r.type_weights).length
            ? r.type_weights
            : DEFAULT_TYPE_WEIGHTS;
    } catch {
      typeWeights = DEFAULT_TYPE_WEIGHTS;
    }
    try {
      placementMatrix =
        typeof r.placement_matrix === "string"
          ? JSON.parse(r.placement_matrix)
          : r.placement_matrix || {};
    } catch {
      placementMatrix = {};
    }
    return {
      mixedEnabled: r.mixed_enabled == null ? true : flag(r.mixed_enabled),
      crossCategory: r.cross_category == null ? true : flag(r.cross_category),
      personalization: r.personalization == null ? true : flag(r.personalization),
      trendingEnabled: r.trending_enabled == null ? true : flag(r.trending_enabled),
      fairRotation: r.fair_rotation == null ? true : flag(r.fair_rotation),
      exposureTracking: r.exposure_tracking == null ? true : flag(r.exposure_tracking),
      typeWeights: { ...DEFAULT_TYPE_WEIGHTS, ...typeWeights },
      diversityMaxSameType: num(r.diversity_max_same_type) || 2,
      diversityMaxSameAuthor: num(r.diversity_max_same_author) || 2,
      placementMatrix,
    };
  } catch {
    return {
      mixedEnabled: true,
      crossCategory: true,
      personalization: true,
      trendingEnabled: true,
      fairRotation: true,
      exposureTracking: true,
      typeWeights: { ...DEFAULT_TYPE_WEIGHTS },
      diversityMaxSameType: 2,
      diversityMaxSameAuthor: 2,
      placementMatrix: {},
    };
  }
}

export async function adminSaveDiscoverySettings(data: any, context: any) {
  const userId = text((context as any)?.userId || (context as any)?.user?.id);
  if (!userId) throw new Error("Sign in required");
  const roles = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!["admin", "super_admin", "editor"].includes(text(roles[0]?.role))) throw new Error("Staff only");
  await ensureDiscoverySchema();
  await q(
    `update discovery_settings set
      mixed_enabled = coalesce($1, mixed_enabled),
      cross_category = coalesce($2, cross_category),
      personalization = coalesce($3, personalization),
      trending_enabled = coalesce($4, trending_enabled),
      fair_rotation = coalesce($5, fair_rotation),
      exposure_tracking = coalesce($6, exposure_tracking),
      type_weights = coalesce($7::jsonb, type_weights),
      diversity_max_same_type = coalesce($8, diversity_max_same_type),
      diversity_max_same_author = coalesce($9, diversity_max_same_author),
      placement_matrix = coalesce($10::jsonb, placement_matrix),
      updated_at = now()
    where id = 1`,
    [
      data.mixedEnabled == null ? null : !!data.mixedEnabled,
      data.crossCategory == null ? null : !!data.crossCategory,
      data.personalization == null ? null : !!data.personalization,
      data.trendingEnabled == null ? null : !!data.trendingEnabled,
      data.fairRotation == null ? null : !!data.fairRotation,
      data.exposureTracking == null ? null : !!data.exposureTracking,
      data.typeWeights ? JSON.stringify(data.typeWeights) : null,
      data.diversityMaxSameType == null ? null : num(data.diversityMaxSameType),
      data.diversityMaxSameAuthor == null ? null : num(data.diversityMaxSameAuthor),
      data.placementMatrix ? JSON.stringify(data.placementMatrix) : null,
    ],
  );
  return { ok: true };
}

// ─── Live adapters (no duplicate primary storage) ───────────────────────────

async function adaptArticles(limit: number, category?: string, keywords?: string): Promise<DiscoveryCard[]> {
  try {
    const params: unknown[] = [];
    let where = `a.status in ('approved','published')`;
    if (category) {
      params.push(category);
      where += ` and a.category = $${params.length}`;
    }
    if (keywords) {
      params.push(`%${keywords.slice(0, 80)}%`);
      where += ` and (a.title ilike $${params.length} or coalesce(a.dek,'') ilike $${params.length})`;
    }
    params.push(limit);
    const rows = await q(
      `select a.id, a.slug, a.title, coalesce(a.dek,'') as dek, a.category,
              coalesce(a.cover_url,'') as cover, coalesce(a.share_image,'') as share_image,
              a.photos, coalesce(p.display_name,'Staff') as author_name,
              coalesce(a.views,0) as views, coalesce(a.published_at, a.created_at) as published_at
       from articles a
       left join profiles p on p.user_id = a.author_id
       where ${where}
       order by coalesce(a.published_at, a.created_at) desc
       limit $${params.length}`,
      params,
    );
    return rows.map((r) => {
      let image = text(r.cover) || text(r.share_image);
      if (!image && r.photos) {
        try {
          const ph = typeof r.photos === "string" ? JSON.parse(r.photos) : r.photos;
          if (Array.isArray(ph) && ph[0]) image = typeof ph[0] === "string" ? ph[0] : ph[0].url || "";
        } catch {
          /* */
        }
      }
      return {
        id: `article:${r.id}`,
        kind: "article" as DiscoveryKind,
        sourceType: "article",
        sourceId: text(r.id),
        title: text(r.title),
        excerpt: text(r.dek).slice(0, 180),
        imageUrl: image,
        href: `/story/${text(r.slug)}`,
        category: text(r.category) || "news",
        tags: [text(r.category)].filter(Boolean),
        authorName: text(r.author_name),
        publishedAt: text(r.published_at),
        engagement: num(r.views),
        sponsored: false,
        priority: 5,
      };
    });
  } catch {
    return [];
  }
}

async function adaptJobs(limit: number, keywords?: string): Promise<DiscoveryCard[]> {
  try {
    const params: unknown[] = [];
    let where = `status in ('published','approved','open','active')`;
    if (keywords) {
      params.push(`%${keywords.slice(0, 80)}%`);
      where += ` and (title ilike $${params.length} or coalesce(company,'') ilike $${params.length})`;
    }
    params.push(limit);
    const rows = await q(
      `select id, slug, title, coalesce(company,'') as company, coalesce(location,'') as location,
              coalesce(salary_text, '') as salary, coalesce(description,'') as description,
              coalesce(cover_url,'') as cover, coalesce(published_at, created_at) as published_at
       from jobs
       where ${where}
       order by coalesce(published_at, created_at) desc
       limit $${params.length}`,
      params,
    ).catch(async () => {
      // Alternate schema variants
      return q(
        `select id, slug, title, coalesce(company_name, company, '') as company,
                coalesce(location,'') as location, coalesce(salary_display, '') as salary,
                coalesce(summary, body, '') as description, '' as cover,
                coalesce(published_at, created_at) as published_at
         from job_listings
         where status in ('published','approved','open')
         order by coalesce(published_at, created_at) desc limit $1`,
        [limit],
      ).catch(() => []);
    });
    return rows.map((r) => ({
      id: `job:${r.id}`,
      kind: "job" as DiscoveryKind,
      sourceType: "job",
      sourceId: text(r.id),
      title: text(r.title),
      excerpt: [text(r.company), text(r.location), text(r.salary)].filter(Boolean).join(" · ").slice(0, 180) ||
        text(r.description).slice(0, 180),
      imageUrl: text(r.cover),
      href: text(r.slug) ? `/jobs/${text(r.slug)}` : `/jobs`,
      category: "jobs",
      tags: ["jobs", "careers"],
      authorName: text(r.company) || "Employer",
      publishedAt: text(r.published_at),
      engagement: 0,
      sponsored: false,
      priority: 4,
    }));
  } catch {
    return [];
  }
}

async function adaptEntertainment(limit: number, category?: string): Promise<DiscoveryCard[]> {
  try {
    const params: unknown[] = [];
    let where = `status = 'published'`;
    if (category && category !== "all") {
      params.push(category);
      where += ` and category = $${params.length}`;
    }
    params.push(limit);
    const rows = await q(
      `select id, title, caption, media_url, media_type, category, likes_count, views,
              coalesce(published_at, created_at) as published_at
       from entertainment_posts
       where ${where}
       order by coalesce(published_at, created_at) desc
       limit $${params.length}`,
      params,
    );
    return rows.map((r) => {
      const cat = text(r.category) || "memes";
      const kind: DiscoveryKind =
        cat === "jokes" || cat === "joke" ? "joke" : cat.includes("meme") || cat === "funny-pictures" ? "meme" : "entertainment";
      return {
        id: `entertainment:${r.id}`,
        kind,
        sourceType: "entertainment",
        sourceId: text(r.id),
        title: text(r.title) || text(r.caption).slice(0, 80) || "Entertainment",
        excerpt: text(r.caption).slice(0, 160),
        imageUrl: text(r.media_url),
        href: `/entertainment/${text(r.id)}`,
        category: cat,
        tags: [cat, "entertainment"],
        authorName: "Creator",
        publishedAt: text(r.published_at),
        engagement: num(r.likes_count) + num(r.views),
        sponsored: false,
        priority: 5,
      };
    });
  } catch {
    return [];
  }
}

async function adaptCommunity(limit: number): Promise<DiscoveryCard[]> {
  try {
    const rows = await q(
      `select id, body, image_url, coalesce(likes_count,0) as likes, created_at
       from social_posts
       where status in ('published','visible','approved')
       order by created_at desc limit $1`,
      [limit],
    ).catch(() =>
      q(
        `select id, body, coalesce(image_url,'') as image_url, 0 as likes, created_at
         from open_feed_posts where status = 'published' order by created_at desc limit $1`,
        [limit],
      ).catch(() => []),
    );
    return rows.map((r) => ({
      id: `community:${r.id}`,
      kind: "community" as DiscoveryKind,
      sourceType: "community",
      sourceId: text(r.id),
      title: text(r.body).slice(0, 100) || "Community post",
      excerpt: text(r.body).slice(0, 180),
      imageUrl: text(r.image_url),
      href: `/community`,
      category: "community",
      tags: ["community"],
      authorName: "Member",
      publishedAt: text(r.created_at),
      engagement: num(r.likes),
      sponsored: false,
      priority: 6,
    }));
  } catch {
    return [];
  }
}

async function adaptAds(limit: number, placement?: string): Promise<DiscoveryCard[]> {
  try {
    const rows = await q(
      `select id, title, description, image_url, destination_url, advertiser, priority, impressions
       from distribution_ads
       where status = 'active'
         and (starts_at is null or starts_at <= now())
         and (ends_at is null or ends_at > now())
         ${placement ? "and placements ilike $2" : ""}
       order by priority asc, impressions asc
       limit $1`,
      placement ? [limit, `%${placement}%`] : [limit],
    );
    return rows.map((r) => ({
      id: `ad:${r.id}`,
      kind: "ad" as DiscoveryKind,
      sourceType: "ad",
      sourceId: text(r.id),
      title: text(r.title),
      excerpt: text(r.description).slice(0, 160),
      imageUrl: text(r.image_url),
      href: text(r.destination_url) || "#",
      category: "sponsored",
      tags: ["sponsored", "ad"],
      authorName: text(r.advertiser) || "Sponsor",
      publishedAt: "",
      engagement: num(r.impressions),
      sponsored: true,
      priority: num(r.priority) || 3,
    }));
  } catch {
    return [];
  }
}

function relevanceScore(card: DiscoveryCard, ctx: DiscoveryContext, typeWeight: number): number {
  let score = typeWeight * 10;
  const cat = (ctx.category || "").toLowerCase();
  const tags = (ctx.tags || []).map((t) => t.toLowerCase());
  const kw = (ctx.keywords || ctx.title || "").toLowerCase();
  if (cat && (card.category.toLowerCase() === cat || card.tags.some((t) => t.toLowerCase() === cat))) {
    score += 80;
  }
  for (const t of tags) {
    if (card.tags.some((x) => x.toLowerCase().includes(t)) || card.title.toLowerCase().includes(t)) score += 30;
  }
  if (kw) {
    const words = kw.split(/\s+/).filter((w) => w.length > 3).slice(0, 8);
    for (const w of words) {
      if (card.title.toLowerCase().includes(w) || card.excerpt.toLowerCase().includes(w)) score += 15;
    }
  }
  // Recency boost
  if (card.publishedAt) {
    const ageH = (Date.now() - new Date(card.publishedAt).getTime()) / 3600000;
    if (Number.isFinite(ageH) && ageH < 48) score += Math.max(0, 40 - ageH);
  }
  // Engagement soft boost
  score += Math.min(40, Math.log10(1 + card.engagement) * 12);
  // Prefer underexposed ads slightly via lower engagement as exposure proxy for organic
  score += Math.random() * 8;
  return score;
}

function applyDiversity(cards: DiscoveryCard[], maxSameType: number, maxSameAuthor: number): DiscoveryCard[] {
  const out: DiscoveryCard[] = [];
  const typeCount = new Map<string, number>();
  const authorCount = new Map<string, number>();
  for (const c of cards) {
    const tc = typeCount.get(c.kind) || 0;
    const ac = authorCount.get(c.authorName) || 0;
    if (tc >= maxSameType) continue;
    if (c.authorName && ac >= maxSameAuthor) continue;
    out.push(c);
    typeCount.set(c.kind, tc + 1);
    if (c.authorName) authorCount.set(c.authorName, ac + 1);
  }
  return out;
}

/**
 * Cross-category recommendations for a page context.
 */
export async function getCrossRecommendations(ctx: DiscoveryContext): Promise<{
  items: DiscoveryCard[];
  settings: Awaited<ReturnType<typeof getDiscoverySettings>>;
}> {
  const settings = await getDiscoverySettings();
  const limit = Math.min(Math.max(num(ctx.limit) || 8, 1), 24);
  if (!settings.mixedEnabled || !settings.crossCategory) {
    return { items: [], settings };
  }

  const placement = ctx.placement || "discover_feed";
  const allowed =
    settings.placementMatrix[placement] ||
    settings.placementMatrix.discover_feed ||
    Object.keys(settings.typeWeights);

  const pools: DiscoveryCard[] = [];
  const perType = Math.max(4, Math.ceil(limit * 1.5));

  const tasks: Promise<DiscoveryCard[]>[] = [];
  if (allowed.includes("article") || allowed.includes("business")) {
    tasks.push(adaptArticles(perType, undefined, ctx.keywords || ctx.category));
  }
  if (allowed.includes("job")) tasks.push(adaptJobs(perType, ctx.keywords || ctx.category));
  if (allowed.includes("entertainment") || allowed.includes("meme") || allowed.includes("joke")) {
    tasks.push(adaptEntertainment(perType));
  }
  if (allowed.includes("community")) tasks.push(adaptCommunity(perType));
  if (allowed.includes("ad")) tasks.push(adaptAds(Math.min(4, perType), placement));

  const results = await Promise.all(tasks);
  for (const batch of results) pools.push(...batch);

  const exclude = new Set((ctx.excludeIds || []).map(String));
  if (ctx.kind && ctx.kind) {
    // soft: still allow same kind but diversity will limit
  }

  let scored = pools
    .filter((c) => !exclude.has(c.id) && !exclude.has(c.sourceId))
    .map((c) => ({
      card: c,
      score: relevanceScore(c, ctx, settings.typeWeights[c.kind] || settings.typeWeights[c.sourceType] || 5),
    }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.card);

  // Weighted interleave by type weights for diversity of categories
  if (settings.fairRotation) {
    const byKind = new Map<string, DiscoveryCard[]>();
    for (const c of scored) {
      if (!byKind.has(c.kind)) byKind.set(c.kind, []);
      byKind.get(c.kind)!.push(c);
    }
    const sequence: string[] = [];
    for (const [k, w] of Object.entries(settings.typeWeights)) {
      if (!allowed.includes(k) && !byKind.has(k)) continue;
      const weight = Math.max(0, Math.round(w / 5));
      for (let i = 0; i < Math.max(1, weight); i++) sequence.push(k);
    }
    if (!sequence.length) sequence.push(...allowed);
    const interleaved: DiscoveryCard[] = [];
    const ptr = new Map<string, number>();
    const used = new Set<string>();
    let guard = 0;
    while (interleaved.length < limit * 2 && guard < limit * 30) {
      guard++;
      const k = sequence[guard % sequence.length];
      const arr = byKind.get(k) || [];
      let p = ptr.get(k) || 0;
      while (p < arr.length && used.has(arr[p].id)) p++;
      ptr.set(k, p + 1);
      if (p < arr.length) {
        used.add(arr[p].id);
        interleaved.push(arr[p]);
      }
      if (interleaved.length >= scored.length) break;
    }
    if (interleaved.length) scored = interleaved;
  }

  const diverse = applyDiversity(scored, settings.diversityMaxSameType, settings.diversityMaxSameAuthor);
  return { items: diverse.slice(0, limit), settings };
}

/**
 * Universal Discover feed — mixed content with sort modes.
 */
export async function getDiscoverFeed(opts: {
  sort?: string;
  cursor?: string;
  limit?: number;
  category?: string;
}): Promise<{ items: DiscoveryCard[]; nextCursor: string | null }> {
  const settings = await getDiscoverySettings();
  const limit = Math.min(Math.max(num(opts.limit) || 20, 1), 40);
  if (!settings.mixedEnabled) {
    const articles = await adaptArticles(limit, opts.category);
    return { items: articles, nextCursor: null };
  }

  const [articles, jobs, fun, community, ads] = await Promise.all([
    adaptArticles(limit, opts.category),
    adaptJobs(Math.ceil(limit / 3)),
    adaptEntertainment(Math.ceil(limit / 2), opts.category),
    adaptCommunity(Math.ceil(limit / 4)),
    adaptAds(4, "discover_feed"),
  ]);

  let pool = [...articles, ...jobs, ...fun, ...community, ...ads];

  const sort = opts.sort || "for_you";
  if (sort === "latest") {
    pool.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  } else if (sort === "trending" || sort === "discussed") {
    pool.sort((a, b) => b.engagement - a.engagement);
  } else {
    // for_you / recommended — score by type weights + engagement + recency
    pool = pool
      .map((c) => ({
        c,
        s: relevanceScore(c, { category: opts.category, sort: sort as any }, settings.typeWeights[c.kind] || 5),
      }))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.c);
  }

  const diverse = applyDiversity(pool, settings.diversityMaxSameType, settings.diversityMaxSameAuthor);
  const page = diverse.slice(0, limit);
  return {
    items: page,
    nextCursor: page.length >= limit ? text(page[page.length - 1]?.id) : null,
  };
}

export async function trackDiscoveryEvent(data: {
  contentKey: string;
  placement: string;
  eventType: "impression" | "click";
  viewerKey?: string;
}) {
  try {
    await ensureDiscoverySchema();
    await q(
      `insert into discovery_impressions (id, content_key, placement, viewer_key, event_type)
       values ($1,$2,$3,$4,$5)`,
      [id(), text(data.contentKey).slice(0, 120), text(data.placement).slice(0, 60), text(data.viewerKey).slice(0, 80), data.eventType],
    );
  } catch {
    /* non-fatal */
  }
  return { ok: true };
}

export async function getDiscoveryAnalytics(context: any) {
  const userId = text((context as any)?.userId || (context as any)?.user?.id);
  if (!userId) throw new Error("Sign in required");
  await ensureDiscoverySchema();
  const byPlacement = await q(
    `select placement, event_type, count(*)::int as n
     from discovery_impressions
     where created_at > now() - interval '7 days'
     group by placement, event_type
     order by n desc
     limit 40`,
  ).catch(() => []);
  const topContent = await q(
    `select content_key, count(*)::int as n
     from discovery_impressions
     where event_type = 'click' and created_at > now() - interval '7 days'
     group by content_key
     order by n desc
     limit 20`,
  ).catch(() => []);
  return { byPlacement, topContent };
}

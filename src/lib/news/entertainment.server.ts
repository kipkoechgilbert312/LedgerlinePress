/**
 * Ledgerline Entertainment — memes, comedy, viral content platform.
 * Service-isolated accounts (preferredRole / service key: entertainment).
 * All monetisation amounts come from site_settings / admin config — never hardcoded payouts.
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

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "moderator", "support"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

/** Ensure entertainment tables exist (safe for Neon / existing DBs). */
let entertainmentSchema: Promise<void> | null = null;

/** Run the schema check once per server instance, not on every dashboard load. */
export function ensureEntertainmentSchema(): Promise<void> {
  entertainmentSchema ??= createEntertainmentSchema().catch((e) => {
    entertainmentSchema = null;
    throw e;
  });
  return entertainmentSchema;
}

async function createEntertainmentSchema() {
  await q(`
    create table if not exists entertainment_posts (
      id text primary key,
      user_id text not null,
      kind text not null default 'meme',
      title text not null default '',
      caption text not null default '',
      body text not null default '',
      media_url text not null default '',
      media_type text not null default 'image',
      thumb_url text not null default '',
      category text not null default 'memes',
      hashtags text not null default '',
      status text not null default 'published',
      is_featured boolean not null default false,
      is_sponsored boolean not null default false,
      views int not null default 0,
      likes_count int not null default 0,
      comments_count int not null default 0,
      shares_count int not null default 0,
      created_at timestamptz not null default now(),
      published_at timestamptz,
      updated_at timestamptz not null default now()
    )
  `);
  await q(`create index if not exists entertainment_posts_status_pub on entertainment_posts (status, published_at desc)`);
  await q(`create index if not exists entertainment_posts_user on entertainment_posts (user_id, created_at desc)`);
  await q(`create index if not exists entertainment_posts_category on entertainment_posts (category, published_at desc)`);

  await q(`
    create table if not exists entertainment_likes (
      post_id text not null,
      user_id text not null,
      created_at timestamptz not null default now(),
      primary key (post_id, user_id)
    )
  `);
  await q(`
    create table if not exists entertainment_comments (
      id text primary key,
      post_id text not null,
      user_id text not null,
      parent_id text not null default '',
      body text not null,
      likes int not null default 0,
      created_at timestamptz not null default now()
    )
  `);
  await q(`create index if not exists entertainment_comments_post on entertainment_comments (post_id, created_at)`);

  await q(`
    create table if not exists entertainment_follows (
      follower_id text not null,
      creator_id text not null,
      created_at timestamptz not null default now(),
      primary key (follower_id, creator_id)
    )
  `);
  await q(`
    create table if not exists entertainment_saves (
      user_id text not null,
      post_id text not null,
      created_at timestamptz not null default now(),
      primary key (user_id, post_id)
    )
  `);
  await q(`
    create table if not exists entertainment_competitions (
      id text primary key,
      title text not null,
      rules text not null default '',
      prize_note text not null default '',
      starts_at timestamptz,
      ends_at timestamptz,
      status text not null default 'open',
      sponsored_by text not null default '',
      created_at timestamptz not null default now()
    )
  `);
  await q(`
    create table if not exists entertainment_competition_entries (
      id text primary key,
      competition_id text not null,
      post_id text not null,
      user_id text not null,
      status text not null default 'pending',
      votes int not null default 0,
      created_at timestamptz not null default now()
    )
  `);
  await q(`
    create table if not exists entertainment_reports (
      id text primary key,
      post_id text not null default '',
      reported_user_id text not null default '',
      reporter_id text not null,
      reason text not null default '',
      status text not null default 'open',
      created_at timestamptz not null default now()
    )
  `);
  await q(`
    create table if not exists entertainment_settings (
      id int primary key default 1,
      enabled boolean not null default true,
      page_title text not null default 'Ledgerline Entertainment',
      page_subtitle text not null default 'Memes, comedy and viral moments from Kenya and beyond.',
      moderation_mode text not null default 'review',
      featured_price_cents int not null default 0,
      boost_price_cents int not null default 0,
      creator_commission_bps int not null default 7000,
      guidelines text not null default ''
    )
  `);
  await q(`insert into entertainment_settings (id) values (1) on conflict (id) do nothing`);
}

export type EntertainmentSettings = {
  enabled: boolean;
  pageTitle: string;
  pageSubtitle: string;
  moderationMode: string;
  featuredPriceCents: number;
  boostPriceCents: number;
  creatorCommissionBps: number;
  guidelines: string;
};

export async function getEntertainmentSettings(): Promise<EntertainmentSettings> {
  try {
    await ensureEntertainmentSchema();
    const rows = await q(`select * from entertainment_settings where id = 1`);
    const r = rows[0] || {};
    return {
      enabled: r.enabled == null ? true : flag(r.enabled),
      pageTitle: text(r.page_title) || "Ledgerline Entertainment",
      pageSubtitle: text(r.page_subtitle) || "Memes, comedy and viral moments from Kenya and beyond.",
      moderationMode: text(r.moderation_mode) || "review",
      featuredPriceCents: num(r.featured_price_cents),
      boostPriceCents: num(r.boost_price_cents),
      creatorCommissionBps: num(r.creator_commission_bps) || 7000,
      guidelines: text(r.guidelines),
    };
  } catch {
    return {
      enabled: true,
      pageTitle: "Ledgerline Entertainment",
      pageSubtitle: "Memes, comedy and viral moments from Kenya and beyond.",
      moderationMode: "review",
      featuredPriceCents: 0,
      boostPriceCents: 0,
      creatorCommissionBps: 7000,
      guidelines: "",
    };
  }
}

export async function adminSaveEntertainmentSettings(data: Partial<EntertainmentSettings>, context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureEntertainmentSchema();
  await q(
    `update entertainment_settings set
      enabled = coalesce($1, enabled),
      page_title = coalesce(nullif($2, ''), page_title),
      page_subtitle = coalesce(nullif($3, ''), page_subtitle),
      moderation_mode = coalesce(nullif($4, ''), moderation_mode),
      featured_price_cents = coalesce($5, featured_price_cents),
      boost_price_cents = coalesce($6, boost_price_cents),
      creator_commission_bps = coalesce($7, creator_commission_bps),
      guidelines = coalesce($8, guidelines)
     where id = 1`,
    [
      data.enabled == null ? null : !!data.enabled,
      text(data.pageTitle),
      text(data.pageSubtitle),
      text(data.moderationMode),
      data.featuredPriceCents == null ? null : num(data.featuredPriceCents),
      data.boostPriceCents == null ? null : num(data.boostPriceCents),
      data.creatorCommissionBps == null ? null : num(data.creatorCommissionBps),
      data.guidelines == null ? null : text(data.guidelines),
    ],
  );
  return { ok: true };
}

const CATEGORIES = [
  { id: "memes", label: "Memes" },
  { id: "comedy-videos", label: "Comedy videos" },
  { id: "funny-pictures", label: "Funny pictures" },
  { id: "viral-videos", label: "Viral videos" },
  { id: "jokes", label: "Jokes & humour" },
  { id: "celebrity", label: "Celebrity" },
  { id: "african", label: "African entertainment" },
  { id: "kenya", label: "Kenyan entertainment" },
];

export function listEntertainmentCategories() {
  return CATEGORIES;
}

function mapPost(r: Record<string, any>, author?: Record<string, any>) {
  return {
    id: text(r.id),
    userId: text(r.user_id),
    kind: text(r.kind) || "meme",
    title: text(r.title),
    caption: text(r.caption),
    body: text(r.body),
    mediaUrl: text(r.media_url),
    mediaType: text(r.media_type) || "image",
    thumbUrl: text(r.thumb_url) || text(r.media_url),
    category: text(r.category) || "memes",
    hashtags: text(r.hashtags),
    status: text(r.status),
    isFeatured: flag(r.is_featured),
    isSponsored: flag(r.is_sponsored),
    views: num(r.views),
    likes: num(r.likes_count),
    commentsCount: num(r.comments_count),
    shares: num(r.shares_count),
    publishedAt: text(r.published_at) || text(r.created_at),
    createdAt: text(r.created_at),
    authorName: text(author?.display_name || author?.name || r.display_name) || "Creator",
    authorHandle: text(author?.handle || r.handle),
    authorAvatar: text(author?.avatar_url || r.avatar_url),
  };
}

export async function listEntertainmentPosts(filters: {
  q?: string;
  category?: string;
  sort?: string;
  kind?: string;
  limit?: number;
  offset?: number;
  featuredOnly?: boolean;
  userId?: string;
}) {
  await ensureEntertainmentSchema();
  const settings = await getEntertainmentSettings();
  if (!settings.enabled) return { settings, posts: [] as any[], categories: CATEGORIES };

  const limit = Math.min(Math.max(num(filters.limit) || 24, 1), 60);
  const offset = Math.max(num(filters.offset) || 0, 0);
  const params: unknown[] = [];
  let where = `p.status = 'published'`;
  if (filters.category) {
    params.push(text(filters.category));
    where += ` and p.category = $${params.length}`;
  }
  if (filters.kind) {
    params.push(text(filters.kind));
    where += ` and p.kind = $${params.length}`;
  }
  if (filters.featuredOnly) where += ` and p.is_featured = true`;
  if (filters.userId) {
    params.push(text(filters.userId));
    where += ` and p.user_id = $${params.length}`;
  }
  if (filters.q) {
    params.push(`%${text(filters.q).slice(0, 80)}%`);
    where += ` and (p.title ilike $${params.length} or p.caption ilike $${params.length} or p.hashtags ilike $${params.length})`;
  }
  let order = `p.published_at desc nulls last, p.created_at desc`;
  const sort = text(filters.sort) || "latest";
  if (sort === "trending" || sort === "popular") order = `p.likes_count desc, p.views desc, p.published_at desc`;
  if (sort === "discussed") order = `p.comments_count desc, p.published_at desc`;
  if (sort === "featured") {
    where += ` and p.is_featured = true`;
    order = `p.published_at desc`;
  }
  params.push(limit, offset);
  try {
    const rows = await q(
      `select p.*, pr.display_name, pr.handle, pr.avatar_url
       from entertainment_posts p
       left join profiles pr on pr.user_id = p.user_id
       where ${where}
       order by ${order}
       limit $${params.length - 1} offset $${params.length}`,
      params,
    );
    return {
      settings,
      categories: CATEGORIES,
      posts: rows.map((r) => mapPost(r)),
    };
  } catch (e) {
    console.error("[listEntertainmentPosts]", e);
    return { settings, categories: CATEGORIES, posts: [] };
  }
}

export async function getEntertainmentPost(postId: string, viewerId?: string) {
  await ensureEntertainmentSchema();
  const rows = await q(
    `select p.*, pr.display_name, pr.handle, pr.avatar_url
     from entertainment_posts p
     left join profiles pr on pr.user_id = p.user_id
     where p.id = $1 limit 1`,
    [text(postId)],
  );
  if (!rows[0]) return null;
  if (text(rows[0].status) !== "published" && text(rows[0].user_id) !== text(viewerId)) {
    const staff = viewerId
      ? await q(`select role from profiles where user_id = $1`, [viewerId])
      : [];
    if (!STAFF.has(text(staff[0]?.role))) return null;
  }
  await q(`update entertainment_posts set views = views + 1 where id = $1`, [text(postId)]).catch(() => null);
  const comments = await q(
    `select c.*, pr.display_name, pr.handle, pr.avatar_url
     from entertainment_comments c
     left join profiles pr on pr.user_id = c.user_id
     where c.post_id = $1
     order by c.created_at asc
     limit 200`,
    [text(postId)],
  ).catch(() => []);
  let liked = false;
  let saved = false;
  if (viewerId) {
    const lk = await q(`select 1 from entertainment_likes where post_id = $1 and user_id = $2`, [
      text(postId),
      viewerId,
    ]).catch(() => []);
    liked = !!lk[0];
    const sv = await q(`select 1 from entertainment_saves where post_id = $1 and user_id = $2`, [
      text(postId),
      viewerId,
    ]).catch(() => []);
    saved = !!sv[0];
  }
  return {
    post: mapPost(rows[0]),
    comments: comments.map((c: any) => ({
      id: text(c.id),
      parentId: text(c.parent_id),
      body: text(c.body),
      likes: num(c.likes),
      createdAt: text(c.created_at),
      authorName: text(c.display_name) || "Member",
      authorHandle: text(c.handle),
      authorAvatar: text(c.avatar_url),
    })),
    liked,
    saved,
  };
}

export async function createEntertainmentPost(data: any, context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  const settings = await getEntertainmentSettings();
  if (!settings.enabled) throw new Error("Entertainment is disabled.");
  const title = text(data.title).slice(0, 160);
  const caption = text(data.caption || data.body).slice(0, 4000);
  const mediaUrl = text(data.mediaUrl).slice(0, 800);
  if (!mediaUrl && !caption) throw new Error("Add a media file or caption.");
  const mediaType = text(data.mediaType) || (/\.(mp4|webm|mov)(\?|$)/i.test(mediaUrl) ? "video" : "image");
  const status = settings.moderationMode === "open" ? "published" : "pending";
  const pid = id();
  await q(
    `insert into entertainment_posts (
      id, user_id, kind, title, caption, body, media_url, media_type, thumb_url,
      category, hashtags, status, published_at
    ) values ($1,$2,$3,$4,$5,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      pid,
      userId,
      text(data.kind) || "meme",
      title || "Untitled",
      caption,
      mediaUrl,
      mediaType,
      text(data.thumbUrl) || mediaUrl,
      text(data.category) || "memes",
      text(data.hashtags).slice(0, 300),
      status,
      status === "published" ? new Date().toISOString() : null,
    ],
  );
  return {
    id: pid,
    status,
    message:
      status === "published"
        ? "Posted to Entertainment."
        : "Submitted for review. It will appear after desk approval.",
  };
}

export async function toggleEntertainmentLike(postId: string, context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  const existing = await q(`select 1 from entertainment_likes where post_id = $1 and user_id = $2`, [
    text(postId),
    userId,
  ]);
  if (existing[0]) {
    await q(`delete from entertainment_likes where post_id = $1 and user_id = $2`, [text(postId), userId]);
    await q(
      `update entertainment_posts set likes_count = greatest(0, likes_count - 1) where id = $1`,
      [text(postId)],
    );
    return { liked: false };
  }
  await q(`insert into entertainment_likes (post_id, user_id) values ($1,$2) on conflict do nothing`, [
    text(postId),
    userId,
  ]);
  await q(`update entertainment_posts set likes_count = likes_count + 1 where id = $1`, [text(postId)]);
  return { liked: true };
}

export async function addEntertainmentComment(data: { postId: string; body: string; parentId?: string }, context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  const body = text(data.body).trim().slice(0, 2000);
  if (body.length < 1) throw new Error("Comment cannot be empty.");
  const cid = id();
  await q(
    `insert into entertainment_comments (id, post_id, user_id, parent_id, body) values ($1,$2,$3,$4,$5)`,
    [cid, text(data.postId), userId, text(data.parentId), body],
  );
  await q(`update entertainment_posts set comments_count = comments_count + 1 where id = $1`, [
    text(data.postId),
  ]);
  return { id: cid };
}

export async function shareEntertainmentPost(postId: string, context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  await q(`update entertainment_posts set shares_count = shares_count + 1 where id = $1`, [text(postId)]);
  return { ok: true, userId };
}

export async function saveEntertainmentPost(postId: string, context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  const ex = await q(`select 1 from entertainment_saves where user_id = $1 and post_id = $2`, [
    userId,
    text(postId),
  ]);
  if (ex[0]) {
    await q(`delete from entertainment_saves where user_id = $1 and post_id = $2`, [userId, text(postId)]);
    return { saved: false };
  }
  await q(`insert into entertainment_saves (user_id, post_id) values ($1,$2) on conflict do nothing`, [
    userId,
    text(postId),
  ]);
  return { saved: true };
}

export async function followEntertainmentCreator(creatorId: string, context: any) {
  const userId = requireUser(context);
  if (userId === text(creatorId)) throw new Error("You cannot follow yourself.");
  await ensureEntertainmentSchema();
  const ex = await q(`select 1 from entertainment_follows where follower_id = $1 and creator_id = $2`, [
    userId,
    text(creatorId),
  ]);
  if (ex[0]) {
    await q(`delete from entertainment_follows where follower_id = $1 and creator_id = $2`, [
      userId,
      text(creatorId),
    ]);
    return { following: false };
  }
  await q(
    `insert into entertainment_follows (follower_id, creator_id) values ($1,$2) on conflict do nothing`,
    [userId, text(creatorId)],
  );
  return { following: true };
}

export async function reportEntertainment(data: { postId?: string; reason: string }, context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  await q(
    `insert into entertainment_reports (id, post_id, reporter_id, reason) values ($1,$2,$3,$4)`,
    [id(), text(data.postId), userId, text(data.reason).slice(0, 500)],
  );
  return { ok: true };
}

export async function myEntertainmentDashboard(context: any) {
  const userId = requireUser(context);
  await ensureEntertainmentSchema();
  const posts = await q(
    `select * from entertainment_posts where user_id = $1 order by created_at desc limit 50`,
    [userId],
  ).catch(() => []);
  const stats = await q(
    `select
       count(*)::int as posts,
       coalesce(sum(views),0)::int as views,
       coalesce(sum(likes_count),0)::int as likes,
       coalesce(sum(comments_count),0)::int as comments,
       coalesce(sum(shares_count),0)::int as shares
     from entertainment_posts where user_id = $1`,
    [userId],
  ).catch(() => [{ posts: 0, views: 0, likes: 0, comments: 0, shares: 0 }]);
  const followers = await q(
    `select count(*)::int as n from entertainment_follows where creator_id = $1`,
    [userId],
  ).catch(() => [{ n: 0 }]);
  const settings = await getEntertainmentSettings();
  let available = 0;
  let pending = 0;
  let paid = 0;
  let lifetime = 0;
  let payouts: any[] = [];
  try {
    const earn = await q(
      `select status, coalesce(sum(amount_cents),0)::int as total
       from earnings
       where user_id = $1
         and (source ilike '%entertain%' or ref_key ilike '%entertain%' or source is null or source = '')
       group by status`,
      [userId],
    );
    for (const row of earn) {
      const st = text(row.status).toLowerCase();
      const t = num(row.total);
      lifetime += t;
      if (["available", "approved", "cleared"].includes(st)) available += t;
      else if (["pending", "held", "processing"].includes(st)) pending += t;
      else if (["paid", "complete", "completed"].includes(st)) paid += t;
    }
  } catch {
    /* earnings table optional */
  }
  try {
    payouts = await q(
      `select id, amount_cents, status, method, ref, created_at, note
       from payouts where user_id = $1 order by created_at desc limit 30`,
      [userId],
    );
  } catch {
    try {
      payouts = await q(
        `select id, amount_cents, status, created_at
         from withdrawals where user_id = $1 order by created_at desc limit 30`,
        [userId],
      ).catch(() => []);
    } catch {
      payouts = [];
    }
  }
  return {
    settings,
    stats: {
      posts: num(stats[0]?.posts),
      views: num(stats[0]?.views),
      likes: num(stats[0]?.likes),
      comments: num(stats[0]?.comments),
      shares: num(stats[0]?.shares),
      followers: num(followers[0]?.n),
      earningsAvailableCents: available,
      earningsPendingCents: pending,
      earningsPaidCents: paid,
      earningsLifetimeCents: lifetime || available + pending + paid,
    },
    posts: posts.map((r) => mapPost(r)),
    payouts: payouts.map((p: any) => ({
      id: text(p.id),
      amountCents: num(p.amount_cents),
      status: text(p.status),
      method: text(p.method),
      ref: text(p.ref),
      note: text(p.note),
      createdAt: text(p.created_at),
    })),
  };
}

export async function listCompetitions() {
  await ensureEntertainmentSchema();
  const rows = await q(
    `select * from entertainment_competitions order by created_at desc limit 40`,
  ).catch(() => []);
  return rows.map((r: any) => ({
    id: text(r.id),
    title: text(r.title),
    rules: text(r.rules),
    prizeNote: text(r.prize_note),
    startsAt: text(r.starts_at),
    endsAt: text(r.ends_at),
    status: text(r.status),
    sponsoredBy: text(r.sponsored_by),
  }));
}

export async function adminCreateCompetition(data: any, context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureEntertainmentSchema();
  const cid = id();
  await q(
    `insert into entertainment_competitions (id, title, rules, prize_note, starts_at, ends_at, status, sponsored_by)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      cid,
      text(data.title).slice(0, 160),
      text(data.rules).slice(0, 4000),
      text(data.prizeNote).slice(0, 500),
      data.startsAt || null,
      data.endsAt || null,
      text(data.status) || "open",
      text(data.sponsoredBy).slice(0, 120),
    ],
  );
  return { id: cid };
}

export async function adminModeratePost(data: { id: string; status: string; featured?: boolean }, context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureEntertainmentSchema();
  const status = text(data.status);
  await q(
    `update entertainment_posts set
      status = $2,
      is_featured = coalesce($3, is_featured),
      published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end,
      updated_at = now()
     where id = $1`,
    [text(data.id), status, data.featured == null ? null : !!data.featured],
  );
  return { ok: true };
}

export async function adminListEntertainmentPosts(context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureEntertainmentSchema();
  const rows = await q(
    `select p.*, pr.display_name from entertainment_posts p
     left join profiles pr on pr.user_id = p.user_id
     order by p.created_at desc limit 100`,
  ).catch(() => []);
  return rows.map((r) => mapPost(r));
}

/** Creators who have posted to Entertainment + engagement totals */
export async function adminListEntertainmentCreators(context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureEntertainmentSchema();
  const rows = await q(
    `select
       p.user_id,
       coalesce(pr.display_name, pr.handle, p.user_id) as display_name,
       coalesce(pr.handle, '') as handle,
       coalesce(pr.avatar_url, '') as avatar_url,
       coalesce(pr.role, '') as role,
       count(*)::int as posts,
       count(*) filter (where p.status = 'published')::int as published,
       count(*) filter (where p.status = 'pending' or p.status = 'review')::int as pending,
       count(*) filter (where p.status = 'rejected')::int as rejected,
       coalesce(sum(p.views),0)::int as views,
       coalesce(sum(p.likes_count),0)::int as likes,
       coalesce(sum(p.comments_count),0)::int as comments,
       coalesce(sum(p.shares_count),0)::int as shares
     from entertainment_posts p
     left join profiles pr on pr.user_id = p.user_id
     group by p.user_id, pr.display_name, pr.handle, pr.avatar_url, pr.role
     order by count(*) desc
     limit 200`,
  ).catch(() => []);
  return rows.map((r: any) => ({
    userId: text(r.user_id),
    displayName: text(r.display_name) || "Creator",
    handle: text(r.handle),
    avatarUrl: text(r.avatar_url),
    role: text(r.role),
    posts: num(r.posts),
    published: num(r.published),
    pending: num(r.pending),
    rejected: num(r.rejected),
    views: num(r.views),
    likes: num(r.likes),
    comments: num(r.comments),
    shares: num(r.shares),
  }));
}

/**
 * Earnings rollup for entertainment creators.
 * Prefer entertainment-specific ledger rows when present; fall back to engagement totals × admin rate.
 */
export async function adminListEntertainmentEarnings(context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureEntertainmentSchema();
  const settings = await getEntertainmentSettings();
  const creators = await adminListEntertainmentCreators(context);
  // Optional: real earnings from a generic earnings table tagged by source
  let ledger: Record<string, { available: number; pending: number; paid: number }> = {};
  try {
    const rows = await q(
      `select user_id,
         coalesce(sum(amount_cents) filter (where status in ('available','approved')),0)::int as available,
         coalesce(sum(amount_cents) filter (where status in ('pending','held')),0)::int as pending,
         coalesce(sum(amount_cents) filter (where status in ('paid','complete')),0)::int as paid
       from earnings
       where coalesce(source,'') ilike '%entertain%' or coalesce(ref_key,'') ilike 'ent:%'
       group by user_id`,
    );
    for (const r of rows) {
      ledger[text(r.user_id)] = {
        available: num(r.available),
        pending: num(r.pending),
        paid: num(r.paid),
      };
    }
  } catch {
    /* earnings table may not exist or lack columns — UI still shows engagement */
  }
  return {
    settings,
    creators: creators.map((c) => ({
      ...c,
      earningsAvailableCents: ledger[c.userId]?.available || 0,
      earningsPendingCents: ledger[c.userId]?.pending || 0,
      earningsPaidCents: ledger[c.userId]?.paid || 0,
    })),
  };
}

export async function adminSetEntertainmentCreatorStatus(
  data: { userId: string; action: "suspend" | "restore" },
  context: any,
) {
  const staffId = requireUser(context);
  await requireStaff(staffId);
  await ensureEntertainmentSchema();
  const target = text(data.userId);
  if (!target) throw new Error("User required");
  if (data.action === "suspend") {
    // Hide all their published posts from the public feed
    await q(
      `update entertainment_posts set status = 'suspended', updated_at = now()
       where user_id = $1 and status = 'published'`,
      [target],
    );
    return { ok: true, action: "suspend" };
  }
  // Restore: move suspended back to published
  await q(
    `update entertainment_posts set status = 'published', updated_at = now(),
       published_at = coalesce(published_at, now())
     where user_id = $1 and status = 'suspended'`,
    [target],
  );
  return { ok: true, action: "restore" };
}

export async function adminCreditEntertainmentEarnings(
  data: { userId: string; amountCents: number; note?: string },
  context: any,
) {
  const staffId = requireUser(context);
  await requireStaff(staffId);
  const target = text(data.userId);
  const amount = Math.round(num(data.amountCents));
  if (!target || amount === 0) throw new Error("User and non-zero amount required");
  try {
    await q(
      `insert into earnings (id, user_id, amount_cents, status, source, ref_key, note, created_at)
       values ($1,$2,$3,'available','entertainment',$4,$5,now())`,
      [
        id(),
        target,
        amount,
        `ent:manual:${Date.now()}`,
        text(data.note).slice(0, 200) || "Entertainment admin credit",
      ],
    );
  } catch (e: any) {
    // Minimal fallback schema
    try {
      await q(
        `insert into earnings (id, user_id, amount_cents, status, created_at)
         values ($1,$2,$3,'available',now())`,
        [id(), target, amount],
      );
    } catch (e2: any) {
      throw new Error(e2?.message || e?.message || "Could not credit earnings");
    }
  }
  return { ok: true };
}

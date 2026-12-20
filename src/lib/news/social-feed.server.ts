/**
 * Facebook-style community feed: posts, friends, interactions, earnings, NSFW gate.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { awardSocial } from "./social-feed-rewards.server";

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

export type SocialSettings = {
  enabled: boolean;
  label: string;
  slug: string;
  earnEnabled: boolean;
  earnWithoutMonetized: boolean;
  rateViewCents: number;
  rateLikeCents: number;
  rateCommentCents: number;
  rateShareCents: number;
  /** Live rates; 0 means fall back to social rates above */
  liveEarnEnabled: boolean;
  liveRateViewCents: number;
  liveRateLikeCents: number;
  liveRateCommentCents: number;
  liveRateShareCents: number;
  monetizeMinFollowers: number;
  nsfwBlock: boolean;
  moderationApiConfigured: boolean;
  requireLoginToPost: boolean;
  pageSize: number;
  currency: string;
  /** Ad monetization on the community feed */
  adsEnabled: boolean;
  adsEveryNPosts: number;
  adsFirstAfter: number;
  adsMaxPerPage: number;
  adsShowLeftRail: boolean;
  adsShowRightRail: boolean;
  adsShowBelowPost: boolean;
  adsShowFeedTop: boolean;
  engagementUnit: number;
  rateEngagementUnitCents: number;
  autoBatchEnabled: boolean;
  autoBatchDay: number;
  minWithdrawCents: number;
  userWithdrawEnabled: boolean;
  quoteMaxChars: number;
  openFeedEnabled: boolean;
};

export async function getSocialSettings(): Promise<SocialSettings> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select social_feed_enabled, social_feed_label, social_feed_slug,
        social_earn_enabled, social_earn_without_monetized,
        social_rate_view_cents, social_rate_like_cents, social_rate_comment_cents, social_rate_share_cents,
        coalesce(live_earn_enabled, true) as live_earn_enabled,
        coalesce(live_rate_view_cents, 0) as live_rate_view_cents,
        coalesce(live_rate_like_cents, 0) as live_rate_like_cents,
        coalesce(live_rate_comment_cents, 0) as live_rate_comment_cents,
        coalesce(live_rate_share_cents, 0) as live_rate_share_cents,
        social_monetize_min_followers, social_nsfw_block,
        social_moderation_api_url, social_moderation_api_key,
        social_require_login_to_post, social_page_size, currency,
        social_ads_enabled, social_ads_every_n_posts, social_ads_first_after, social_ads_max_per_page,
        social_ads_show_left_rail, social_ads_show_right_rail, social_ads_show_below_post, social_ads_show_feed_top,
        social_engagement_unit, social_rate_engagement_unit_cents,
        social_auto_batch_enabled, social_auto_batch_day, social_min_withdraw_cents,
        social_user_withdraw_enabled, social_quote_max_chars, social_open_feed_enabled
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    return {
      enabled: r.social_feed_enabled == null ? true : flag(r.social_feed_enabled),
      label: text(r.social_feed_label) || "Community",
      slug: text(r.social_feed_slug) || "memes",
      earnEnabled: r.social_earn_enabled == null ? true : flag(r.social_earn_enabled),
      earnWithoutMonetized: r.social_earn_without_monetized == null ? true : flag(r.social_earn_without_monetized),
      rateViewCents: num(r.social_rate_view_cents) || 5,
      rateLikeCents: num(r.social_rate_like_cents) || 20,
      rateCommentCents: num(r.social_rate_comment_cents) || 50,
      rateShareCents: num(r.social_rate_share_cents) || 80,
      liveEarnEnabled: r.live_earn_enabled == null ? true : flag(r.live_earn_enabled),
      liveRateViewCents: num(r.live_rate_view_cents) || 0,
      liveRateLikeCents: num(r.live_rate_like_cents) || 0,
      liveRateCommentCents: num(r.live_rate_comment_cents) || 0,
      liveRateShareCents: num(r.live_rate_share_cents) || 0,
      monetizeMinFollowers: Math.max(0, num(r.social_monetize_min_followers) || 1000),
      nsfwBlock: r.social_nsfw_block == null ? true : flag(r.social_nsfw_block),
      moderationApiConfigured: Boolean(text(r.social_moderation_api_url)),
      requireLoginToPost: r.social_require_login_to_post == null ? true : flag(r.social_require_login_to_post),
      pageSize: Math.min(40, Math.max(5, num(r.social_page_size) || 15)),
      currency: text(r.currency) || "KES",
      adsEnabled: flag(r.social_ads_enabled),
      adsEveryNPosts: Math.max(2, num(r.social_ads_every_n_posts) || 4),
      adsFirstAfter: Math.max(1, num(r.social_ads_first_after) || 2),
      adsMaxPerPage: Math.min(8, Math.max(0, num(r.social_ads_max_per_page) || 4)),
      adsShowLeftRail: r.social_ads_show_left_rail == null ? true : flag(r.social_ads_show_left_rail),
      adsShowRightRail: r.social_ads_show_right_rail == null ? true : flag(r.social_ads_show_right_rail),
      adsShowBelowPost: r.social_ads_show_below_post == null ? true : flag(r.social_ads_show_below_post),
      adsShowFeedTop: r.social_ads_show_feed_top == null ? true : flag(r.social_ads_show_feed_top),
      engagementUnit: Math.max(100, num(r.social_engagement_unit) || 5000),
      rateEngagementUnitCents: Math.max(0, num(r.social_rate_engagement_unit_cents) || 100),
      autoBatchEnabled: r.social_auto_batch_enabled == null ? true : flag(r.social_auto_batch_enabled),
      autoBatchDay: Math.min(28, Math.max(1, num(r.social_auto_batch_day) || 28)),
      minWithdrawCents: Math.max(0, num(r.social_min_withdraw_cents) || 50000),
      userWithdrawEnabled: flag(r.social_user_withdraw_enabled),
      quoteMaxChars: Math.min(500, Math.max(40, num(r.social_quote_max_chars) || 280)),
      openFeedEnabled: r.social_open_feed_enabled == null ? true : flag(r.social_open_feed_enabled),
    };
  } catch {
    return {
      enabled: true,
      label: "Community",
      slug: "memes",
      earnEnabled: true,
      earnWithoutMonetized: true,
      rateViewCents: 5,
      rateLikeCents: 20,
      rateCommentCents: 50,
      rateShareCents: 80,
      liveEarnEnabled: true,
      liveRateViewCents: 0,
      liveRateLikeCents: 0,
      liveRateCommentCents: 0,
      liveRateShareCents: 0,
      monetizeMinFollowers: 1000,
      nsfwBlock: true,
      moderationApiConfigured: false,
      requireLoginToPost: true,
      pageSize: 15,
      currency: "KES",
      adsEnabled: false,
      adsEveryNPosts: 4,
      adsFirstAfter: 2,
      adsMaxPerPage: 4,
      adsShowLeftRail: true,
      adsShowRightRail: true,
      adsShowBelowPost: true,
      adsShowFeedTop: true,
      engagementUnit: 5000,
      rateEngagementUnitCents: 100,
      autoBatchEnabled: true,
      autoBatchDay: 28,
      minWithdrawCents: 50000,
      userWithdrawEnabled: false,
      quoteMaxChars: 280,
      openFeedEnabled: true,
    };
  }
}

export async function saveSocialSettings(adminId: string, input: Partial<SocialSettings> & { moderationApiUrl?: string; moderationApiKey?: string }) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  await sql`
    update site_settings set
      social_feed_enabled = ${Boolean(input.enabled)},
      social_feed_label = ${(input.label || "Community").slice(0, 40)},
      social_feed_slug = ${(input.slug || "memes").slice(0, 40)},
      social_earn_enabled = ${Boolean(input.earnEnabled)},
      social_earn_without_monetized = ${Boolean(input.earnWithoutMonetized)},
      social_rate_view_cents = ${Math.max(0, num(input.rateViewCents))},
      social_rate_like_cents = ${Math.max(0, num(input.rateLikeCents))},
      social_rate_comment_cents = ${Math.max(0, num(input.rateCommentCents))},
      social_rate_share_cents = ${Math.max(0, num(input.rateShareCents))},
      social_monetize_min_followers = ${Math.max(0, num(input.monetizeMinFollowers))},
      social_nsfw_block = ${Boolean(input.nsfwBlock)},
      social_require_login_to_post = ${Boolean(input.requireLoginToPost)},
      social_page_size = ${Math.min(40, Math.max(5, num(input.pageSize) || 15))},
      social_ads_enabled = ${Boolean(input.adsEnabled)},
      social_ads_every_n_posts = ${Math.max(2, num(input.adsEveryNPosts) || 4)},
      social_ads_first_after = ${Math.max(1, num(input.adsFirstAfter) || 2)},
      social_ads_max_per_page = ${Math.min(8, Math.max(0, num(input.adsMaxPerPage) || 4))},
      social_ads_show_left_rail = ${Boolean(input.adsShowLeftRail)},
      social_ads_show_right_rail = ${Boolean(input.adsShowRightRail)},
      social_ads_show_below_post = ${Boolean(input.adsShowBelowPost)},
      social_ads_show_feed_top = ${Boolean(input.adsShowFeedTop)},
      updated_at = now()
    where id = 1
  `;
  if (input.moderationApiUrl != null) {
    await sql`update site_settings set social_moderation_api_url = ${String(input.moderationApiUrl).slice(0, 500)} where id = 1`;
  }
  if (input.moderationApiKey != null && input.moderationApiKey !== "") {
    await sql`update site_settings set social_moderation_api_key = ${String(input.moderationApiKey).slice(0, 200)} where id = 1`;
  }
  return "Social feed settings saved.";
}

/** Call external moderation API if configured. Returns score 0–1 (higher = more likely NSFW). */
async function moderateImage(imageUrl: string): Promise<{ score: number; blocked: boolean; detail: string }> {
  const sql = await getSql();
  const rows = await sql`
    select social_nsfw_block, social_moderation_api_url, social_moderation_api_key
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  if (!flag(r.social_nsfw_block)) return { score: 0, blocked: false, detail: "NSFW filter off" };

  const apiUrl = text(r.social_moderation_api_url);
  const apiKey = text(r.social_moderation_api_key);

  if (apiUrl) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({ url: imageUrl }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = (await res.json()) as Record<string, any>;
        // Accept common shapes: { nsfw: 0.9 }, { score: 0.9 }, { adult: 0.9 }, { nudity: { sexual_activity: 0.9 } }
        let score = num(data.nsfw) || num(data.score) || num(data.adult) || num(data.nudity);
        if (!score && data.nudity && typeof data.nudity === "object") {
          const n = data.nudity as Record<string, any>;
          score = Math.max(num(n.sexual_activity), num(n.sexual_display), num(n.erotica), num(n.raw));
        }
        const blocked = score >= 0.55;
        return { score, blocked, detail: blocked ? "Image flagged as adult content" : "OK" };
      }
    } catch (e) {
      console.error("[social] moderation API", e);
    }
  }

  // Heuristic filename / URL keywords when no API
  const lower = imageUrl.toLowerCase();
  const bad = ["porn", "xxx", "nude", "naked", "nsfw", "onlyfans", "sex-"].some((w) => lower.includes(w));
  if (bad) return { score: 0.9, blocked: true, detail: "Image URL blocked by keyword filter" };
  return { score: 0, blocked: false, detail: "No API — pending keyword pass" };
}


/** Effective rate for engagement on a post (live uses live_* rates when set, else social rates). */
export function effectiveEngagementRate(
  settings: SocialSettings,
  kind: "view" | "like" | "comment" | "share",
  isLive: boolean,
): { amount: number; earnKind: string } {
  const liveOn = isLive && settings.liveEarnEnabled !== false;
  const map = {
    view: {
      live: settings.liveRateViewCents,
      social: settings.rateViewCents,
      liveKind: "live_view",
      socialKind: "social_view",
    },
    like: {
      live: settings.liveRateLikeCents,
      social: settings.rateLikeCents,
      liveKind: "live_like",
      socialKind: "social_like",
    },
    comment: {
      live: settings.liveRateCommentCents,
      social: settings.rateCommentCents,
      liveKind: "live_comment",
      socialKind: "social_comment",
    },
    share: {
      live: settings.liveRateShareCents,
      social: settings.rateShareCents,
      liveKind: "live_share",
      socialKind: "social_share",
    },
  }[kind];
  if (liveOn && map.live > 0) return { amount: map.live, earnKind: map.liveKind };
  return { amount: map.social, earnKind: map.socialKind };
}

export async function bumpPostEngagement(postId: string) {
  const sql = await getSql();
  const settings = await getSocialSettings();
  try {
    const rows = await sql`
      select id, user_id, monetized,
        coalesce(views,0)+coalesce(likes,0)+coalesce(comments,0)+coalesce(shares,0) as eng
      from social_posts where id = ${postId}
    `;
    if (!rows[0]) return;
    const eng = num(rows[0].eng);
    await sql`update social_posts set engagement_total = ${eng} where id = ${postId}`;
    const authorId = text(rows[0].user_id);
    if (!(await canAuthorEarn(sql, authorId, flag(rows[0].monetized)))) return;
    const unit = Math.max(100, settings.engagementUnit || 5000);
    const rate = Math.max(0, settings.rateEngagementUnitCents || 0);
    if (rate <= 0) return;
    const unitsEarned = Math.floor(eng / unit);
    if (unitsEarned < 1) return;
    for (let i = 1; i <= unitsEarned; i++) {
      try {
        const ins = await sql`
          insert into social_engagement_credits (post_id, unit_index, author_id, amount_cents)
          values (${postId}, ${i}, ${authorId}, ${rate})
          on conflict do nothing
          returning unit_index
        `;
        if (ins[0]) {
          await awardSocial(sql, authorId, postId, "social_engagement_unit", rate, `eng:${postId}:${i}`, `Engagement unit ${i} (${unit} interactions)`);
        }
      } catch { break; }
    }
  } catch { /* schema not migrated yet */ }
}

async function canAuthorEarn(sql: Awaited<ReturnType<typeof getSql>>, authorId: string, postMonetized: boolean) {
  const settings = await getSocialSettings();
  if (!settings.earnEnabled) return false;
  if (postMonetized) return true;
  if (settings.earnWithoutMonetized) return true;
  const p = await sql`select social_monetized from profiles where user_id = ${authorId}`;
  return flag(p[0]?.social_monetized);
}

export type SocialPostCard = {
  id: string;
  userId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  body: string;
  imageUrl: string;
  category: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  likedByMe: boolean;
  createdAt: string;
  monetized: boolean;
  postKind: string;
  quoteBg: string;
  quoteFg: string;
  hashtags: string;
  engagementTotal: number;
};

export async function listFeed(opts: {
  cursor?: string;
  limit?: number;
  category?: string;
  viewerId?: string;
}): Promise<{ posts: SocialPostCard[]; nextCursor: string | null }> {
  const settings = await getSocialSettings();
  if (!settings.enabled) return { posts: [], nextCursor: null };
  const sql = await getSql();
  const limit = Math.min(settings.pageSize, opts.limit || settings.pageSize);
  const cat = opts.category ? clean(opts.category, 40) : "";
  const cursor = opts.cursor || "";

  const rows = cursor
    ? cat
      ? await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.is_community_update = false and sp.status = 'published' and sp.category = ${cat} and sp.created_at < ${cursor}
          order by sp.created_at desc limit ${limit + 1}
        `
      : await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.is_community_update = false and sp.status = 'published' and sp.created_at < ${cursor}
          order by sp.created_at desc limit ${limit + 1}
        `
    : cat
      ? await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.is_community_update = false and sp.status = 'published' and sp.category = ${cat}
          order by sp.created_at desc limit ${limit + 1}
        `
      : await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.is_community_update = false and sp.status = 'published'
          order by sp.created_at desc limit ${limit + 1}
        `;

  const hasMore = rows.length > limit;
  const slice = hasMore ? rows.slice(0, limit) : rows;
  let liked = new Set<string>();
  if (opts.viewerId && slice.length) {
    const ids = slice.map((r: any) => text(r.id));
    const likes = await sql`
      select post_id from social_likes where user_id = ${opts.viewerId} and post_id = any(${ids})
    `;
    liked = new Set(likes.map((l: any) => text(l.post_id)));
  }

  const posts: SocialPostCard[] = slice.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    authorName: text(r.display_name),
    authorHandle: text(r.handle),
    authorAvatar: text(r.avatar_url),
    body: text(r.body),
    imageUrl: text(r.image_url),
    category: text(r.category),
    views: num(r.views),
    likes: num(r.likes),
    comments: num(r.comments),
    shares: num(r.shares),
    likedByMe: liked.has(text(r.id)),
    createdAt: String(r.created_at),
    monetized: flag(r.monetized),
    postKind: text(r.post_kind) || "normal",
    quoteBg: text(r.quote_bg),
    quoteFg: text(r.quote_fg),
    hashtags: text(r.hashtags),
    engagementTotal: num(r.engagement_total),
  }));

  const nextCursor = hasMore && posts.length ? posts[posts.length - 1].createdAt : null;
  return { posts, nextCursor };
}

export async function createPost(input: {
  userId: string;
  body: string;
  imageUrl: string;
  category?: string;
  postKind?: string;
  quoteBg?: string;
}): Promise<{ ok: boolean; message: string; postId?: string }> {
  const settings = await getSocialSettings();
  if (!settings.enabled) return { ok: false, message: "Community feed is disabled." };
  const sql = await getSql();
  const body = clean(input.body, 2000);
  const imageUrl = clean(input.imageUrl, 800);
  if (!body && !imageUrl) return { ok: false, message: "Write something or add a photo." };

  // Short quote posts may use a background; long posts never get a colored background
  let postKind = clean(input.postKind || "normal", 20) || "normal";
  let quoteBg = clean(input.quoteBg || "", 40);
  let quoteFg = "";
  if (postKind === "quote") {
    if (body.length > settings.quoteMaxChars) {
      postKind = "normal";
      quoteBg = "";
    } else if (quoteBg) {
      try {
        const bg = await sql`select fg from social_quote_backgrounds where key = ${quoteBg} and enabled = true limit 1`;
        if (bg[0]) quoteFg = text(bg[0].fg);
        else quoteBg = "";
      } catch {
        /* table may not exist yet */
      }
    }
  } else {
    quoteBg = "";
  }

  // Extract hashtags from body
  const tagMatches = body.match(/#([a-zA-Z0-9_]{2,40})/g) || [];
  const tags = Array.from(new Set(tagMatches.map((x) => x.slice(1).toLowerCase()))).slice(0, 12);
  const hashtags = tags.join(" ");

  let status = "published";
  let nsfwScore = 0;
  let moderationNote = "";

  if (imageUrl && settings.nsfwBlock) {
    const mod = await moderateImage(imageUrl);
    nsfwScore = mod.score;
    if (mod.blocked) {
      return { ok: false, message: "This photo was blocked: adult or nude content is not allowed." };
    }
    if (mod.score >= 0.35) {
      status = "pending";
      moderationNote = "Held for review (possible sensitive content).";
    }
  }

  const author = await sql`select social_monetized, social_followers from profiles where user_id = ${input.userId}`;
  let followers = num(author[0]?.social_followers);
  let isMonetized = flag(author[0]?.social_monetized);
  // Auto-unlock monetization at threshold
  if (!isMonetized && followers >= settings.monetizeMinFollowers) {
    await sql`update profiles set social_monetized = true where user_id = ${input.userId}`;
    isMonetized = true;
  }
  const monetized = isMonetized || followers >= settings.monetizeMinFollowers;

  const id = crypto.randomUUID();
  const category = clean(input.category || settings.slug, 40) || "memes";
  await sql`
    insert into social_posts (
      id, user_id, body, image_url, category, status, moderation_note, nsfw_score, monetized,
      post_kind, quote_bg, quote_fg, hashtags
    ) values (
      ${id}, ${input.userId}, ${body}, ${imageUrl}, ${category}, ${status},
      ${moderationNote}, ${nsfwScore}, ${monetized},
      ${postKind}, ${quoteBg}, ${quoteFg}, ${hashtags}
    )
  `;

  // Index hashtags
  for (const tag of tags) {
    try {
      await sql`
        insert into social_hashtags (tag, post_count) values (${tag}, 1)
        on conflict (tag) do update set post_count = social_hashtags.post_count + 1
      `;
    } catch { /* */ }
  }

  try {
    const { invalidatePublicPages } = await import("./page-cache");
    invalidatePublicPages();
  } catch {
    /* optional */
  }

  if (status === "pending") {
    return { ok: true, message: "Post submitted for review.", postId: id };
  }
  return { ok: true, message: "Posted.", postId: id };
}

export async function recordPostView(postId: string, viewerKey: string, viewerId?: string) {
  const sql = await getSql();
  const inserted = await sql`
    insert into social_views (post_id, viewer_key, view_date, user_id)
    values (${postId}, ${viewerKey.slice(0, 80)}, current_date, ${viewerId || null})
    on conflict do nothing
    returning post_id
  `;
  if (!inserted.length) return;
  await sql`update social_posts set views = views + 1 where id = ${postId} and status = 'published'`;

  const post = await sql`select user_id, monetized from social_posts where id = ${postId}`;
  if (!post[0]) return;
  const authorId = text(post[0].user_id);
  if (viewerId && viewerId === authorId) return;
  if (!(await canAuthorEarn(sql, authorId, flag(post[0].monetized)))) return;
  const settings = await getSocialSettings();
  await awardSocial(
    sql,
    authorId,
    postId,
    "social_view",
    settings.rateViewCents,
    `sv:${postId}:${viewerKey.slice(0, 40)}:${new Date().toISOString().slice(0, 10)}`,
    "Social post view",
  );
  try { await bumpPostEngagement(postId); } catch { /* */ }
}

export async function togglePostLike(userId: string, postId: string): Promise<{ liked: boolean; likes: number }> {
  const sql = await getSql();
  const existing = await sql`select 1 from social_likes where post_id = ${postId} and user_id = ${userId}`;
  if (existing[0]) {
    await sql`delete from social_likes where post_id = ${postId} and user_id = ${userId}`;
    await sql`update social_posts set likes = greatest(0, likes - 1) where id = ${postId}`;
    await sql`delete from earnings where ref_key = ${`sl:${postId}:${userId}`}`;
  } else {
    await sql`insert into social_likes (post_id, user_id) values (${postId}, ${userId}) on conflict do nothing`;
    await sql`update social_posts set likes = likes + 1 where id = ${postId}`;
    const post = await sql`select user_id, monetized, live_status, media_kind from social_posts where id = ${postId}`;
    if (post[0] && text(post[0].user_id) !== userId) {
        const isLive = text(post[0].live_status) === "live" || text(post[0].media_kind) === "live";
      if (await canAuthorEarn(sql, text(post[0].user_id), flag(post[0].monetized))) {
        const settings = await getSocialSettings();
        const { amount, earnKind } = effectiveEngagementRate(settings, "like", isLive);
        await awardSocial(
          sql,
          text(post[0].user_id),
          postId,
          earnKind,
          amount,
          `sl:${postId}:${userId}`,
          isLive ? "Live like" : "Social post like",
        );
      }
      if (isLive) {
        try {
          const { awardViewerLivePoints } = await import("./live-admin-earn.server");
          await awardViewerLivePoints(userId, postId, "like", 1, `vl:like:${postId}:${userId}`);
        } catch { /* */ }
      }
    }
  }
  const c = await sql`select likes from social_posts where id = ${postId}`;
  try { await bumpPostEngagement(postId); } catch { /* */ }
  return { liked: !existing[0], likes: num(c[0]?.likes) };
}

export async function addPostComment(userId: string, postId: string, bodyRaw: string) {
  const body = clean(bodyRaw, 1000);
  if (body.length < 1) throw new Error("Write a comment.");
  try {
    const { assertCanCommentOnLive } = await import("./live-tiktok.server");
    await assertCanCommentOnLive(postId, userId);
  } catch (e) {
    if (e instanceof Error && (
      e.message.includes("muted") ||
      e.message.includes("blocked") ||
      e.message.includes("comments off")
    )) throw e;
  }
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into social_comments (id, post_id, user_id, body) values (${id}, ${postId}, ${userId}, ${body})
  `;
  await sql`update social_posts set comments = comments + 1 where id = ${postId}`;
  const post = await sql`select user_id, monetized, live_status, media_kind from social_posts where id = ${postId}`;
  if (post[0] && text(post[0].user_id) !== userId) {
        const isLive = text(post[0].live_status) === "live" || text(post[0].media_kind) === "live";
    if (await canAuthorEarn(sql, text(post[0].user_id), flag(post[0].monetized))) {
      const settings = await getSocialSettings();
      const { amount, earnKind } = effectiveEngagementRate(settings, "comment", isLive);
      await awardSocial(
        sql,
        text(post[0].user_id),
        postId,
        earnKind,
        amount,
        `sc:${id}`,
        isLive ? "Live comment" : "Social post comment",
      );
    }
    if (isLive) {
      try {
        const { awardViewerLivePoints } = await import("./live-admin-earn.server");
        await awardViewerLivePoints(userId, postId, "comment", 2, `vl:comment:${id}`);
      } catch { /* */ }
    }
  }
  try { await bumpPostEngagement(postId); } catch { /* */ }
  return id;
}

export async function listPostComments(postId: string) {
  const sql = await getSql();
  const rows = await sql`
    select c.id, c.body, c.created_at, c.user_id, p.display_name, p.handle, p.avatar_url
    from social_comments c
    join profiles p on p.user_id = c.user_id
    where c.post_id = ${postId} and c.status = 'visible'
      and coalesce(c.hidden, false) = false
    order by c.created_at asc limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    body: text(r.body),
    createdAt: String(r.created_at),
    authorName: text(r.display_name),
    authorHandle: text(r.handle),
    authorAvatar: text(r.avatar_url),
  }));
}

export async function sharePost(userId: string, postId: string) {
  const sql = await getSql();
  const inserted = await sql`
    insert into social_shares (post_id, user_id) values (${postId}, ${userId})
    on conflict do nothing returning post_id
  `;
  if (!inserted.length) return;
  await sql`update social_posts set shares = shares + 1 where id = ${postId}`;
  const post = await sql`
    select user_id, monetized, live_status, media_kind, body, image_url, video_url
    from social_posts where id = ${postId}
  `;
  if (post[0] && text(post[0].user_id) !== userId) {
        const isLive = text(post[0].live_status) === "live" || text(post[0].media_kind) === "live";
    if (await canAuthorEarn(sql, text(post[0].user_id), flag(post[0].monetized))) {
      const settings = await getSocialSettings();
      const { amount, earnKind } = effectiveEngagementRate(settings, "share", isLive);
      await awardSocial(
        sql,
        text(post[0].user_id),
        postId,
        earnKind,
        amount,
        `ssh:${postId}:${userId}`,
        isLive ? "Live share" : "Social post share",
      );
    }
    if (isLive) {
      try {
        const { awardViewerLivePoints } = await import("./live-admin-earn.server");
        await awardViewerLivePoints(userId, postId, "share", 3, `vl:share:${postId}:${userId}`);
      } catch { /* */ }
    }
  }

  // Create a feed-visible reshare so more people see the original (esp. live) in open feed
  try {
    const shareId = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
    const isLive = post[0] && (text(post[0].live_status) === "live" || text(post[0].media_kind) === "live");
    const origBody = text(post[0]?.body).slice(0, 200);
    const shareBody = isLive
      ? `Shared a live${origBody ? `: ${origBody}` : ""}`
      : origBody
        ? `Shared: ${origBody}`
        : "Shared a post";
    await sql`
      insert into social_posts (
        id, user_id, body, image_url, video_url, category, status,
        media_kind, live_status, shared_post_id
      ) values (
        ${shareId}, ${userId}, ${shareBody.slice(0, 500)},
        ${text(post[0]?.image_url).slice(0, 2000)},
        ${text(post[0]?.video_url).slice(0, 2000)},
        'open', 'published',
        ${isLive ? "live" : "text"},
        ${isLive ? "live" : ""},
        ${postId}
      )
    `;
  } catch {
    /* shared_post_id column may be missing on older DBs */
  }
}

// ── Friends ────────────────────────────────────────────────────────

export async function sendFriendRequest(fromId: string, toId: string) {
  if (fromId === toId) throw new Error("Cannot friend yourself.");
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into social_friendships (id, requester_id, addressee_id, status)
    values (${id}, ${fromId}, ${toId}, 'pending')
    on conflict (requester_id, addressee_id) do nothing
  `;
  return "Friend request sent.";
}

export async function respondFriendRequest(userId: string, requestId: string, accept: boolean) {
  const sql = await getSql();
  const rows = await sql`select * from social_friendships where id = ${requestId} and addressee_id = ${userId}`;
  if (!rows[0]) throw new Error("Request not found.");
  if (accept) {
    await sql`
      update social_friendships set status = 'accepted', accepted_at = now() where id = ${requestId}
    `;
    // also follow each other lightly
    const a = text(rows[0].requester_id);
    const b = userId;
    await sql`insert into social_follows (follower_id, following_id) values (${a}, ${b}) on conflict do nothing`;
    await sql`insert into social_follows (follower_id, following_id) values (${b}, ${a}) on conflict do nothing`;
    await sql`update profiles set social_followers = social_followers + 1 where user_id in (${a}, ${b})`;
    await sql`update profiles set social_following = social_following + 1 where user_id in (${a}, ${b})`;
    await maybeAutoMonetize(sql, a);
    await maybeAutoMonetize(sql, b);
    return "Friend request accepted.";
  }
  await sql`update social_friendships set status = 'declined' where id = ${requestId}`;
  return "Friend request declined.";
}

async function maybeAutoMonetize(sql: Awaited<ReturnType<typeof getSql>>, userId: string) {
  const settings = await getSocialSettings();
  const p = await sql`select social_followers, social_monetized from profiles where user_id = ${userId}`;
  if (!p[0] || flag(p[0].social_monetized)) return;
  if (num(p[0].social_followers) >= settings.monetizeMinFollowers) {
    await sql`update profiles set social_monetized = true where user_id = ${userId}`;
    await sql`update social_posts set monetized = true where user_id = ${userId} and status = 'published'`;
  }
}

export async function listFriendRequests(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select f.id, f.created_at, p.display_name, p.handle, p.avatar_url, p.user_id
    from social_friendships f
    join profiles p on p.user_id = f.requester_id
    where f.addressee_id = ${userId} and f.status = 'pending'
    order by f.created_at desc limit 30
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    name: text(r.display_name),
    handle: text(r.handle),
    avatar: text(r.avatar_url),
    createdAt: String(r.created_at),
  }));
}

export async function listFriends(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select p.user_id, p.display_name, p.handle, p.avatar_url
    from social_friendships f
    join profiles p on p.user_id = case when f.requester_id = ${userId} then f.addressee_id else f.requester_id end
    where f.status = 'accepted' and (f.requester_id = ${userId} or f.addressee_id = ${userId})
    order by p.display_name limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    userId: text(r.user_id),
    name: text(r.display_name),
    handle: text(r.handle),
    avatar: text(r.avatar_url),
  }));
}

export async function mySocialStats(userId: string) {
  const sql = await getSql();
  const p = await sql`
    select display_name, handle, avatar_url, social_followers, social_following, social_monetized
    from profiles where user_id = ${userId}
  `;
  const posts = await sql`
    select count(*)::int as n, coalesce(sum(views),0)::int as views, coalesce(sum(likes),0)::int as likes,
      coalesce(sum(comments),0)::int as comments, coalesce(sum(shares),0)::int as shares
    from social_posts where user_id = ${userId} and status = 'published'
  `;
  const earn = await sql`
    select coalesce(sum(amount_cents),0)::int as cents
    from earnings
    where user_id = ${userId}
      and kind in ('social_view','social_like','social_comment','social_share')
      and coalesce(status,'available') = 'available'
  `;
  return {
    profile: p[0]
      ? {
          name: text(p[0].display_name),
          handle: text(p[0].handle),
          avatar: text(p[0].avatar_url),
          followers: num(p[0].social_followers),
          following: num(p[0].social_following),
          monetized: flag(p[0].social_monetized),
        }
      : null,
    posts: num(posts[0]?.n),
    views: num(posts[0]?.views),
    likes: num(posts[0]?.likes),
    comments: num(posts[0]?.comments),
    shares: num(posts[0]?.shares),
    earnedCents: num(earn[0]?.cents),
    settings: await getSocialSettings(),
  };
}

export async function adminListPendingPosts(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor"].includes(text(me[0].role))) throw new Error("Staff only.");
  const rows = await sql`
    select sp.*, p.display_name, p.handle
    from social_posts sp join profiles p on p.user_id = sp.user_id
    where sp.status = 'pending' order by sp.created_at asc limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    body: text(r.body),
    imageUrl: text(r.image_url),
    author: text(r.display_name),
    handle: text(r.handle),
    nsfwScore: num(r.nsfw_score),
    note: text(r.moderation_note),
    createdAt: String(r.created_at),
  }));
}

export async function adminModeratePost(adminId: string, postId: string, decision: "published" | "rejected" | "hidden") {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor"].includes(text(me[0].role))) throw new Error("Staff only.");
  await sql`update social_posts set status = ${decision}, updated_at = now() where id = ${postId}`;
  return `Post marked ${decision}.`;
}

// ── Server functions ───────────────────────────────────────────────


export async function unfriend(userId: string, otherUserId: string) {
  const sql = await getSql();
  await sql`
    delete from social_friendships
    where (requester_id = ${userId} and addressee_id = ${otherUserId})
       or (requester_id = ${otherUserId} and addressee_id = ${userId})
  `;
  return "Unfriended.";
}

export async function unfollowSocialUser(followerId: string, followingId: string) {
  const sql = await getSql();
  const del = await sql`
    delete from social_follows where follower_id = ${followerId} and following_id = ${followingId}
    returning following_id
  `;
  if (del[0]) {
    await sql`update profiles set social_followers = greatest(0, social_followers - 1) where user_id = ${followingId}`;
    await sql`update profiles set social_following = greatest(0, social_following - 1) where user_id = ${followerId}`;
  }
  return "Unfollowed.";
}

export const socialSettingsPublicFn = createServerFn({ method: "GET" }).handler(() => getSocialSettings());

export const socialFeedFn = createServerFn({ method: "GET" })
  .inputValidator((d: { cursor?: string; category?: string } | undefined) => d || {})
  .handler(async ({ data }) => listFeed({ cursor: data?.cursor, category: data?.category }));

export const socialFeedAuthFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .inputValidator((d: { cursor?: string; category?: string } | undefined) => d || {})
  .handler(async ({ context, data }) =>
    listFeed({ cursor: data?.cursor, category: data?.category, viewerId: context.userId }),
  );

export const createSocialPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { body: string; imageUrl: string; category?: string; postKind?: string; quoteBg?: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) return { ok: false, message: "Sign in to post." };
    return createPost({
      userId: context.userId,
      body: data.body,
      imageUrl: data.imageUrl,
      category: data.category,
      postKind: data.postKind,
      quoteBg: data.quoteBg,
    });
  });

export const socialViewFn = createServerFn({ method: "POST" })
  .inputValidator((d: { postId: string; viewerKey: string }) => d)
  .handler(async ({ data }) => {
    await recordPostView(data.postId, data.viewerKey);
    return { ok: true };
  });

export const socialLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { postId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return togglePostLike(context.userId, data.postId);
  });

export const socialCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { postId: string; body: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    await addPostComment(context.userId, data.postId, data.body);
    return listPostComments(data.postId);
  });

export const socialCommentsFn = createServerFn({ method: "GET" })
  .inputValidator((d: { postId: string }) => d)
  .handler(({ data }) => listPostComments(data.postId));

export const socialShareFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { postId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    await sharePost(context.userId, data.postId);
    return { ok: true };
  });

export const friendRequestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { toUserId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return sendFriendRequest(context.userId, data.toUserId);
  });

export const friendRespondFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { requestId: string; accept: boolean }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return respondFriendRequest(context.userId, data.requestId, data.accept);
  });

export const friendRequestsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) return [];
    return listFriendRequests(context.userId);
  });

export const friendsListFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) return [];
    return listFriends(context.userId);
  });

export const mySocialStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return mySocialStats(context.userId);
  });

export const saveSocialSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return saveSocialSettings(context.userId, data);
  });

export const socialSettingsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return getSocialSettings();
  });

export const adminPendingSocialFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminListPendingPosts(context.userId);
  });

export const adminModerateSocialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { postId: string; decision: "published" | "rejected" | "hidden" }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminModeratePost(context.userId, data.postId, data.decision);
  });


export const unfriendFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { otherUserId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return unfriend(context.userId, data.otherUserId);
  });

export const unfollowSocialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { followingId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return unfollowSocialUser(context.userId, data.followingId);
  });



export async function listQuoteBackgrounds() {
  try {
    const sql = await getSql();
    const rows = await sql`select key, label, css, fg from social_quote_backgrounds where enabled = true order by sort_order`;
    return rows.map((r: any) => ({ key: text(r.key), label: text(r.label), css: text(r.css), fg: text(r.fg) }));
  } catch {
    return [
      { key: "blue", label: "Ocean blue", css: "linear-gradient(135deg,#1b74e4,#2d88ff)", fg: "#ffffff" },
      { key: "purple", label: "Purple dusk", css: "linear-gradient(135deg,#6a11cb,#2575fc)", fg: "#ffffff" },
      { key: "sunset", label: "Sunset", css: "linear-gradient(135deg,#f12711,#f5af19)", fg: "#ffffff" },
      { key: "midnight", label: "Midnight", css: "linear-gradient(135deg,#232526,#414345)", fg: "#ffffff" },
      { key: "rose", label: "Rose", css: "linear-gradient(135deg,#c33764,#1d2671)", fg: "#ffffff" },
    ];
  }
}

export async function followHashtag(userId: string, rawTag: string) {
  const tag = clean(rawTag, 40).toLowerCase().replace(/^#/, "");
  if (tag.length < 2) throw new Error("Invalid hashtag");
  const sql = await getSql();
  await sql`
    insert into social_hashtags (tag, follower_count) values (${tag}, 1)
    on conflict (tag) do update set follower_count = social_hashtags.follower_count + 1
  `;
  await sql`
    insert into social_hashtag_follows (user_id, tag) values (${userId}, ${tag})
    on conflict do nothing
  `;
  return { ok: true, tag };
}

export async function followUser(userId: string, targetId: string) {
  const target = clean(targetId, 80);
  if (!target || target === userId) throw new Error("Invalid user");
  const sql = await getSql();
  const ins = await sql`
    insert into social_follows (follower_id, following_id) values (${userId}, ${target})
    on conflict do nothing
    returning following_id
  `;
  if (ins[0]) {
    await sql`update profiles set social_followers = social_followers + 1 where user_id = ${target}`;
    const settings = await getSocialSettings();
    const pr = await sql`select social_followers, social_monetized from profiles where user_id = ${target}`;
    if (pr[0] && !flag(pr[0].social_monetized) && num(pr[0].social_followers) >= settings.monetizeMinFollowers) {
      await sql`update profiles set social_monetized = true where user_id = ${target}`;
    }
  }
  return { ok: true };
}

export async function encourageFollow(friendIdRaw: string) {
  const friendId = clean(friendIdRaw, 80);
  try {
    const sql = await getSql();
    await sql`
      insert into notifications (id, user_id, kind, title, body, link, created_at)
      values (
        ${crypto.randomUUID()}, ${friendId}, 'follow_nudge',
        'Follow suggestion',
        'A friend encouraged you to connect on Community.',
        ${"/community"}, now()
      )
    `;
  } catch { /* optional */ }
  return { ok: true, message: "Encouragement sent." };
}

export async function getMyCreatorDashboard(userId: string) {
  const sql = await getSql();
  const settings = await getSocialSettings();
  const prof = await sql`
    select display_name, handle, avatar_url, social_followers, social_monetized,
      payment_method, payment_details, payment_phone, payment_name, social_auto_batch_opt_in
    from profiles where user_id = ${userId}
  `;
  const pr = prof[0] || {};
  let available = 0, pending = 0, paid = 0;
  try {
    const bal = await sql`
      select
        coalesce(sum(case when status = 'available' then amount_cents else 0 end),0)::int as available,
        coalesce(sum(case when status = 'pending' then amount_cents else 0 end),0)::int as pending
      from earnings where user_id = ${userId}
        and kind in ('social_view','social_like','social_comment','social_share','social_engagement_unit')
    `;
    available = num(bal[0]?.available);
    pending = num(bal[0]?.pending);
    const po = await sql`
      select coalesce(sum(amount_cents),0)::int as s from payouts
      where user_id = ${userId} and status in ('paid','complete','processing')
    `;
    paid = num(po[0]?.s);
  } catch { /* optional */ }
  const posts = await sql`
    select count(*)::int as c, coalesce(sum(views),0)::int as v,
      coalesce(sum(likes),0)::int as l, coalesce(sum(comments),0)::int as cm,
      coalesce(sum(shares),0)::int as sh
    from social_posts where user_id = ${userId} and status = 'published'
  `;
  let tags: string[] = [];
  try {
    const tf = await sql`select tag from social_hashtag_follows where user_id = ${userId} order by created_at desc limit 50`;
    tags = tf.map((r: any) => text(r.tag));
  } catch { /* optional */ }
  return {
    settings: {
      monetizeMinFollowers: settings.monetizeMinFollowers,
      engagementUnit: settings.engagementUnit,
      rateEngagementUnitCents: settings.rateEngagementUnitCents,
      minWithdrawCents: settings.minWithdrawCents,
      autoBatchEnabled: settings.autoBatchEnabled,
      autoBatchDay: settings.autoBatchDay,
      userWithdrawEnabled: settings.userWithdrawEnabled,
      currency: settings.currency,
    },
    profile: {
      displayName: text(pr.display_name), handle: text(pr.handle), avatarUrl: text(pr.avatar_url),
      followers: num(pr.social_followers),
      monetized: flag(pr.social_monetized) || num(pr.social_followers) >= settings.monetizeMinFollowers,
      paymentMethod: text(pr.payment_method), paymentDetails: text(pr.payment_details),
      paymentPhone: text(pr.payment_phone), paymentName: text(pr.payment_name),
      autoBatchOptIn: pr.social_auto_batch_opt_in == null ? true : flag(pr.social_auto_batch_opt_in),
    },
    balance: { available, pending, paid },
    stats: {
      posts: num(posts[0]?.c), views: num(posts[0]?.v), likes: num(posts[0]?.l),
      comments: num(posts[0]?.cm), shares: num(posts[0]?.sh),
    },
    followedTags: tags,
  };
}

export async function saveCreatorPayment(userId: string, data: {
  paymentMethod: string; paymentDetails: string; paymentPhone?: string;
  paymentName?: string; autoBatchOptIn?: boolean;
}) {
  const sql = await getSql();
  await sql`
    update profiles set
      payment_method = ${clean(data.paymentMethod, 40)},
      payment_details = ${clean(data.paymentDetails, 500)},
      payment_phone = ${clean(data.paymentPhone || "", 40)},
      payment_name = ${clean(data.paymentName || "", 120)},
      social_auto_batch_opt_in = ${data.autoBatchOptIn !== false}
    where user_id = ${userId}
  `;
  return { ok: true, message: "Payment details saved." };
}

export async function runSocialAutoBatch(actorId = "system") {
  const sql = await getSql();
  const settings = await getSocialSettings();
  if (!settings.autoBatchEnabled) return { ok: false, message: "Auto-batch disabled." };
  const minCents = settings.minWithdrawCents;
  const period = new Date().toISOString().slice(0, 7);
  const candidates = await sql`
    select p.user_id, p.display_name, p.payment_method, p.payment_details, p.payment_phone,
      coalesce((
        select sum(amount_cents) from earnings e
        where e.user_id = p.user_id and e.status = 'available'
          and e.kind in ('social_view','social_like','social_comment','social_share','social_engagement_unit')
      ), 0)::int as bal
    from profiles p
    where (p.social_monetized = true or p.social_followers >= ${settings.monetizeMinFollowers})
      and coalesce(p.social_auto_batch_opt_in, true) = true
      and coalesce(p.payment_method, '') <> ''
  `;
  let usersPaid = 0;
  let totalCents = 0;
  const batchId = crypto.randomUUID();
  for (const c of candidates) {
    const bal = num(c.bal);
    if (bal < minCents) continue;
    const method = text(c.payment_method);
    const details = text(c.payment_details) || text(c.payment_phone);
    const payoutId = crypto.randomUUID();
    try {
      await sql`
        insert into payouts (id, user_id, amount_cents, method, status, period, detail, batch_id)
        values (
          ${payoutId}, ${text(c.user_id)}, ${bal}, ${method}, 'pending', ${period},
          ${`Social auto-batch → ${details}`.slice(0, 200)}, ${batchId}
        )
      `;
      await sql`
        update earnings set status = 'paid'
        where user_id = ${text(c.user_id)} and status = 'available'
          and kind in ('social_view','social_like','social_comment','social_share','social_engagement_unit')
      `;
      usersPaid += 1;
      totalCents += bal;
    } catch (e) {
      console.error("[social-auto-batch]", e);
    }
  }
  try {
    await sql`
      insert into social_auto_batch_runs (id, period, users_paid, total_cents, detail, status)
      values (${batchId}, ${period}, ${usersPaid}, ${totalCents}, ${`actor=${actorId}`}, 'ok')
    `;
  } catch { /* */ }
  return { ok: true, batchId, usersPaid, totalCents, period };
}

export async function runSocialAutoBatchForAdmin(userId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${userId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  return runSocialAutoBatch(userId);
}

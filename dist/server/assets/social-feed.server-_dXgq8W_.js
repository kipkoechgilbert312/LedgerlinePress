import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as awardSocial } from "./social-feed-rewards.server-DbRsnXi6.js";
//#region src/lib/news/social-feed.server.ts
/**
* Facebook-style community feed: posts, friends, interactions, earnings, NSFW gate.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
async function getSocialSettings() {
	const sql = await getSql();
	try {
		const r = (await sql`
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
    `)[0] || {};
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
			monetizeMinFollowers: Math.max(0, num(r.social_monetize_min_followers) || 1e3),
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
			engagementUnit: Math.max(100, num(r.social_engagement_unit) || 5e3),
			rateEngagementUnitCents: Math.max(0, num(r.social_rate_engagement_unit_cents) || 100),
			autoBatchEnabled: r.social_auto_batch_enabled == null ? true : flag(r.social_auto_batch_enabled),
			autoBatchDay: Math.min(28, Math.max(1, num(r.social_auto_batch_day) || 28)),
			minWithdrawCents: Math.max(0, num(r.social_min_withdraw_cents) || 5e4),
			userWithdrawEnabled: flag(r.social_user_withdraw_enabled),
			quoteMaxChars: Math.min(500, Math.max(40, num(r.social_quote_max_chars) || 280)),
			openFeedEnabled: r.social_open_feed_enabled == null ? true : flag(r.social_open_feed_enabled)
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
			monetizeMinFollowers: 1e3,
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
			engagementUnit: 5e3,
			rateEngagementUnitCents: 100,
			autoBatchEnabled: true,
			autoBatchDay: 28,
			minWithdrawCents: 5e4,
			userWithdrawEnabled: false,
			quoteMaxChars: 280,
			openFeedEnabled: true
		};
	}
}
async function saveSocialSettings(adminId, input) {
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
	if (input.moderationApiUrl != null) await sql`update site_settings set social_moderation_api_url = ${String(input.moderationApiUrl).slice(0, 500)} where id = 1`;
	if (input.moderationApiKey != null && input.moderationApiKey !== "") await sql`update site_settings set social_moderation_api_key = ${String(input.moderationApiKey).slice(0, 200)} where id = 1`;
	return "Social feed settings saved.";
}
/** Call external moderation API if configured. Returns score 0–1 (higher = more likely NSFW). */
async function moderateImage(imageUrl) {
	const r = (await (await getSql())`
    select social_nsfw_block, social_moderation_api_url, social_moderation_api_key
    from site_settings where id = 1
  `)[0] || {};
	if (!flag(r.social_nsfw_block)) return {
		score: 0,
		blocked: false,
		detail: "NSFW filter off"
	};
	const apiUrl = text(r.social_moderation_api_url);
	const apiKey = text(r.social_moderation_api_key);
	if (apiUrl) try {
		const res = await fetch(apiUrl, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...apiKey ? { Authorization: `Bearer ${apiKey}` } : {}
			},
			body: JSON.stringify({ url: imageUrl }),
			signal: AbortSignal.timeout(8e3)
		});
		if (res.ok) {
			const data = await res.json();
			let score = num(data.nsfw) || num(data.score) || num(data.adult) || num(data.nudity);
			if (!score && data.nudity && typeof data.nudity === "object") {
				const n = data.nudity;
				score = Math.max(num(n.sexual_activity), num(n.sexual_display), num(n.erotica), num(n.raw));
			}
			const blocked = score >= .55;
			return {
				score,
				blocked,
				detail: blocked ? "Image flagged as adult content" : "OK"
			};
		}
	} catch (e) {
		console.error("[social] moderation API", e);
	}
	const lower = imageUrl.toLowerCase();
	if ([
		"porn",
		"xxx",
		"nude",
		"naked",
		"nsfw",
		"onlyfans",
		"sex-"
	].some((w) => lower.includes(w))) return {
		score: .9,
		blocked: true,
		detail: "Image URL blocked by keyword filter"
	};
	return {
		score: 0,
		blocked: false,
		detail: "No API — pending keyword pass"
	};
}
/** Effective rate for engagement on a post (live uses live_* rates when set, else social rates). */
function effectiveEngagementRate(settings, kind, isLive) {
	const liveOn = isLive && settings.liveEarnEnabled !== false;
	const map = {
		view: {
			live: settings.liveRateViewCents,
			social: settings.rateViewCents,
			liveKind: "live_view",
			socialKind: "social_view"
		},
		like: {
			live: settings.liveRateLikeCents,
			social: settings.rateLikeCents,
			liveKind: "live_like",
			socialKind: "social_like"
		},
		comment: {
			live: settings.liveRateCommentCents,
			social: settings.rateCommentCents,
			liveKind: "live_comment",
			socialKind: "social_comment"
		},
		share: {
			live: settings.liveRateShareCents,
			social: settings.rateShareCents,
			liveKind: "live_share",
			socialKind: "social_share"
		}
	}[kind];
	if (liveOn && map.live > 0) return {
		amount: map.live,
		earnKind: map.liveKind
	};
	return {
		amount: map.social,
		earnKind: map.socialKind
	};
}
async function bumpPostEngagement(postId) {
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
		if (!await canAuthorEarn(sql, authorId, flag(rows[0].monetized))) return;
		const unit = Math.max(100, settings.engagementUnit || 5e3);
		const rate = Math.max(0, settings.rateEngagementUnitCents || 0);
		if (rate <= 0) return;
		const unitsEarned = Math.floor(eng / unit);
		if (unitsEarned < 1) return;
		for (let i = 1; i <= unitsEarned; i++) try {
			if ((await sql`
          insert into social_engagement_credits (post_id, unit_index, author_id, amount_cents)
          values (${postId}, ${i}, ${authorId}, ${rate})
          on conflict do nothing
          returning unit_index
        `)[0]) await awardSocial(sql, authorId, postId, "social_engagement_unit", rate, `eng:${postId}:${i}`, `Engagement unit ${i} (${unit} interactions)`);
		} catch {
			break;
		}
	} catch {}
}
async function canAuthorEarn(sql, authorId, postMonetized) {
	const settings = await getSocialSettings();
	if (!settings.earnEnabled) return false;
	if (postMonetized) return true;
	if (settings.earnWithoutMonetized) return true;
	return flag((await sql`select social_monetized from profiles where user_id = ${authorId}`)[0]?.social_monetized);
}
async function listFeed(opts) {
	const settings = await getSocialSettings();
	if (!settings.enabled) return {
		posts: [],
		nextCursor: null
	};
	const sql = await getSql();
	const limit = Math.min(settings.pageSize, opts.limit || settings.pageSize);
	const cat = opts.category ? clean(opts.category, 40) : "";
	const cursor = opts.cursor || "";
	const rows = cursor ? cat ? await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.status = 'published' and sp.category = ${cat} and sp.created_at < ${cursor}
          order by sp.created_at desc limit ${limit + 1}
        ` : await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.status = 'published' and sp.created_at < ${cursor}
          order by sp.created_at desc limit ${limit + 1}
        ` : cat ? await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.status = 'published' and sp.category = ${cat}
          order by sp.created_at desc limit ${limit + 1}
        ` : await sql`
          select sp.*, p.display_name, p.handle, p.avatar_url
          from social_posts sp
          join profiles p on p.user_id = sp.user_id
          where sp.status = 'published'
          order by sp.created_at desc limit ${limit + 1}
        `;
	const hasMore = rows.length > limit;
	const slice = hasMore ? rows.slice(0, limit) : rows;
	let liked = /* @__PURE__ */ new Set();
	if (opts.viewerId && slice.length) {
		const ids = slice.map((r) => text(r.id));
		const likes = await sql`
      select post_id from social_likes where user_id = ${opts.viewerId} and post_id = any(${ids})
    `;
		liked = new Set(likes.map((l) => text(l.post_id)));
	}
	const posts = slice.map((r) => ({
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
		engagementTotal: num(r.engagement_total)
	}));
	return {
		posts,
		nextCursor: hasMore && posts.length ? posts[posts.length - 1].createdAt : null
	};
}
async function createPost(input) {
	const settings = await getSocialSettings();
	if (!settings.enabled) return {
		ok: false,
		message: "Community feed is disabled."
	};
	const sql = await getSql();
	const body = clean(input.body, 2e3);
	const imageUrl = clean(input.imageUrl, 800);
	if (!body && !imageUrl) return {
		ok: false,
		message: "Write something or add a photo."
	};
	let postKind = clean(input.postKind || "normal", 20) || "normal";
	let quoteBg = clean(input.quoteBg || "", 40);
	let quoteFg = "";
	if (postKind === "quote") {
		if (body.length > settings.quoteMaxChars) {
			postKind = "normal";
			quoteBg = "";
		} else if (quoteBg) try {
			const bg = await sql`select fg from social_quote_backgrounds where key = ${quoteBg} and enabled = true limit 1`;
			if (bg[0]) quoteFg = text(bg[0].fg);
			else quoteBg = "";
		} catch {}
	} else quoteBg = "";
	const tagMatches = body.match(/#([a-zA-Z0-9_]{2,40})/g) || [];
	const tags = Array.from(new Set(tagMatches.map((x) => x.slice(1).toLowerCase()))).slice(0, 12);
	const hashtags = tags.join(" ");
	let status = "published";
	let nsfwScore = 0;
	let moderationNote = "";
	if (imageUrl && settings.nsfwBlock) {
		const mod = await moderateImage(imageUrl);
		nsfwScore = mod.score;
		if (mod.blocked) return {
			ok: false,
			message: "This photo was blocked: adult or nude content is not allowed."
		};
		if (mod.score >= .35) {
			status = "pending";
			moderationNote = "Held for review (possible sensitive content).";
		}
	}
	const author = await sql`select social_monetized, social_followers from profiles where user_id = ${input.userId}`;
	let followers = num(author[0]?.social_followers);
	let isMonetized = flag(author[0]?.social_monetized);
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
	for (const tag of tags) try {
		await sql`
        insert into social_hashtags (tag, post_count) values (${tag}, 1)
        on conflict (tag) do update set post_count = social_hashtags.post_count + 1
      `;
	} catch {}
	try {
		const { invalidatePublicPages } = await import("./page-cache-xenDTy7m.js");
		invalidatePublicPages();
	} catch {}
	if (status === "pending") return {
		ok: true,
		message: "Post submitted for review.",
		postId: id
	};
	return {
		ok: true,
		message: "Posted.",
		postId: id
	};
}
async function recordPostView(postId, viewerKey, viewerId) {
	const sql = await getSql();
	if (!(await sql`
    insert into social_views (post_id, viewer_key, view_date, user_id)
    values (${postId}, ${viewerKey.slice(0, 80)}, current_date, ${viewerId || null})
    on conflict do nothing
    returning post_id
  `).length) return;
	await sql`update social_posts set views = views + 1 where id = ${postId} and status = 'published'`;
	const post = await sql`select user_id, monetized from social_posts where id = ${postId}`;
	if (!post[0]) return;
	const authorId = text(post[0].user_id);
	if (viewerId && viewerId === authorId) return;
	if (!await canAuthorEarn(sql, authorId, flag(post[0].monetized))) return;
	const settings = await getSocialSettings();
	await awardSocial(sql, authorId, postId, "social_view", settings.rateViewCents, `sv:${postId}:${viewerKey.slice(0, 40)}:${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`, "Social post view");
	try {
		await bumpPostEngagement(postId);
	} catch {}
}
async function togglePostLike(userId, postId) {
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
				const { amount, earnKind } = effectiveEngagementRate(await getSocialSettings(), "like", isLive);
				await awardSocial(sql, text(post[0].user_id), postId, earnKind, amount, `sl:${postId}:${userId}`, isLive ? "Live like" : "Social post like");
			}
			if (isLive) try {
				const { awardViewerLivePoints } = await import("./live-admin-earn.server-DD4WB9_-.js");
				await awardViewerLivePoints(userId, postId, "like", 1, `vl:like:${postId}:${userId}`);
			} catch {}
		}
	}
	const c = await sql`select likes from social_posts where id = ${postId}`;
	try {
		await bumpPostEngagement(postId);
	} catch {}
	return {
		liked: !existing[0],
		likes: num(c[0]?.likes)
	};
}
async function addPostComment(userId, postId, bodyRaw) {
	const body = clean(bodyRaw, 1e3);
	if (body.length < 1) throw new Error("Write a comment.");
	try {
		const { assertCanCommentOnLive } = await import("./live-tiktok.server-DK0eaxYV.js");
		await assertCanCommentOnLive(postId, userId);
	} catch (e) {
		if (e instanceof Error && (e.message.includes("muted") || e.message.includes("blocked") || e.message.includes("comments off"))) throw e;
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
			const { amount, earnKind } = effectiveEngagementRate(await getSocialSettings(), "comment", isLive);
			await awardSocial(sql, text(post[0].user_id), postId, earnKind, amount, `sc:${id}`, isLive ? "Live comment" : "Social post comment");
		}
		if (isLive) try {
			const { awardViewerLivePoints } = await import("./live-admin-earn.server-DD4WB9_-.js");
			await awardViewerLivePoints(userId, postId, "comment", 2, `vl:comment:${id}`);
		} catch {}
	}
	try {
		await bumpPostEngagement(postId);
	} catch {}
	return id;
}
async function listPostComments(postId) {
	return (await (await getSql())`
    select c.id, c.body, c.created_at, c.user_id, p.display_name, p.handle, p.avatar_url
    from social_comments c
    join profiles p on p.user_id = c.user_id
    where c.post_id = ${postId} and c.status = 'visible'
      and coalesce(c.hidden, false) = false
    order by c.created_at asc limit 50
  `).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		body: text(r.body),
		createdAt: String(r.created_at),
		authorName: text(r.display_name),
		authorHandle: text(r.handle),
		authorAvatar: text(r.avatar_url)
	}));
}
async function sharePost(userId, postId) {
	const sql = await getSql();
	if (!(await sql`
    insert into social_shares (post_id, user_id) values (${postId}, ${userId})
    on conflict do nothing returning post_id
  `).length) return;
	await sql`update social_posts set shares = shares + 1 where id = ${postId}`;
	const post = await sql`
    select user_id, monetized, live_status, media_kind, body, image_url, video_url
    from social_posts where id = ${postId}
  `;
	if (post[0] && text(post[0].user_id) !== userId) {
		const isLive = text(post[0].live_status) === "live" || text(post[0].media_kind) === "live";
		if (await canAuthorEarn(sql, text(post[0].user_id), flag(post[0].monetized))) {
			const { amount, earnKind } = effectiveEngagementRate(await getSocialSettings(), "share", isLive);
			await awardSocial(sql, text(post[0].user_id), postId, earnKind, amount, `ssh:${postId}:${userId}`, isLive ? "Live share" : "Social post share");
		}
		if (isLive) try {
			const { awardViewerLivePoints } = await import("./live-admin-earn.server-DD4WB9_-.js");
			await awardViewerLivePoints(userId, postId, "share", 3, `vl:share:${postId}:${userId}`);
		} catch {}
	}
	try {
		const shareId = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
		const isLive = post[0] && (text(post[0].live_status) === "live" || text(post[0].media_kind) === "live");
		const origBody = text(post[0]?.body).slice(0, 200);
		await sql`
      insert into social_posts (
        id, user_id, body, image_url, video_url, category, status,
        media_kind, live_status, shared_post_id
      ) values (
        ${shareId}, ${userId}, ${(isLive ? `Shared a live${origBody ? `: ${origBody}` : ""}` : origBody ? `Shared: ${origBody}` : "Shared a post").slice(0, 500)},
        ${text(post[0]?.image_url).slice(0, 2e3)},
        ${text(post[0]?.video_url).slice(0, 2e3)},
        'open', 'published',
        ${isLive ? "live" : "text"},
        ${isLive ? "live" : ""},
        ${postId}
      )
    `;
	} catch {}
}
async function sendFriendRequest(fromId, toId) {
	if (fromId === toId) throw new Error("Cannot friend yourself.");
	await (await getSql())`
    insert into social_friendships (id, requester_id, addressee_id, status)
    values (${crypto.randomUUID()}, ${fromId}, ${toId}, 'pending')
    on conflict (requester_id, addressee_id) do nothing
  `;
	return "Friend request sent.";
}
async function respondFriendRequest(userId, requestId, accept) {
	const sql = await getSql();
	const rows = await sql`select * from social_friendships where id = ${requestId} and addressee_id = ${userId}`;
	if (!rows[0]) throw new Error("Request not found.");
	if (accept) {
		await sql`
      update social_friendships set status = 'accepted', accepted_at = now() where id = ${requestId}
    `;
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
async function maybeAutoMonetize(sql, userId) {
	const settings = await getSocialSettings();
	const p = await sql`select social_followers, social_monetized from profiles where user_id = ${userId}`;
	if (!p[0] || flag(p[0].social_monetized)) return;
	if (num(p[0].social_followers) >= settings.monetizeMinFollowers) {
		await sql`update profiles set social_monetized = true where user_id = ${userId}`;
		await sql`update social_posts set monetized = true where user_id = ${userId} and status = 'published'`;
	}
}
async function listFriendRequests(userId) {
	return (await (await getSql())`
    select f.id, f.created_at, p.display_name, p.handle, p.avatar_url, p.user_id
    from social_friendships f
    join profiles p on p.user_id = f.requester_id
    where f.addressee_id = ${userId} and f.status = 'pending'
    order by f.created_at desc limit 30
  `).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		avatar: text(r.avatar_url),
		createdAt: String(r.created_at)
	}));
}
async function listFriends(userId) {
	return (await (await getSql())`
    select p.user_id, p.display_name, p.handle, p.avatar_url
    from social_friendships f
    join profiles p on p.user_id = case when f.requester_id = ${userId} then f.addressee_id else f.requester_id end
    where f.status = 'accepted' and (f.requester_id = ${userId} or f.addressee_id = ${userId})
    order by p.display_name limit 100
  `).map((r) => ({
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		avatar: text(r.avatar_url)
	}));
}
async function mySocialStats(userId) {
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
		profile: p[0] ? {
			name: text(p[0].display_name),
			handle: text(p[0].handle),
			avatar: text(p[0].avatar_url),
			followers: num(p[0].social_followers),
			following: num(p[0].social_following),
			monetized: flag(p[0].social_monetized)
		} : null,
		posts: num(posts[0]?.n),
		views: num(posts[0]?.views),
		likes: num(posts[0]?.likes),
		comments: num(posts[0]?.comments),
		shares: num(posts[0]?.shares),
		earnedCents: num(earn[0]?.cents),
		settings: await getSocialSettings()
	};
}
async function adminListPendingPosts(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	return (await sql`
    select sp.*, p.display_name, p.handle
    from social_posts sp join profiles p on p.user_id = sp.user_id
    where sp.status = 'pending' order by sp.created_at asc limit 50
  `).map((r) => ({
		id: text(r.id),
		body: text(r.body),
		imageUrl: text(r.image_url),
		author: text(r.display_name),
		handle: text(r.handle),
		nsfwScore: num(r.nsfw_score),
		note: text(r.moderation_note),
		createdAt: String(r.created_at)
	}));
}
async function adminModeratePost(adminId, postId, decision) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	await sql`update social_posts set status = ${decision}, updated_at = now() where id = ${postId}`;
	return `Post marked ${decision}.`;
}
async function unfriend(userId, otherUserId) {
	await (await getSql())`
    delete from social_friendships
    where (requester_id = ${userId} and addressee_id = ${otherUserId})
       or (requester_id = ${otherUserId} and addressee_id = ${userId})
  `;
	return "Unfriended.";
}
async function unfollowSocialUser(followerId, followingId) {
	const sql = await getSql();
	if ((await sql`
    delete from social_follows where follower_id = ${followerId} and following_id = ${followingId}
    returning following_id
  `)[0]) {
		await sql`update profiles set social_followers = greatest(0, social_followers - 1) where user_id = ${followingId}`;
		await sql`update profiles set social_following = greatest(0, social_following - 1) where user_id = ${followerId}`;
	}
	return "Unfollowed.";
}
createServerFn({ method: "GET" }).handler(createSsrRpc("0faac350ae188754aec18e64a94276d4e73a2334ce99e36171a9d5923aef939a"));
createServerFn({ method: "GET" }).inputValidator((d) => d || {}).handler(createSsrRpc("1460cae694425e2332a680f9474037c409e9aaf686b58a00559df90e9fcb002d"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).inputValidator((d) => d || {}).handler(createSsrRpc("dce4c5ee93c2a690e1b97968e00095d66e8fe4fdd8f15de1f14aad8a0b51a2e3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("e05a9a59a5bd94de8162fae1416c00d816f272b7133b0b5b9f8211bdeb62bfd9"));
createServerFn({ method: "POST" }).inputValidator((d) => d).handler(createSsrRpc("ba1f8cf90a3b5e11e390e751f7816755b07f8cad4005b5899349ef06b11845a1"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("87e33323bbdeba30f53e6d5a870971f7ef2b736e4b669640390bd673abca3c5d"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("43002e796401a52b0f02eb5ec288fea3e82ac9bccc16bd49064b348371cdee3b"));
createServerFn({ method: "GET" }).inputValidator((d) => d).handler(createSsrRpc("0ea958ef0bc4056a38f31a35688bfb162eed296016646570523ad75cab5b8dc0"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("13cc34c29307bf153ce6659102f422845eb6366da82c730a53371b200b6fcc11"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("25da40ef7c0265805e67ff091a6ac9642e584a8cc5033ecd20190dda4869e7ec"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("83c5653caab0aa487b4e53d9a4cc295b29fff9a5ae99e3f030b9b00cf65254ea"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b905efca0062adbce115abf1b70b69c85d916e690e0de5fe772933fd2e1d6cde"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0f7fe9654abf7cd717543c91f629ce8f4b16053258e42014a4d6dd85437ceea4"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("7d9e42e329f9dc091ae431481adf8dae8a07e4708e466173d096e6c28c283517"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("3e2d61d8ea9365d89be8ec9f5a4ae21380991fde7a4fa36a19188d4cc7aaf1ff"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("28144c638a61483aa0189b361939640139866c78819de063a1ec2ec9a9efcd73"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bbb4dab68855a9601a0b5bfc8d9130fa58c7d248b71553dedd3da8b013e241fd"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("2bbd8f842ef828224f0c95716dadadb7fec231ab59db63732c85d840c0a8b3bb"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("5247aaf729db6a6e76edd80e68b3f8437d56bb8f5a92a777d19ea70c5e035955"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("539c399c3dfec43c038064f9a75982b5720fbb4343449289445b985694a66a9d"));
async function listQuoteBackgrounds() {
	try {
		return (await (await getSql())`select key, label, css, fg from social_quote_backgrounds where enabled = true order by sort_order`).map((r) => ({
			key: text(r.key),
			label: text(r.label),
			css: text(r.css),
			fg: text(r.fg)
		}));
	} catch {
		return [
			{
				key: "blue",
				label: "Ocean blue",
				css: "linear-gradient(135deg,#1b74e4,#2d88ff)",
				fg: "#ffffff"
			},
			{
				key: "purple",
				label: "Purple dusk",
				css: "linear-gradient(135deg,#6a11cb,#2575fc)",
				fg: "#ffffff"
			},
			{
				key: "sunset",
				label: "Sunset",
				css: "linear-gradient(135deg,#f12711,#f5af19)",
				fg: "#ffffff"
			},
			{
				key: "midnight",
				label: "Midnight",
				css: "linear-gradient(135deg,#232526,#414345)",
				fg: "#ffffff"
			},
			{
				key: "rose",
				label: "Rose",
				css: "linear-gradient(135deg,#c33764,#1d2671)",
				fg: "#ffffff"
			}
		];
	}
}
async function followHashtag(userId, rawTag) {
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
	return {
		ok: true,
		tag
	};
}
async function followUser(userId, targetId) {
	const target = clean(targetId, 80);
	if (!target || target === userId) throw new Error("Invalid user");
	const sql = await getSql();
	if ((await sql`
    insert into social_follows (follower_id, following_id) values (${userId}, ${target})
    on conflict do nothing
    returning following_id
  `)[0]) {
		await sql`update profiles set social_followers = social_followers + 1 where user_id = ${target}`;
		const settings = await getSocialSettings();
		const pr = await sql`select social_followers, social_monetized from profiles where user_id = ${target}`;
		if (pr[0] && !flag(pr[0].social_monetized) && num(pr[0].social_followers) >= settings.monetizeMinFollowers) await sql`update profiles set social_monetized = true where user_id = ${target}`;
	}
	return { ok: true };
}
async function encourageFollow(friendIdRaw) {
	const friendId = clean(friendIdRaw, 80);
	try {
		await (await getSql())`
      insert into notifications (id, user_id, kind, title, body, link, created_at)
      values (
        ${crypto.randomUUID()}, ${friendId}, 'follow_nudge',
        'Follow suggestion',
        'A friend encouraged you to connect on Community.',
        ${"/community"}, now()
      )
    `;
	} catch {}
	return {
		ok: true,
		message: "Encouragement sent."
	};
}
async function getMyCreatorDashboard(userId) {
	const sql = await getSql();
	const settings = await getSocialSettings();
	const pr = (await sql`
    select display_name, handle, avatar_url, social_followers, social_monetized,
      payment_method, payment_details, payment_phone, payment_name, social_auto_batch_opt_in
    from profiles where user_id = ${userId}
  `)[0] || {};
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
		paid = num((await sql`
      select coalesce(sum(amount_cents),0)::int as s from payouts
      where user_id = ${userId} and status in ('paid','complete','processing')
    `)[0]?.s);
	} catch {}
	const posts = await sql`
    select count(*)::int as c, coalesce(sum(views),0)::int as v,
      coalesce(sum(likes),0)::int as l, coalesce(sum(comments),0)::int as cm,
      coalesce(sum(shares),0)::int as sh
    from social_posts where user_id = ${userId} and status = 'published'
  `;
	let tags = [];
	try {
		tags = (await sql`select tag from social_hashtag_follows where user_id = ${userId} order by created_at desc limit 50`).map((r) => text(r.tag));
	} catch {}
	return {
		settings: {
			monetizeMinFollowers: settings.monetizeMinFollowers,
			engagementUnit: settings.engagementUnit,
			rateEngagementUnitCents: settings.rateEngagementUnitCents,
			minWithdrawCents: settings.minWithdrawCents,
			autoBatchEnabled: settings.autoBatchEnabled,
			autoBatchDay: settings.autoBatchDay,
			userWithdrawEnabled: settings.userWithdrawEnabled,
			currency: settings.currency
		},
		profile: {
			displayName: text(pr.display_name),
			handle: text(pr.handle),
			avatarUrl: text(pr.avatar_url),
			followers: num(pr.social_followers),
			monetized: flag(pr.social_monetized) || num(pr.social_followers) >= settings.monetizeMinFollowers,
			paymentMethod: text(pr.payment_method),
			paymentDetails: text(pr.payment_details),
			paymentPhone: text(pr.payment_phone),
			paymentName: text(pr.payment_name),
			autoBatchOptIn: pr.social_auto_batch_opt_in == null ? true : flag(pr.social_auto_batch_opt_in)
		},
		balance: {
			available,
			pending,
			paid
		},
		stats: {
			posts: num(posts[0]?.c),
			views: num(posts[0]?.v),
			likes: num(posts[0]?.l),
			comments: num(posts[0]?.cm),
			shares: num(posts[0]?.sh)
		},
		followedTags: tags
	};
}
async function saveCreatorPayment(userId, data) {
	await (await getSql())`
    update profiles set
      payment_method = ${clean(data.paymentMethod, 40)},
      payment_details = ${clean(data.paymentDetails, 500)},
      payment_phone = ${clean(data.paymentPhone || "", 40)},
      payment_name = ${clean(data.paymentName || "", 120)},
      social_auto_batch_opt_in = ${data.autoBatchOptIn !== false}
    where user_id = ${userId}
  `;
	return {
		ok: true,
		message: "Payment details saved."
	};
}
async function runSocialAutoBatch(actorId = "system") {
	const sql = await getSql();
	const settings = await getSocialSettings();
	if (!settings.autoBatchEnabled) return {
		ok: false,
		message: "Auto-batch disabled."
	};
	const minCents = settings.minWithdrawCents;
	const period = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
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
	} catch {}
	return {
		ok: true,
		batchId,
		usersPaid,
		totalCents,
		period
	};
}
async function runSocialAutoBatchForAdmin(userId) {
	const me = await (await getSql())`select role from profiles where user_id = ${userId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	return runSocialAutoBatch(userId);
}
//#endregion
export { addPostComment, adminListPendingPosts, adminModeratePost, bumpPostEngagement, createPost, encourageFollow, followHashtag, followUser, getMyCreatorDashboard, getSocialSettings, listFeed, listFriendRequests, listFriends, listPostComments, listQuoteBackgrounds, mySocialStats, recordPostView, respondFriendRequest, runSocialAutoBatchForAdmin, saveCreatorPayment, saveSocialSettings, sendFriendRequest, sharePost, togglePostLike, unfollowSocialUser, unfriend };

//# sourceMappingURL=social-feed.server-_dXgq8W_.js.map
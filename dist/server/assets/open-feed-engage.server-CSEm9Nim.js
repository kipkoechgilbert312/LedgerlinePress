import { a as getSql } from "./db-ouI8xIS_.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/open-feed-engage.server.ts
/**
* Open feed: comment replies, emoji reactions, photo tags, friend-request notifications.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function id() {
	return randomBytes(12).toString("hex");
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const c = context;
	const userId = text(c?.userId || c?.user?.id);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
var ALLOWED_EMOJI = /* @__PURE__ */ new Set([
	"👍",
	"❤️",
	"😂",
	"😮",
	"😢",
	"🔥",
	"👏",
	"🎉"
]);
async function notify(userId, kind, title, body, href = "", meta = {}) {
	await q(`insert into user_notifications (id, user_id, kind, title, body, href, meta_json)
     values ($1,$2,$3,$4,$5,$6,$7)`, [
		id(),
		userId,
		kind,
		title.slice(0, 200),
		body.slice(0, 500),
		href.slice(0, 300),
		JSON.stringify(meta)
	]).catch(() => null);
}
/** Reply to a comment (or top-level when parentId empty) */
var replyOpenFeedCommentFn = async ({ data, context }) => {
	const userId = requireUser(context);
	const body = text(data.body).trim().slice(0, 2e3);
	if (body.length < 1) throw new Error("Write a reply.");
	const postId = text(data.postId);
	const parentId = text(data.parentId);
	const cid = id();
	try {
		await q(`insert into social_comments (id, post_id, user_id, body, parent_id, status)
         values ($1,$2,$3,$4,$5,'visible')`, [
			cid,
			postId,
			userId,
			body,
			parentId
		]);
	} catch {
		await q(`insert into social_comments (id, post_id, user_id, body, status)
         values ($1,$2,$3,$4,'visible')`, [
			cid,
			postId,
			userId,
			body
		]);
	}
	await q(`update social_posts set comments = comments + 1 where id = $1`, [postId]).catch(() => null);
	if (parentId) {
		const owner = text((await q(`select user_id from social_comments where id = $1`, [parentId]))[0]?.user_id);
		if (owner && owner !== userId) await notify(owner, "comment_reply", "New reply on your comment", body.slice(0, 120), `/open-feed?post=${postId}`, {
			postId,
			commentId: cid
		});
	}
	return {
		id: cid,
		body,
		parentId
	};
};
var listOpenFeedCommentsFn = async ({ data }) => {
	const postId = text(data.postId);
	let rows = [];
	try {
		rows = await q(`select c.id, c.body, c.created_at, c.user_id, coalesce(c.parent_id,'') as parent_id,
                p.display_name, p.handle, p.avatar_url
         from social_comments c
         join profiles p on p.user_id = c.user_id or p.id = c.user_id
         where c.post_id = $1 and coalesce(c.status,'visible') = 'visible'
         order by c.created_at asc limit 100`, [postId]);
	} catch {
		rows = await q(`select c.id, c.body, c.created_at, c.user_id, '' as parent_id,
                p.display_name, p.handle, p.avatar_url
         from social_comments c
         join profiles p on p.user_id = c.user_id
         where c.post_id = $1
         order by c.created_at asc limit 100`, [postId]);
	}
	const reactions = await q(`select target_id, emoji, count(*)::int as cnt
       from social_emoji_reactions
       where target_type = 'comment' and target_id = any($1::text[])
       group by target_id, emoji`, [rows.map((r) => text(r.id))]).catch(() => []);
	const byComment = {};
	for (const r of reactions) {
		const tid = text(r.target_id);
		byComment[tid] = byComment[tid] || {};
		byComment[tid][text(r.emoji)] = Number(r.cnt) || 0;
	}
	return { comments: rows.map((r) => ({
		id: text(r.id),
		parentId: text(r.parent_id),
		body: text(r.body),
		createdAt: text(r.created_at),
		userId: text(r.user_id),
		authorName: text(r.display_name) || text(r.handle) || "Member",
		authorHandle: text(r.handle),
		authorAvatar: text(r.avatar_url),
		reactions: byComment[text(r.id)] || {}
	})) };
};
var reactOpenFeedEmojiFn = async ({ data, context }) => {
	const userId = requireUser(context);
	const emoji = text(data.emoji);
	if (!ALLOWED_EMOJI.has(emoji)) throw new Error("That reaction is not allowed.");
	const targetType = data.targetType === "comment" ? "comment" : "post";
	const targetId = text(data.targetId);
	if ((await q(`select 1 from social_emoji_reactions where target_type = $1 and target_id = $2 and user_id = $3 and emoji = $4`, [
		targetType,
		targetId,
		userId,
		emoji
	]))[0]) {
		await q(`delete from social_emoji_reactions where target_type = $1 and target_id = $2 and user_id = $3 and emoji = $4`, [
			targetType,
			targetId,
			userId,
			emoji
		]);
		return { active: false };
	}
	await q(`insert into social_emoji_reactions (id, target_type, target_id, user_id, emoji)
       values ($1,$2,$3,$4,$5) on conflict do nothing`, [
		id(),
		targetType,
		targetId,
		userId,
		emoji
	]);
	return { active: true };
};
/** Tag friends on a photo post — each tagged friend gets a notification */
var tagFriendsOnPostFn = async ({ data, context }) => {
	const userId = requireUser(context);
	const postId = text(data.postId);
	const ids = (data.userIds || []).map((u) => text(u)).filter(Boolean).slice(0, 20);
	const poster = await q(`select display_name, handle from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
	const name = text(poster[0]?.display_name) || text(poster[0]?.handle) || "Someone";
	for (const tid of ids) {
		if (tid === userId) continue;
		await q(`insert into social_post_tags (id, post_id, tagged_user_id, tagged_by)
         values ($1,$2,$3,$4) on conflict do nothing`, [
			id(),
			postId,
			tid,
			userId
		]).catch(() => null);
		await notify(tid, "tag", "You were tagged in a photo", `${name} tagged you in a post.`, `/open-feed?post=${postId}`, {
			postId,
			taggedBy: userId
		});
	}
	return {
		ok: true,
		tagged: ids.length
	};
};
/** Friend request with notification to addressee */
var friendRequestWithNotifyFn = async ({ data, context }) => {
	const me = requireUser(context);
	const other = text(data.userId);
	if (!other || other === me) throw new Error("Invalid user.");
	try {
		await q(`insert into social_friendships (id, requester_id, addressee_id, status)
         values ($1,$2,$3,'pending') on conflict do nothing`, [
			id(),
			me,
			other
		]);
	} catch {}
	const meProf = await q(`select display_name, handle from profiles where user_id = $1 or id = $1 limit 1`, [me]);
	await notify(other, "friend_request", "New friend request", `${text(meProf[0]?.display_name) || text(meProf[0]?.handle) || "Someone"} sent you a friend request.`, `/open-feed`, { fromUserId: me });
	return { ok: true };
};
var listMyNotificationsFn = async ({ context }) => {
	return { notifications: (await q(`select id, kind, title, body, href, read_at, created_at
       from user_notifications where user_id = $1
       order by created_at desc limit 50`, [requireUser(context)]).catch(() => [])).map((r) => ({
		id: text(r.id),
		kind: text(r.kind),
		title: text(r.title),
		body: text(r.body),
		href: text(r.href),
		read: !!r.read_at,
		createdAt: text(r.created_at)
	})) };
};
var markNotificationReadFn = async ({ data, context }) => {
	const userId = requireUser(context);
	if (data.all) await q(`update user_notifications set read_at = now() where user_id = $1 and read_at is null`, [userId]);
	else if (data.id) await q(`update user_notifications set read_at = now() where id = $1 and user_id = $2`, [text(data.id), userId]);
	return { ok: true };
};
//#endregion
export { friendRequestWithNotifyFn, listMyNotificationsFn, listOpenFeedCommentsFn, markNotificationReadFn, reactOpenFeedEmojiFn, replyOpenFeedCommentFn, tagFriendsOnPostFn };

//# sourceMappingURL=open-feed-engage.server-CSEm9Nim.js.map
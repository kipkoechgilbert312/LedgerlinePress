import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as createNotification } from "./reader-DJ3EzRtO.js";
import { n as canUseInAppMessaging } from "./messaging-access-CYFD6lkH.js";
//#region src/lib/news/social-extended.ts?tss-serverfn-split
/**
* Social extensions: reports, blocks, inbox, pages/groups, profile lock, reels, admin tools.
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
function wordCount(s) {
	return s.trim() ? s.trim().split(/\s+/).length : 0;
}
function slugify(raw) {
	return String(raw || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "page";
}
async function requireUser(sql, userId) {
	const rows = await sql`
    select user_id, role, status, social_banned, profile_locked, display_name, handle, avatar_url,
      payment_method, payment_details, social_followers
    from profiles where user_id = ${userId}
  `;
	if (!rows[0]) throw new Error("Profile not found.");
	if (text(rows[0].status) === "blocked" || flag(rows[0].social_banned)) throw new Error("Your account is blocked from community features.");
	return rows[0];
}
async function isBlocked(sql, a, b) {
	const r = await sql`
    select 1 from social_blocks
    where (blocker_id = ${a} and blocked_id = ${b}) or (blocker_id = ${b} and blocked_id = ${a})
    limit 1
  `;
	return Boolean(r[0]);
}
async function getMediaPolicy() {
	const sql = await getSql();
	try {
		const r = (await sql`
      select social_max_post_words, social_allow_images, social_allow_short_video,
        social_allow_drama_video, social_max_video_seconds, social_payout_notify_admin,
        payout_day, min_payout_cents, currency
      from site_settings where id = 1
    `)[0] || {};
		return {
			maxPostWords: Math.min(1e3, Math.max(100, num(r.social_max_post_words) || 800)),
			allowImages: r.social_allow_images == null ? true : flag(r.social_allow_images),
			allowShortVideo: r.social_allow_short_video == null ? true : flag(r.social_allow_short_video),
			allowDramaVideo: flag(r.social_allow_drama_video),
			maxVideoSeconds: Math.max(15, num(r.social_max_video_seconds) || 90),
			payoutNotifyAdmin: r.social_payout_notify_admin == null ? true : flag(r.social_payout_notify_admin),
			payoutDay: Math.min(28, Math.max(1, num(r.payout_day) || 28)),
			minPayoutCents: num(r.min_payout_cents) || 2e5,
			currency: text(r.currency) || "KES"
		};
	} catch {
		return {
			maxPostWords: 800,
			allowImages: true,
			allowShortVideo: true,
			allowDramaVideo: false,
			maxVideoSeconds: 90,
			payoutNotifyAdmin: true,
			payoutDay: 28,
			minPayoutCents: 2e5,
			currency: "KES"
		};
	}
}
async function saveMediaPolicy(adminId, input) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	await sql`
    update site_settings set
      social_max_post_words = ${Math.min(1e3, Math.max(100, num(input.maxPostWords) || 800))},
      social_allow_images = ${Boolean(input.allowImages)},
      social_allow_short_video = ${Boolean(input.allowShortVideo)},
      social_allow_drama_video = ${Boolean(input.allowDramaVideo)},
      social_max_video_seconds = ${Math.max(15, num(input.maxVideoSeconds) || 90)},
      social_payout_notify_admin = ${Boolean(input.payoutNotifyAdmin)},
      payout_day = ${Math.min(28, Math.max(1, num(input.payoutDay) || 28))},
      updated_at = now()
    where id = 1
  `;
	return "Media & payout policy saved.";
}
async function submitReport(input) {
	const sql = await getSql();
	await requireUser(sql, input.reporterId);
	if (![
		"post",
		"user",
		"message",
		"page",
		"group",
		"comment"
	].includes(input.targetType)) throw new Error("Invalid report type.");
	await sql`
    insert into social_reports (id, reporter_id, target_type, target_id, reason, detail)
    values (
      ${crypto.randomUUID()}, ${input.reporterId}, ${input.targetType}, ${input.targetId.slice(0, 80)},
      ${clean(input.reason, 120)}, ${clean(input.detail, 1e3)}
    )
  `;
	const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 20`;
	for (const a of admins) try {
		await createNotification(text(a.user_id), "report", "New community report", `${input.targetType}: ${clean(input.reason, 80)}`, "/desk");
	} catch {}
	return "Report submitted. An admin will review it.";
}
async function listOpenReports(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor",
		"support"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	return (await sql`
    select r.*, p.display_name as reporter_name
    from social_reports r
    join profiles p on p.user_id = r.reporter_id
    where r.status in ('open', 'reviewing')
    order by r.created_at asc limit 100
  `).map((r) => ({
		id: text(r.id),
		reporterId: text(r.reporter_id),
		reporterName: text(r.reporter_name),
		targetType: text(r.target_type),
		targetId: text(r.target_id),
		reason: text(r.reason),
		detail: text(r.detail),
		status: text(r.status),
		createdAt: String(r.created_at)
	}));
}
async function resolveReport(adminId, reportId, decision, adminNote, banUserId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	const rep = await sql`select * from social_reports where id = ${reportId}`;
	if (!rep[0]) throw new Error("Report not found.");
	if (decision === "actioned" && banUserId) await sql`
      update profiles set social_banned = true, social_ban_reason = ${clean(adminNote, 300)}, status = 'blocked'
      where user_id = ${banUserId}
    `;
	await sql`
    update social_reports set
      status = ${decision},
      admin_note = ${clean(adminNote, 500)},
      resolved_by = ${adminId},
      resolved_at = now()
    where id = ${reportId}
  `;
	const reporterId = text(rep[0].reporter_id);
	if (decision === "dismissed") await createNotification(reporterId, "report", "Report reviewed", adminNote || "We reviewed your report and found no violation. Thank you for helping keep the community safe.", "/community");
	else await createNotification(reporterId, "report", "Report actioned", adminNote || "We reviewed your report and took action. Thank you.", "/community");
	return decision === "dismissed" ? "Report dismissed; reporter notified." : "Action taken; reporter notified.";
}
async function blockUser(blockerId, blockedId, reason = "") {
	if (blockerId === blockedId) throw new Error("Cannot block yourself.");
	const sql = await getSql();
	await requireUser(sql, blockerId);
	await sql`
    insert into social_blocks (blocker_id, blocked_id, reason)
    values (${blockerId}, ${blockedId}, ${clean(reason, 200)})
    on conflict do nothing
  `;
	return "User blocked. You will not receive their messages.";
}
async function listBlocked(userId) {
	return (await (await getSql())`
    select b.blocked_id, b.reason, b.created_at, p.display_name, p.handle, p.avatar_url
    from social_blocks b
    join profiles p on p.user_id = b.blocked_id
    where b.blocker_id = ${userId}
    order by b.created_at desc limit 100
  `).map((r) => ({
		userId: text(r.blocked_id),
		name: text(r.display_name),
		handle: text(r.handle),
		avatar: text(r.avatar_url),
		reason: text(r.reason),
		createdAt: String(r.created_at)
	}));
}
async function getOrCreateConversation(userA, userB) {
	if (userA === userB) throw new Error("Cannot message yourself.");
	const sql = await getSql();
	await requireUser(sql, userA);
	if (await isBlocked(sql, userA, userB)) throw new Error("You cannot message this user.");
	const existing = await sql`
    select c.id from social_conversations c
    join social_conversation_members m1 on m1.conversation_id = c.id and m1.user_id = ${userA}
    join social_conversation_members m2 on m2.conversation_id = c.id and m2.user_id = ${userB}
    limit 1
  `;
	if (existing[0]) return text(existing[0].id);
	const id = crypto.randomUUID();
	await sql`insert into social_conversations (id) values (${id})`;
	await sql`insert into social_conversation_members (conversation_id, user_id) values (${id}, ${userA})`;
	await sql`insert into social_conversation_members (conversation_id, user_id) values (${id}, ${userB})`;
	return id;
}
async function sendMessage(senderId, conversationId, bodyRaw) {
	const sql = await getSql();
	await requireUser(sql, senderId);
	const body = clean(bodyRaw, 2e3);
	if (!body) throw new Error("Write a message.");
	if (!(await sql`
    select 1 from social_conversation_members where conversation_id = ${conversationId} and user_id = ${senderId}
  `)[0]) throw new Error("Not in this conversation.");
	const others = await sql`
    select user_id from social_conversation_members
    where conversation_id = ${conversationId} and user_id <> ${senderId}
  `;
	for (const o of others) if (await isBlocked(sql, senderId, text(o.user_id))) throw new Error("You cannot message this user.");
	const id = crypto.randomUUID();
	await sql`
    insert into social_messages (id, conversation_id, sender_id, body)
    values (${id}, ${conversationId}, ${senderId}, ${body})
  `;
	await sql`update social_conversations set updated_at = now() where id = ${conversationId}`;
	for (const o of others) try {
		await createNotification(text(o.user_id), "message", "New message", body.slice(0, 80), "/community/inbox");
	} catch {}
	return id;
}
async function listConversations(userId) {
	return (await (await getSql())`
    select c.id, c.updated_at,
      (select body from social_messages m where m.conversation_id = c.id and m.status = 'visible' order by created_at desc limit 1) as last_body,
      (select p.display_name from social_conversation_members cm
        join profiles p on p.user_id = cm.user_id
        where cm.conversation_id = c.id and cm.user_id <> ${userId} limit 1) as other_name,
      (select cm.user_id from social_conversation_members cm
        where cm.conversation_id = c.id and cm.user_id <> ${userId} limit 1) as other_id
    from social_conversations c
    join social_conversation_members me on me.conversation_id = c.id and me.user_id = ${userId}
    order by c.updated_at desc limit 40
  `).map((r) => ({
		id: text(r.id),
		otherId: text(r.other_id),
		otherName: text(r.other_name) || "User",
		lastBody: text(r.last_body),
		updatedAt: String(r.updated_at)
	}));
}
async function listMessages(userId, conversationId) {
	const sql = await getSql();
	if (!(await sql`
    select 1 from social_conversation_members where conversation_id = ${conversationId} and user_id = ${userId}
  `)[0]) throw new Error("Not in this conversation.");
	const rows = await sql`
    select m.id, m.sender_id, m.body, m.created_at, p.display_name
    from social_messages m
    join profiles p on p.user_id = m.sender_id
    where m.conversation_id = ${conversationId} and m.status = 'visible'
    order by m.created_at asc limit 200
  `;
	await sql`
    update social_conversation_members set last_read_at = now()
    where conversation_id = ${conversationId} and user_id = ${userId}
  `;
	return rows.map((r) => ({
		id: text(r.id),
		senderId: text(r.sender_id),
		senderName: text(r.display_name),
		body: text(r.body),
		createdAt: String(r.created_at),
		mine: text(r.sender_id) === userId
	}));
}
async function createPage(ownerId, name, description, category = "general") {
	const sql = await getSql();
	await requireUser(sql, ownerId);
	const n = clean(name, 80);
	if (n.length < 2) throw new Error("Page name too short.");
	let slug = slugify(n);
	if ((await sql`select 1 from social_pages where slug = ${slug}`)[0]) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
	const id = crypto.randomUUID();
	await sql`
    insert into social_pages (id, owner_id, name, slug, description, category)
    values (${id}, ${ownerId}, ${n}, ${slug}, ${clean(description, 500)}, ${clean(category, 40)})
  `;
	await sql`
    insert into social_page_follows (page_id, user_id) values (${id}, ${ownerId})
    on conflict do nothing
  `;
	await sql`update social_pages set followers = 1 where id = ${id}`;
	return {
		id,
		slug
	};
}
async function followPage(userId, pageId) {
	const sql = await getSql();
	await requireUser(sql, userId);
	const page = await sql`select status from social_pages where id = ${pageId}`;
	if (!page[0] || text(page[0].status) === "banned") throw new Error("Page unavailable.");
	if ((await sql`
    insert into social_page_follows (page_id, user_id) values (${pageId}, ${userId})
    on conflict do nothing returning page_id
  `)[0]) await sql`update social_pages set followers = followers + 1 where id = ${pageId}`;
	return "Following page.";
}
async function getPage(slug, viewerId) {
	const sql = await getSql();
	const rows = await sql`
    select pg.*, p.display_name as owner_name, p.handle as owner_handle
    from social_pages pg
    join profiles p on p.user_id = pg.owner_id
    where pg.slug = ${slug}
  `;
	if (!rows[0] || text(rows[0].status) === "banned") return null;
	const r = rows[0];
	let following = false;
	if (viewerId) {
		const f = await sql`select 1 from social_page_follows where page_id = ${text(r.id)} and user_id = ${viewerId}`;
		following = Boolean(f[0]);
	}
	const posts = await sql`
    select sp.id, sp.body, sp.image_url, sp.video_url, sp.media_kind, sp.likes, sp.comments, sp.views, sp.created_at,
      p.display_name, p.handle
    from social_posts sp
    join profiles p on p.user_id = sp.user_id
    where sp.page_id = ${text(r.id)} and sp.status = 'published'
    order by sp.created_at desc limit 30
  `;
	return {
		id: text(r.id),
		name: text(r.name),
		slug: text(r.slug),
		description: text(r.description),
		avatarUrl: text(r.avatar_url),
		coverUrl: text(r.cover_url),
		category: text(r.category),
		followers: num(r.followers),
		ownerName: text(r.owner_name),
		ownerHandle: text(r.owner_handle),
		ownerId: text(r.owner_id),
		following,
		allowImages: flag(r.allow_images),
		allowShortVideo: flag(r.allow_short_video),
		allowDramaVideo: flag(r.allow_drama_video),
		posts: posts.map((p) => ({
			id: text(p.id),
			body: text(p.body),
			imageUrl: text(p.image_url),
			videoUrl: text(p.video_url),
			mediaKind: text(p.media_kind),
			likes: num(p.likes),
			comments: num(p.comments),
			views: num(p.views),
			createdAt: String(p.created_at),
			authorName: text(p.display_name),
			authorHandle: text(p.handle)
		}))
	};
}
async function inviteToPage(inviterId, pageId) {
	const sql = await getSql();
	await requireUser(sql, inviterId);
	const code = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
	await sql`
    insert into social_entity_invites (id, entity_type, entity_id, inviter_id, invite_code)
    values (${crypto.randomUUID()}, 'page', ${pageId}, ${inviterId}, ${code})
  `;
	return code;
}
async function createGroup(ownerId, name, description, privacy) {
	const sql = await getSql();
	await requireUser(sql, ownerId);
	const n = clean(name, 80);
	if (n.length < 2) throw new Error("Group name too short.");
	let slug = slugify(n);
	if ((await sql`select 1 from social_groups where slug = ${slug}`)[0]) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
	const id = crypto.randomUUID();
	await sql`
    insert into social_groups (id, owner_id, name, slug, description, privacy, members)
    values (${id}, ${ownerId}, ${n}, ${slug}, ${clean(description, 500)}, ${privacy}, 1)
  `;
	await sql`
    insert into social_group_members (group_id, user_id, role, status)
    values (${id}, ${ownerId}, 'owner', 'active')
  `;
	return {
		id,
		slug
	};
}
async function joinGroup(userId, groupId) {
	const sql = await getSql();
	await requireUser(sql, userId);
	const g = await sql`select privacy, status from social_groups where id = ${groupId}`;
	if (!g[0] || text(g[0].status) === "banned") throw new Error("Group unavailable.");
	const status = text(g[0].privacy) === "private" ? "pending" : "active";
	if ((await sql`
    insert into social_group_members (group_id, user_id, role, status)
    values (${groupId}, ${userId}, 'member', ${status})
    on conflict do nothing returning group_id
  `)[0] && status === "active") await sql`update social_groups set members = members + 1 where id = ${groupId}`;
	return status === "pending" ? "Join request sent." : "Joined group.";
}
async function getGroup(slug, viewerId) {
	const sql = await getSql();
	const rows = await sql`select * from social_groups where slug = ${slug}`;
	if (!rows[0] || text(rows[0].status) === "banned") return null;
	const r = rows[0];
	let member = false;
	if (viewerId) {
		const m = await sql`
      select 1 from social_group_members where group_id = ${text(r.id)} and user_id = ${viewerId} and status = 'active'
    `;
		member = Boolean(m[0]);
	}
	return {
		id: text(r.id),
		name: text(r.name),
		slug: text(r.slug),
		description: text(r.description),
		privacy: text(r.privacy),
		members: num(r.members),
		avatarUrl: text(r.avatar_url),
		member,
		ownerId: text(r.owner_id)
	};
}
async function getPublicSocialProfile(handle, viewerId) {
	const sql = await getSql();
	const rows = await sql`
    select user_id, display_name, handle, avatar_url, bio, social_bio, social_followers, social_following,
      social_monetized, profile_locked, profile_photo_public, social_banned, status, payment_method
    from profiles where handle = ${handle}
  `;
	if (!rows[0] || text(rows[0].status) === "blocked" || flag(rows[0].social_banned)) return null;
	const r = rows[0];
	const locked = flag(r.profile_locked);
	const isSelf = viewerId && viewerId === text(r.user_id);
	const showContent = isSelf || !locked;
	let posts = [];
	if (showContent) posts = (await sql`
      select id, body, image_url, video_url, media_kind, likes, comments, views, created_at
      from social_posts
      where user_id = ${text(r.user_id)} and status = 'published'
      order by created_at desc limit 40
    `).map((p) => ({
		id: text(p.id),
		body: text(p.body),
		imageUrl: text(p.image_url),
		videoUrl: text(p.video_url),
		mediaKind: text(p.media_kind),
		likes: num(p.likes),
		comments: num(p.comments),
		views: num(p.views),
		createdAt: String(p.created_at)
	}));
	return {
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		avatarUrl: flag(r.profile_photo_public) || isSelf ? text(r.avatar_url) : "",
		bio: showContent ? text(r.social_bio) || text(r.bio) : "",
		followers: num(r.social_followers),
		following: num(r.social_following),
		monetized: flag(r.social_monetized),
		locked,
		posts,
		isSelf: Boolean(isSelf)
	};
}
async function updateSocialProfile(userId, input) {
	const sql = await getSql();
	await requireUser(sql, userId);
	if (input.socialBio != null) await sql`update profiles set social_bio = ${clean(input.socialBio, 500)} where user_id = ${userId}`;
	if (input.avatarUrl != null) await sql`update profiles set avatar_url = ${clean(input.avatarUrl, 500)} where user_id = ${userId}`;
	if (input.profileLocked != null) await sql`update profiles set profile_locked = ${Boolean(input.profileLocked)} where user_id = ${userId}`;
	if (input.profilePhotoPublic != null) await sql`update profiles set profile_photo_public = ${Boolean(input.profilePhotoPublic)} where user_id = ${userId}`;
	if (input.paymentMethod != null) await sql`
      update profiles set payment_method = ${clean(input.paymentMethod, 40)},
        payment_details = ${clean(input.paymentDetails || "", 300)}
      where user_id = ${userId}
    `;
	return "Profile updated.";
}
async function createRichPost(input) {
	const sql = await getSql();
	await requireUser(sql, input.userId);
	const policy = await getMediaPolicy();
	const body = clean(input.body, 8e3);
	const wc = wordCount(body);
	if (wc > policy.maxPostWords) throw new Error(`Posts are limited to ${policy.maxPostWords} words (yours: ${wc}).`);
	let mediaKind = input.mediaKind || "text";
	const imageUrl = clean(input.imageUrl || "", 800);
	const videoUrl = clean(input.videoUrl || "", 800);
	if (imageUrl) mediaKind = "image";
	if (videoUrl) mediaKind = input.mediaKind === "drama_video" ? "drama_video" : input.mediaKind === "reel" ? "reel" : "short_video";
	if (mediaKind === "image" && !policy.allowImages) throw new Error("Image posts are disabled by LedgerlinePress.");
	if ((mediaKind === "short_video" || mediaKind === "reel") && !policy.allowShortVideo) throw new Error("Short videos / reels are disabled by LedgerlinePress.");
	if (mediaKind === "drama_video" && !policy.allowDramaVideo) throw new Error("Drama / long videos are disabled by LedgerlinePress.");
	const { createPost } = await import("./social-feed.server-_cySZYvQ.js");
	const base = await createPost({
		userId: input.userId,
		body,
		imageUrl: imageUrl || videoUrl,
		category: input.category
	});
	if (!base.ok || !base.postId) return base;
	await sql`
    update social_posts set
      video_url = ${videoUrl},
      media_kind = ${mediaKind},
      page_id = ${input.pageId || null},
      group_id = ${input.groupId || null},
      shared_post_id = ${input.sharedPostId || null},
      shared_page_id = ${input.sharedPageId || null},
      word_count = ${wc},
      image_url = ${imageUrl}
    where id = ${base.postId}
  `;
	return base;
}
async function adminListUsers(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	return (await sql`
    select p.user_id, p.display_name, p.handle, p.role, p.status, p.social_banned, p.social_followers,
      p.social_monetized, p.payment_method, p.created_at,
      coalesce((select sum(amount_cents)::int from earnings e
        where e.user_id = p.user_id and coalesce(e.status,'available') = 'available'), 0) as earned_cents
    from profiles p
    where p.user_id <> 'desk'
    order by p.created_at desc limit 200
  `).map((r) => ({
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		role: text(r.role),
		status: text(r.status),
		banned: flag(r.social_banned),
		followers: num(r.social_followers),
		monetized: flag(r.social_monetized),
		paymentMethod: text(r.payment_method),
		earnedCents: num(r.earned_cents),
		createdAt: String(r.created_at)
	}));
}
async function adminBanUser(adminId, userId, ban, reason) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	await sql`
    update profiles set
      social_banned = ${ban},
      social_ban_reason = ${clean(reason, 300)},
      status = ${ban ? "blocked" : "active"}
    where user_id = ${userId}
  `;
	return ban ? "User banned from community." : "User unbanned.";
}
async function adminListPages(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	return (await sql`
    select pg.*, p.display_name as owner_name,
      (select count(*)::int from social_posts sp where sp.page_id = pg.id and sp.status = 'published') as post_count,
      (select coalesce(sum(likes+comments+shares+views),0)::int from social_posts sp where sp.page_id = pg.id) as interactions
    from social_pages pg
    join profiles p on p.user_id = pg.owner_id
    order by pg.created_at desc limit 100
  `).map((r) => ({
		id: text(r.id),
		name: text(r.name),
		slug: text(r.slug),
		status: text(r.status),
		followers: num(r.followers),
		ownerName: text(r.owner_name),
		postCount: num(r.post_count),
		interactions: num(r.interactions),
		createdAt: String(r.created_at)
	}));
}
async function adminListGroups(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	return (await sql`
    select g.*, p.display_name as owner_name
    from social_groups g
    join profiles p on p.user_id = g.owner_id
    order by g.created_at desc limit 100
  `).map((r) => ({
		id: text(r.id),
		name: text(r.name),
		slug: text(r.slug),
		status: text(r.status),
		members: num(r.members),
		privacy: text(r.privacy),
		ownerName: text(r.owner_name),
		createdAt: String(r.created_at)
	}));
}
async function adminBanEntity(adminId, entityType, entityId, ban, reason) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	const status = ban ? "banned" : "active";
	if (entityType === "page") await sql`update social_pages set status = ${status}, ban_reason = ${clean(reason, 300)} where id = ${entityId}`;
	else await sql`update social_groups set status = ${status}, ban_reason = ${clean(reason, 300)} where id = ${entityId}`;
	return ban ? `${entityType} banned.` : `${entityType} restored.`;
}
async function refreshPayoutAlerts(adminId) {
	const sql = await getSql();
	const policy = await getMediaPolicy();
	if (!policy.payoutNotifyAdmin) return { count: 0 };
	const month = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
	const rows = await sql`
    select p.user_id, p.display_name,
      coalesce((select sum(amount_cents)::int from earnings e
        where e.user_id = p.user_id and coalesce(e.status,'available') = 'available'
        and coalesce(e.reverse_reason,'') = ''), 0)
      - coalesce((select sum(amount_cents)::int from payouts po
        where po.user_id = p.user_id and po.status in ('pending','approved','processing','paid','complete','scheduled')), 0)
      as balance
    from profiles p
    where p.status = 'active' and coalesce(p.social_banned, false) = false
  `;
	let count = 0;
	const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 10`;
	for (const r of rows) {
		const bal = num(r.balance);
		if (bal < policy.minPayoutCents) continue;
		if ((await sql`
      insert into social_payout_alerts (id, user_id, balance_cents, period, status)
      values (${crypto.randomUUID()}, ${text(r.user_id)}, ${bal}, ${month}, 'open')
      on conflict (user_id, period) do nothing
      returning id
    `)[0]) {
			count += 1;
			for (const a of admins) try {
				await createNotification(text(a.user_id), "payout", "Payout threshold reached", `${text(r.display_name)} has ${(bal / 100).toFixed(2)} ${policy.currency} ready (min met). Payout day: ${policy.payoutDay}.`, "/desk");
			} catch {}
		}
	}
	return {
		count,
		payoutDay: policy.payoutDay,
		minPayoutCents: policy.minPayoutCents
	};
}
async function listPayoutAlerts(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"accountant"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	return (await sql`
    select a.*, p.display_name, p.handle, p.payment_method, p.payment_details
    from social_payout_alerts a
    join profiles p on p.user_id = a.user_id
    where a.status = 'open'
    order by a.balance_cents desc limit 100
  `).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		balanceCents: num(r.balance_cents),
		period: text(r.period),
		paymentMethod: text(r.payment_method),
		paymentDetails: text(r.payment_details),
		createdAt: String(r.created_at)
	}));
}
var mediaPolicyFn_createServerFn_handler = createServerRpc({
	id: "18e744e5db930b045335162ef8d198231d736b4b25ebf7273890af113e2ba1ad",
	name: "mediaPolicyFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => mediaPolicyFn.__executeServer(opts));
var mediaPolicyFn = createServerFn({ method: "GET" }).handler(mediaPolicyFn_createServerFn_handler, () => getMediaPolicy());
var saveMediaPolicyFn_createServerFn_handler = createServerRpc({
	id: "19cc7451264c5fb4438cc0595c0560856e9022cfb5b52c9dffde8faf2c5fabaa",
	name: "saveMediaPolicyFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => saveMediaPolicyFn.__executeServer(opts));
var saveMediaPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveMediaPolicyFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return saveMediaPolicy(context.userId, data);
});
var submitReportFn_createServerFn_handler = createServerRpc({
	id: "d7dbef74d2072a2db18cea9e80d84ae7e8453d56a763c75a530801fda4f201a5",
	name: "submitReportFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => submitReportFn.__executeServer(opts));
var submitReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(submitReportFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return submitReport({
		reporterId: context.userId,
		...data
	});
});
var listOpenReportsFn_createServerFn_handler = createServerRpc({
	id: "9482e8083534700b06fe93dab32a712607ef67059de3359d64833e7df3d5d7ef",
	name: "listOpenReportsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listOpenReportsFn.__executeServer(opts));
var listOpenReportsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listOpenReportsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return listOpenReports(context.userId);
});
var resolveReportFn_createServerFn_handler = createServerRpc({
	id: "92e088b9436ecfc2f37fb28234ef35c04b21df75e0f527fe7016d8a142eeb6fc",
	name: "resolveReportFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => resolveReportFn.__executeServer(opts));
var resolveReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(resolveReportFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return resolveReport(context.userId, data.reportId, data.decision, data.adminNote, data.banUserId);
});
var blockUserFn_createServerFn_handler = createServerRpc({
	id: "d3ced6dab62182c93313b7749d0e238dee18174e705f2f28ab69256f6eccee86",
	name: "blockUserFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => blockUserFn.__executeServer(opts));
var blockUserFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(blockUserFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return blockUser(context.userId, data.blockedId, data.reason);
});
var listBlockedFn_createServerFn_handler = createServerRpc({
	id: "478eac05262f5f4ba8029af4ddb869e7a87e74ab86b4f21554a0b61635ebf7e9",
	name: "listBlockedFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listBlockedFn.__executeServer(opts));
var listBlockedFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listBlockedFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) return [];
	return listBlocked(context.userId);
});
async function assertMessagingAccess(userId) {
	try {
		const { getSql } = await import("./db-RUbJNqVS.js").then((n) => n.t);
		const rows = await (await getSql())`select role from profiles where user_id = ${userId} limit 1`;
		const role = String(rows[0]?.role || "");
		if (!canUseInAppMessaging(role)) throw new Error("In-app messaging is for staff and promoted contributors. Use Contact, Help, Support, or email.");
	} catch (e) {
		if (e instanceof Error && e.message.includes("In-app messaging")) throw e;
		throw new Error("Could not verify messaging access.");
	}
}
var startChatFn_createServerFn_handler = createServerRpc({
	id: "f5914c72516444dc59c22ff207de64f741fa3c4b1451beafdd35ec7a1fcdd88b",
	name: "startChatFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => startChatFn.__executeServer(opts));
var startChatFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(startChatFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	await assertMessagingAccess(context.userId);
	return getOrCreateConversation(context.userId, data.otherUserId);
});
var sendMessageFn_createServerFn_handler = createServerRpc({
	id: "b6f5d4c56934ead72e3e623a4c01eb4b0adf53b02672d7738c1867bbd9aed741",
	name: "sendMessageFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => sendMessageFn.__executeServer(opts));
var sendMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(sendMessageFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	await assertMessagingAccess(context.userId);
	return sendMessage(context.userId, data.conversationId, data.body);
});
var listConversationsFn_createServerFn_handler = createServerRpc({
	id: "ae2345dc73f50d83f6cc4e6f1073828ed300719a9ee2618d88030c2dec01ef9e",
	name: "listConversationsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listConversationsFn.__executeServer(opts));
var listConversationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listConversationsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) return [];
	try {
		await assertMessagingAccess(context.userId);
	} catch {
		return [];
	}
	return listConversations(context.userId);
});
var listMessagesFn_createServerFn_handler = createServerRpc({
	id: "2c9d6f4a58ac898d656039d067e8e653d54ec2f4f5b0dce8d8e2451edeebba69",
	name: "listMessagesFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listMessagesFn.__executeServer(opts));
var listMessagesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).inputValidator((d) => d).handler(listMessagesFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return listMessages(context.userId, data.conversationId);
});
var createPageFn_createServerFn_handler = createServerRpc({
	id: "861e0c911c72d9ff209b4644c5f765baee5dede4297ee91d2ee03eb7069cd937",
	name: "createPageFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => createPageFn.__executeServer(opts));
var createPageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createPageFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return createPage(context.userId, data.name, data.description, data.category);
});
var followPageFn_createServerFn_handler = createServerRpc({
	id: "9dbe4f2a415d136ba96ae41c5021b44954b0fe761a1750f9d28de0b96051fdc4",
	name: "followPageFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => followPageFn.__executeServer(opts));
var followPageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(followPageFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return followPage(context.userId, data.pageId);
});
var getPageFn_createServerFn_handler = createServerRpc({
	id: "cb88da4e9eb456eccd5178e34df99c98b4c038191337a5bfd7813e51c48018ea",
	name: "getPageFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => getPageFn.__executeServer(opts));
var getPageFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(getPageFn_createServerFn_handler, async ({ data }) => getPage(data.slug));
var invitePageFn_createServerFn_handler = createServerRpc({
	id: "6827cea6ec07516ab13507a174c7cf402b517191fa70ae36eb9d119749fee029",
	name: "invitePageFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => invitePageFn.__executeServer(opts));
var invitePageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(invitePageFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return inviteToPage(context.userId, data.pageId);
});
var createGroupFn_createServerFn_handler = createServerRpc({
	id: "e38434331dc0d9b564e2fc24056e1494b59fef80c354a91f8ad3732462e79c06",
	name: "createGroupFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => createGroupFn.__executeServer(opts));
var createGroupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createGroupFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return createGroup(context.userId, data.name, data.description, data.privacy);
});
var joinGroupFn_createServerFn_handler = createServerRpc({
	id: "8f87d1c1fec12c6778085cdeb297ac61f3bae57e716790bf9bb5332c4d554ea3",
	name: "joinGroupFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => joinGroupFn.__executeServer(opts));
var joinGroupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(joinGroupFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return joinGroup(context.userId, data.groupId);
});
var getGroupFn_createServerFn_handler = createServerRpc({
	id: "32149145699a32d732da27e624bfd6c8d8bea7f64f306c10e762b780e98a8cf6",
	name: "getGroupFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => getGroupFn.__executeServer(opts));
var getGroupFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(getGroupFn_createServerFn_handler, async ({ data }) => getGroup(data.slug));
var socialProfileFn_createServerFn_handler = createServerRpc({
	id: "34e0bba01e774656fc477d44cc48d0c8e055fe863539fad7bf8914d736bfa01c",
	name: "socialProfileFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => socialProfileFn.__executeServer(opts));
var socialProfileFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(socialProfileFn_createServerFn_handler, async ({ data }) => getPublicSocialProfile(data.handle));
var updateSocialProfileFn_createServerFn_handler = createServerRpc({
	id: "c8b38920d6f90833cabc0b7058205e779521b97b183f36708059abcc4c676b9d",
	name: "updateSocialProfileFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => updateSocialProfileFn.__executeServer(opts));
var updateSocialProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(updateSocialProfileFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return updateSocialProfile(context.userId, data);
});
var createRichPostFn_createServerFn_handler = createServerRpc({
	id: "62a5751d1d522bd07360e1785a9512fb6070c4cb989054e54c3101d9cb819120",
	name: "createRichPostFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => createRichPostFn.__executeServer(opts));
var createRichPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createRichPostFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return createRichPost({
		userId: context.userId,
		...data
	});
});
var adminListUsersFn_createServerFn_handler = createServerRpc({
	id: "e53e5c82a5d4805bdd0fb421ecf93e0debf5f66d21f0292c2d904d56dd724fee",
	name: "adminListUsersFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => adminListUsersFn.__executeServer(opts));
var adminListUsersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListUsersFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return adminListUsers(context.userId);
});
var adminBanUserFn_createServerFn_handler = createServerRpc({
	id: "d44a5be82a3d867dfe534063a3b81d1e4a671490deba5c2c42f710afc64c7674",
	name: "adminBanUserFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => adminBanUserFn.__executeServer(opts));
var adminBanUserFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(adminBanUserFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return adminBanUser(context.userId, data.userId, data.ban, data.reason);
});
var adminListPagesFn_createServerFn_handler = createServerRpc({
	id: "fed2f1018ea043bced6f0b92e5f1fb5aa5137207d7d48bbdbb6a7821bbf0556d",
	name: "adminListPagesFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => adminListPagesFn.__executeServer(opts));
var adminListPagesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListPagesFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return adminListPages(context.userId);
});
var adminListGroupsFn_createServerFn_handler = createServerRpc({
	id: "db819a1bf77f18b51b1b76afd2f5665474b813e457eb2e0e61f82302d27d0cc7",
	name: "adminListGroupsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => adminListGroupsFn.__executeServer(opts));
var adminListGroupsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListGroupsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return adminListGroups(context.userId);
});
var adminBanEntityFn_createServerFn_handler = createServerRpc({
	id: "112abd2ad087334f2a4f14a26560fc8bb3f6ac10a98919e14f9dfd86daa075df",
	name: "adminBanEntityFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => adminBanEntityFn.__executeServer(opts));
var adminBanEntityFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(adminBanEntityFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return adminBanEntity(context.userId, data.entityType, data.entityId, data.ban, data.reason);
});
var refreshPayoutAlertsFn_createServerFn_handler = createServerRpc({
	id: "8aafdb3a090d67b29a0a4274c89b8d0f4d9dc0a47ca09dbade34ee55f29e8e25",
	name: "refreshPayoutAlertsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => refreshPayoutAlertsFn.__executeServer(opts));
var refreshPayoutAlertsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(refreshPayoutAlertsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return refreshPayoutAlerts(context.userId);
});
var listPayoutAlertsFn_createServerFn_handler = createServerRpc({
	id: "f065b4ad3a5135604e1cedda630c4a4e8f232de1ab3a1c50ac5cb735eec71989",
	name: "listPayoutAlertsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listPayoutAlertsFn.__executeServer(opts));
var listPayoutAlertsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listPayoutAlertsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return listPayoutAlerts(context.userId);
});
async function requestPageDelete(userId, pageId, mode, reason) {
	const sql = await getSql();
	const page = await sql`select owner_id, status from social_pages where id = ${pageId}`;
	if (!page[0] || text(page[0].owner_id) !== userId) throw new Error("Only the page owner can request deletion.");
	if (text(page[0].status) === "banned") throw new Error("Page already banned.");
	await sql`
    insert into social_page_delete_requests (id, page_id, requester_id, mode, reason)
    values (${crypto.randomUUID()}, ${pageId}, ${userId}, ${mode}, ${clean(reason, 500)})
  `;
	const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 10`;
	for (const a of admins) try {
		await createNotification(text(a.user_id), "page_delete", "Page deletion request", clean(reason, 120), "/desk");
	} catch {}
	return "Deletion requested. An admin must review before the page is removed.";
}
async function resolvePageDelete(adminId, requestId, approve, note) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	const rows = await sql`select * from social_page_delete_requests where id = ${requestId}`;
	if (!rows[0] || text(rows[0].status) !== "pending") throw new Error("Request not found.");
	const r = rows[0];
	if (approve) {
		if (text(r.mode) === "permanent") await sql`update social_pages set status = 'banned', ban_reason = ${clean(note || text(r.reason), 300)}, deleted_at = now(), delete_mode = 'permanent' where id = ${text(r.page_id)}`;
		else await sql`update social_pages set status = 'banned', ban_reason = ${"Temporary: " + clean(text(r.reason), 200)}, deleted_at = now(), delete_mode = 'temporary' where id = ${text(r.page_id)}`;
	}
	await sql`
    update social_page_delete_requests set
      status = ${approve ? "approved" : "rejected"},
      admin_note = ${clean(note, 400)},
      resolved_by = ${adminId},
      resolved_at = now()
    where id = ${requestId}
  `;
	try {
		await createNotification(text(r.requester_id), "page_delete", approve ? "Page deletion approved" : "Page deletion rejected", note || (approve ? "Your page was removed after review." : "Your page was kept."), "/community");
	} catch {}
	return approve ? "Page deletion approved." : "Request rejected; page kept.";
}
async function listPageDeleteRequests(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	return (await sql`
    select d.*, pg.name as page_name, p.display_name as requester_name
    from social_page_delete_requests d
    join social_pages pg on pg.id = d.page_id
    join profiles p on p.user_id = d.requester_id
    where d.status = 'pending'
    order by d.created_at asc limit 50
  `).map((r) => ({
		id: text(r.id),
		pageId: text(r.page_id),
		pageName: text(r.page_name),
		requesterName: text(r.requester_name),
		mode: text(r.mode),
		reason: text(r.reason),
		createdAt: String(r.created_at)
	}));
}
async function requestAccountDelete(userId, reason) {
	const sql = await getSql();
	await requireUser(sql, userId);
	if ((await sql`
    select 1 from account_delete_requests where user_id = ${userId} and status = 'pending' limit 1
  `)[0]) return "You already have a pending deletion request.";
	await sql`
    insert into account_delete_requests (id, user_id, reason)
    values (${crypto.randomUUID()}, ${userId}, ${clean(reason, 800)})
  `;
	const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 10`;
	for (const a of admins) try {
		await createNotification(text(a.user_id), "account_delete", "Account deletion request", clean(reason, 120), "/desk");
	} catch {}
	return "Deletion requested. An admin will review. You cannot delete your account yourself.";
}
async function resolveAccountDelete(adminId, requestId, approve, note) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	const rows = await sql`select * from account_delete_requests where id = ${requestId}`;
	if (!rows[0] || text(rows[0].status) !== "pending") throw new Error("Request not found.");
	const r = rows[0];
	if (approve) await sql`
      update profiles set status = 'blocked', social_banned = true,
        social_ban_reason = ${"Account deleted: " + clean(note || text(r.reason), 200)}
      where user_id = ${text(r.user_id)}
    `;
	await sql`
    update account_delete_requests set
      status = ${approve ? "approved" : "rejected"},
      admin_note = ${clean(note, 400)},
      resolved_by = ${adminId},
      resolved_at = now()
    where id = ${requestId}
  `;
	if (!approve) try {
		await createNotification(text(r.user_id), "account_delete", "Deletion request rejected", note || "Your account remains active.", "/earn");
	} catch {}
	return approve ? "Account marked deleted/blocked." : "Request rejected.";
}
async function listAccountDeleteRequests(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	return (await sql`
    select d.*, p.display_name, p.handle, p.role
    from account_delete_requests d
    join profiles p on p.user_id = d.user_id
    where d.status = 'pending'
    order by d.created_at asc limit 50
  `).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		role: text(r.role),
		reason: text(r.reason),
		createdAt: String(r.created_at)
	}));
}
async function getAdSurfaces() {
	const sql = await getSql();
	try {
		const r = (await sql`
      select ads_enabled, ads_on_dashboards, ads_on_earn, ads_on_author,
        ads_on_community_always, ads_on_static_pages, monetize_all_posts
      from site_settings where id = 1
    `)[0] || {};
		return {
			adsEnabled: flag(r.ads_enabled),
			dashboards: flag(r.ads_on_dashboards),
			earn: r.ads_on_earn == null ? true : flag(r.ads_on_earn),
			author: r.ads_on_author == null ? true : flag(r.ads_on_author),
			community: r.ads_on_community_always == null ? true : flag(r.ads_on_community_always),
			staticPages: r.ads_on_static_pages == null ? true : flag(r.ads_on_static_pages),
			monetizeAllPosts: r.monetize_all_posts == null ? true : flag(r.monetize_all_posts)
		};
	} catch {
		return {
			adsEnabled: false,
			dashboards: false,
			earn: true,
			author: true,
			community: true,
			staticPages: true,
			monetizeAllPosts: true
		};
	}
}
async function saveAdSurfaces(adminId, input) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	await sql`
    update site_settings set
      ads_on_dashboards = ${Boolean(input.dashboards)},
      ads_on_earn = ${Boolean(input.earn)},
      ads_on_author = ${Boolean(input.author)},
      ads_on_community_always = ${Boolean(input.community)},
      ads_on_static_pages = ${Boolean(input.staticPages)},
      monetize_all_posts = ${Boolean(input.monetizeAllPosts)},
      updated_at = now()
    where id = 1
  `;
	return "Ad surfaces saved.";
}
/** Roles that never see dashboard ads */
var requestPageDeleteFn_createServerFn_handler = createServerRpc({
	id: "18cb1cba9a806cf82b096f93b85634cefefb8cb8065d92cf5c53b1f45b82e614",
	name: "requestPageDeleteFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => requestPageDeleteFn.__executeServer(opts));
var requestPageDeleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(requestPageDeleteFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return requestPageDelete(context.userId, data.pageId, data.mode, data.reason);
});
var listPageDeleteRequestsFn_createServerFn_handler = createServerRpc({
	id: "2597d8efd57b4cc774841933c282c0edd27b59e699ab8ff55bdac15a4e2913d0",
	name: "listPageDeleteRequestsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listPageDeleteRequestsFn.__executeServer(opts));
var listPageDeleteRequestsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listPageDeleteRequestsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return listPageDeleteRequests(context.userId);
});
var resolvePageDeleteFn_createServerFn_handler = createServerRpc({
	id: "b81dcbe2567705c742764d270ba89054f36e02a801ca5fa14c852d657d65baa7",
	name: "resolvePageDeleteFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => resolvePageDeleteFn.__executeServer(opts));
var resolvePageDeleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(resolvePageDeleteFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return resolvePageDelete(context.userId, data.requestId, data.approve, data.note);
});
var requestAccountDeleteFn_createServerFn_handler = createServerRpc({
	id: "38024cf5627f7fe0622c54694a91ef69160966f792a19a7ef3ddb83b162bc510",
	name: "requestAccountDeleteFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => requestAccountDeleteFn.__executeServer(opts));
var requestAccountDeleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(requestAccountDeleteFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return requestAccountDelete(context.userId, data.reason);
});
var listAccountDeleteRequestsFn_createServerFn_handler = createServerRpc({
	id: "2211b72c84a2f841d09ff2f28eaeeb8d0ed46bee54d9f2cda0e627ad252f3f57",
	name: "listAccountDeleteRequestsFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => listAccountDeleteRequestsFn.__executeServer(opts));
var listAccountDeleteRequestsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAccountDeleteRequestsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return listAccountDeleteRequests(context.userId);
});
var resolveAccountDeleteFn_createServerFn_handler = createServerRpc({
	id: "0a6926be7f53dc411bd4b2c132805cae5a702b22c6f308da8aaae6c935f189f2",
	name: "resolveAccountDeleteFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => resolveAccountDeleteFn.__executeServer(opts));
var resolveAccountDeleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(resolveAccountDeleteFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return resolveAccountDelete(context.userId, data.requestId, data.approve, data.note);
});
var adSurfacesFn_createServerFn_handler = createServerRpc({
	id: "58d61d5ca3464b487a7353ccfc63558d76c575d4a5e213876e057623394affc4",
	name: "adSurfacesFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => adSurfacesFn.__executeServer(opts));
var adSurfacesFn = createServerFn({ method: "GET" }).handler(adSurfacesFn_createServerFn_handler, () => getAdSurfaces());
var saveAdSurfacesFn_createServerFn_handler = createServerRpc({
	id: "71328b7e8593499f95bed41b70207457d1ab8371ffd4793290e074a3dcaf244a",
	name: "saveAdSurfacesFn",
	filename: "src/lib/news/social-extended.ts"
}, (opts) => saveAdSurfacesFn.__executeServer(opts));
var saveAdSurfacesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveAdSurfacesFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return saveAdSurfaces(context.userId, data);
});
//#endregion
export { adSurfacesFn_createServerFn_handler, adminBanEntityFn_createServerFn_handler, adminBanUserFn_createServerFn_handler, adminListGroupsFn_createServerFn_handler, adminListPagesFn_createServerFn_handler, adminListUsersFn_createServerFn_handler, blockUserFn_createServerFn_handler, createGroupFn_createServerFn_handler, createPageFn_createServerFn_handler, createRichPostFn_createServerFn_handler, followPageFn_createServerFn_handler, getGroupFn_createServerFn_handler, getPageFn_createServerFn_handler, invitePageFn_createServerFn_handler, joinGroupFn_createServerFn_handler, listAccountDeleteRequestsFn_createServerFn_handler, listBlockedFn_createServerFn_handler, listConversationsFn_createServerFn_handler, listMessagesFn_createServerFn_handler, listOpenReportsFn_createServerFn_handler, listPageDeleteRequestsFn_createServerFn_handler, listPayoutAlertsFn_createServerFn_handler, mediaPolicyFn_createServerFn_handler, refreshPayoutAlertsFn_createServerFn_handler, requestAccountDeleteFn_createServerFn_handler, requestPageDeleteFn_createServerFn_handler, resolveAccountDeleteFn_createServerFn_handler, resolvePageDeleteFn_createServerFn_handler, resolveReportFn_createServerFn_handler, saveAdSurfacesFn_createServerFn_handler, saveMediaPolicyFn_createServerFn_handler, sendMessageFn_createServerFn_handler, socialProfileFn_createServerFn_handler, startChatFn_createServerFn_handler, submitReportFn_createServerFn_handler, updateSocialProfileFn_createServerFn_handler };

//# sourceMappingURL=social-extended-CuJsuF-8.js.map
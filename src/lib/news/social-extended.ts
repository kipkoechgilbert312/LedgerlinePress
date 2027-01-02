/**
 * Social extensions: reports, blocks, inbox, pages/groups, profile lock, reels, admin tools.
 */
import { getSql } from "@/lib/db";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { canUseInAppMessaging } from "@/lib/news/messaging-access";
import { createNotification } from "./reader";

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
function wordCount(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}
function slugify(raw: string) {
  return String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "page";
}

async function requireUser(sql: any, userId: string) {
  const rows = await sql`
    select user_id, role, status, social_banned, profile_locked, display_name, handle, avatar_url,
      payment_method, payment_details, social_followers
    from profiles where user_id = ${userId}
  `;
  if (!rows[0]) throw new Error("Profile not found.");
  if (text(rows[0].status) === "blocked" || flag(rows[0].social_banned)) {
    throw new Error("Your account is blocked from community features.");
  }
  return rows[0];
}

async function isBlocked(sql: any, a: string, b: string) {
  const r = await sql`
    select 1 from social_blocks
    where (blocker_id = ${a} and blocked_id = ${b}) or (blocker_id = ${b} and blocked_id = ${a})
    limit 1
  `;
  return Boolean(r[0]);
}

export async function getMediaPolicy() {
  const sql = await getSql();
  try {
    const rows = await sql`
      select social_max_post_words, social_allow_images, social_allow_short_video,
        social_allow_drama_video, social_max_video_seconds, social_payout_notify_admin,
        payout_day, min_payout_cents, currency
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    return {
      maxPostWords: Math.min(1000, Math.max(100, num(r.social_max_post_words) || 800)),
      allowImages: r.social_allow_images == null ? true : flag(r.social_allow_images),
      allowShortVideo: r.social_allow_short_video == null ? true : flag(r.social_allow_short_video),
      allowDramaVideo: flag(r.social_allow_drama_video),
      maxVideoSeconds: Math.max(15, num(r.social_max_video_seconds) || 90),
      payoutNotifyAdmin: r.social_payout_notify_admin == null ? true : flag(r.social_payout_notify_admin),
      payoutDay: Math.min(28, Math.max(1, num(r.payout_day) || 28)),
      minPayoutCents: num(r.min_payout_cents) || 200000,
      currency: text(r.currency) || "KES",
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
      minPayoutCents: 200000,
      currency: "KES",
    };
  }
}

export async function saveMediaPolicy(adminId: string, input: Partial<Awaited<ReturnType<typeof getMediaPolicy>>>) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  await sql`
    update site_settings set
      social_max_post_words = ${Math.min(1000, Math.max(100, num(input.maxPostWords) || 800))},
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

// ── Reports ────────────────────────────────────────────────────────

export async function submitReport(input: {
  reporterId: string;
  targetType: string;
  targetId: string;
  reason: string;
  detail: string;
}) {
  const sql = await getSql();
  await requireUser(sql, input.reporterId);
  const allowed = ["post", "user", "message", "page", "group", "comment"];
  if (!allowed.includes(input.targetType)) throw new Error("Invalid report type.");
  const id = crypto.randomUUID();
  await sql`
    insert into social_reports (id, reporter_id, target_type, target_id, reason, detail)
    values (
      ${id}, ${input.reporterId}, ${input.targetType}, ${input.targetId.slice(0, 80)},
      ${clean(input.reason, 120)}, ${clean(input.detail, 1000)}
    )
  `;
  // Notify admins
  const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 20`;
  for (const a of admins) {
    try {
      await createNotification(
        text(a.user_id),
        "report",
        "New community report",
        `${input.targetType}: ${clean(input.reason, 80)}`,
        "/desk",
      );
    } catch {
      /* */
    }
  }
  return "Report submitted. An admin will review it.";
}

export async function listOpenReports(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor", "support"].includes(text(me[0].role))) {
    throw new Error("Staff only.");
  }
  const rows = await sql`
    select r.*, p.display_name as reporter_name
    from social_reports r
    join profiles p on p.user_id = r.reporter_id
    where r.status in ('open', 'reviewing')
    order by r.created_at asc limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    reporterId: text(r.reporter_id),
    reporterName: text(r.reporter_name),
    targetType: text(r.target_type),
    targetId: text(r.target_id),
    reason: text(r.reason),
    detail: text(r.detail),
    status: text(r.status),
    createdAt: String(r.created_at),
  }));
}

export async function resolveReport(
  adminId: string,
  reportId: string,
  decision: "actioned" | "dismissed",
  adminNote: string,
  banUserId?: string,
) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");

  const rep = await sql`select * from social_reports where id = ${reportId}`;
  if (!rep[0]) throw new Error("Report not found.");

  if (decision === "actioned" && banUserId) {
    await sql`
      update profiles set social_banned = true, social_ban_reason = ${clean(adminNote, 300)}, status = 'blocked'
      where user_id = ${banUserId}
    `;
  }

  await sql`
    update social_reports set
      status = ${decision},
      admin_note = ${clean(adminNote, 500)},
      resolved_by = ${adminId},
      resolved_at = now()
    where id = ${reportId}
  `;

  const reporterId = text(rep[0].reporter_id);
  if (decision === "dismissed") {
    await createNotification(
      reporterId,
      "report",
      "Report reviewed",
      adminNote || "We reviewed your report and found no violation. Thank you for helping keep the community safe.",
      "/community",
    );
  } else {
    await createNotification(
      reporterId,
      "report",
      "Report actioned",
      adminNote || "We reviewed your report and took action. Thank you.",
      "/community",
    );
  }
  return decision === "dismissed" ? "Report dismissed; reporter notified." : "Action taken; reporter notified.";
}

// ── Blocks ─────────────────────────────────────────────────────────

export async function blockUser(blockerId: string, blockedId: string, reason = "") {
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

export async function unblockUser(blockerId: string, blockedId: string) {
  const sql = await getSql();
  await sql`delete from social_blocks where blocker_id = ${blockerId} and blocked_id = ${blockedId}`;
  return "User unblocked.";
}

export async function listBlocked(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select b.blocked_id, b.reason, b.created_at, p.display_name, p.handle, p.avatar_url
    from social_blocks b
    join profiles p on p.user_id = b.blocked_id
    where b.blocker_id = ${userId}
    order by b.created_at desc limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    userId: text(r.blocked_id),
    name: text(r.display_name),
    handle: text(r.handle),
    avatar: text(r.avatar_url),
    reason: text(r.reason),
    createdAt: String(r.created_at),
  }));
}

// ── Inbox ──────────────────────────────────────────────────────────

export async function getOrCreateConversation(userA: string, userB: string) {
  if (userA === userB) throw new Error("Cannot message yourself.");
  const sql = await getSql();
  await requireUser(sql, userA);
  if (await isBlocked(sql, userA, userB)) throw new Error("You cannot message this user.");

  // Find existing 1:1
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

export async function sendMessage(senderId: string, conversationId: string, bodyRaw: string) {
  const sql = await getSql();
  await requireUser(sql, senderId);
  const body = clean(bodyRaw, 2000);
  if (!body) throw new Error("Write a message.");
  const mem = await sql`
    select 1 from social_conversation_members where conversation_id = ${conversationId} and user_id = ${senderId}
  `;
  if (!mem[0]) throw new Error("Not in this conversation.");

  // Block check vs other members
  const others = await sql`
    select user_id from social_conversation_members
    where conversation_id = ${conversationId} and user_id <> ${senderId}
  `;
  for (const o of others) {
    if (await isBlocked(sql, senderId, text(o.user_id))) throw new Error("You cannot message this user.");
  }

  const id = crypto.randomUUID();
  await sql`
    insert into social_messages (id, conversation_id, sender_id, body)
    values (${id}, ${conversationId}, ${senderId}, ${body})
  `;
  await sql`update social_conversations set updated_at = now() where id = ${conversationId}`;
  for (const o of others) {
    try {
      await createNotification(text(o.user_id), "message", "New message", body.slice(0, 80), "/community/inbox");
    } catch {
      /* */
    }
  }
  return id;
}

export async function listConversations(userId: string) {
  const sql = await getSql();
  const rows = await sql`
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
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    otherId: text(r.other_id),
    otherName: text(r.other_name) || "User",
    lastBody: text(r.last_body),
    updatedAt: String(r.updated_at),
  }));
}

export async function listMessages(userId: string, conversationId: string) {
  const sql = await getSql();
  const mem = await sql`
    select 1 from social_conversation_members where conversation_id = ${conversationId} and user_id = ${userId}
  `;
  if (!mem[0]) throw new Error("Not in this conversation.");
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
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    senderId: text(r.sender_id),
    senderName: text(r.display_name),
    body: text(r.body),
    createdAt: String(r.created_at),
    mine: text(r.sender_id) === userId,
  }));
}

// ── Pages ──────────────────────────────────────────────────────────

export async function createPage(ownerId: string, name: string, description: string, category = "general") {
  const sql = await getSql();
  await requireUser(sql, ownerId);
  const n = clean(name, 80);
  if (n.length < 2) throw new Error("Page name too short.");
  let slug = slugify(n);
  const taken = await sql`select 1 from social_pages where slug = ${slug}`;
  if (taken[0]) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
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
  return { id, slug };
}

export async function followPage(userId: string, pageId: string) {
  const sql = await getSql();
  await requireUser(sql, userId);
  const page = await sql`select status from social_pages where id = ${pageId}`;
  if (!page[0] || text(page[0].status) === "banned") throw new Error("Page unavailable.");
  const ins = await sql`
    insert into social_page_follows (page_id, user_id) values (${pageId}, ${userId})
    on conflict do nothing returning page_id
  `;
  if (ins[0]) await sql`update social_pages set followers = followers + 1 where id = ${pageId}`;
  return "Following page.";
}

export async function getPage(slug: string, viewerId?: string) {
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
    posts: posts.map((p: Record<string, any>) => ({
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
      authorHandle: text(p.handle),
    })),
  };
}

export async function inviteToPage(inviterId: string, pageId: string) {
  const sql = await getSql();
  await requireUser(sql, inviterId);
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  const id = crypto.randomUUID();
  await sql`
    insert into social_entity_invites (id, entity_type, entity_id, inviter_id, invite_code)
    values (${id}, 'page', ${pageId}, ${inviterId}, ${code})
  `;
  return code;
}

// ── Groups ─────────────────────────────────────────────────────────

export async function createGroup(ownerId: string, name: string, description: string, privacy: "public" | "private") {
  const sql = await getSql();
  await requireUser(sql, ownerId);
  const n = clean(name, 80);
  if (n.length < 2) throw new Error("Group name too short.");
  let slug = slugify(n);
  const taken = await sql`select 1 from social_groups where slug = ${slug}`;
  if (taken[0]) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
  const id = crypto.randomUUID();
  await sql`
    insert into social_groups (id, owner_id, name, slug, description, privacy, members)
    values (${id}, ${ownerId}, ${n}, ${slug}, ${clean(description, 500)}, ${privacy}, 1)
  `;
  await sql`
    insert into social_group_members (group_id, user_id, role, status)
    values (${id}, ${ownerId}, 'owner', 'active')
  `;
  return { id, slug };
}

export async function joinGroup(userId: string, groupId: string) {
  const sql = await getSql();
  await requireUser(sql, userId);
  const g = await sql`select privacy, status from social_groups where id = ${groupId}`;
  if (!g[0] || text(g[0].status) === "banned") throw new Error("Group unavailable.");
  const status = text(g[0].privacy) === "private" ? "pending" : "active";
  const ins = await sql`
    insert into social_group_members (group_id, user_id, role, status)
    values (${groupId}, ${userId}, 'member', ${status})
    on conflict do nothing returning group_id
  `;
  if (ins[0] && status === "active") {
    await sql`update social_groups set members = members + 1 where id = ${groupId}`;
  }
  return status === "pending" ? "Join request sent." : "Joined group.";
}

export async function getGroup(slug: string, viewerId?: string) {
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
    ownerId: text(r.owner_id),
  };
}

// ── Profiles ───────────────────────────────────────────────────────

export async function getPublicSocialProfile(handle: string, viewerId?: string) {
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

  let posts: any[] = [];
  if (showContent) {
    const pr = await sql`
      select id, body, image_url, video_url, media_kind, likes, comments, views, created_at
      from social_posts
      where user_id = ${text(r.user_id)} and status = 'published'
      order by created_at desc limit 40
    `;
    posts = pr.map((p: Record<string, any>) => ({
      id: text(p.id),
      body: text(p.body),
      imageUrl: text(p.image_url),
      videoUrl: text(p.video_url),
      mediaKind: text(p.media_kind),
      likes: num(p.likes),
      comments: num(p.comments),
      views: num(p.views),
      createdAt: String(p.created_at),
    }));
  }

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
    isSelf: Boolean(isSelf),
  };
}

export async function updateSocialProfile(
  userId: string,
  input: {
    socialBio?: string;
    avatarUrl?: string;
    profileLocked?: boolean;
    profilePhotoPublic?: boolean;
    paymentMethod?: string;
    paymentDetails?: string;
  },
) {
  const sql = await getSql();
  await requireUser(sql, userId);
  if (input.socialBio != null) {
    await sql`update profiles set social_bio = ${clean(input.socialBio, 500)} where user_id = ${userId}`;
  }
  if (input.avatarUrl != null) {
    await sql`update profiles set avatar_url = ${clean(input.avatarUrl, 500)} where user_id = ${userId}`;
  }
  if (input.profileLocked != null) {
    await sql`update profiles set profile_locked = ${Boolean(input.profileLocked)} where user_id = ${userId}`;
  }
  if (input.profilePhotoPublic != null) {
    await sql`update profiles set profile_photo_public = ${Boolean(input.profilePhotoPublic)} where user_id = ${userId}`;
  }
  if (input.paymentMethod != null) {
    await sql`
      update profiles set payment_method = ${clean(input.paymentMethod, 40)},
        payment_details = ${clean(input.paymentDetails || "", 300)}
      where user_id = ${userId}
    `;
  }
  return "Profile updated.";
}

// ── Enhanced create post (word limit, media kinds, share, page) ───

async function createRichPostImpl(input: {
  userId: string;
  body: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaKind?: string;
  pageId?: string;
  groupId?: string;
  sharedPostId?: string;
  sharedPageId?: string;
  category?: string;
}) {
  const sql = await getSql();
  await requireUser(sql, input.userId);
  const policy = await getMediaPolicy();
  const body = clean(input.body, 8000);
  const wc = wordCount(body);
  if (wc > policy.maxPostWords) {
    throw new Error(`Posts are limited to ${policy.maxPostWords} words (yours: ${wc}).`);
  }

  let mediaKind = input.mediaKind || "text";
  const imageUrl = clean(input.imageUrl || "", 800);
  const videoUrl = clean(input.videoUrl || "", 800);
  if (imageUrl) mediaKind = "image";
  if (videoUrl) mediaKind = input.mediaKind === "drama_video" ? "drama_video" : input.mediaKind === "reel" ? "reel" : "short_video";

  if (mediaKind === "image" && !policy.allowImages) throw new Error("Image posts are disabled by LedgerlinePress.");
  if ((mediaKind === "short_video" || mediaKind === "reel") && !policy.allowShortVideo) {
    throw new Error("Short videos / reels are disabled by LedgerlinePress.");
  }
  if (mediaKind === "drama_video" && !policy.allowDramaVideo) {
    throw new Error("Drama / long videos are disabled by LedgerlinePress.");
  }

  // Reuse social createPost path via insert
  const { createPost } = await import("./social-feed.server");
  const base = await createPost({
    userId: input.userId,
    body,
    imageUrl: imageUrl || videoUrl,
    category: input.category,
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

// ── Admin: users, pages, groups, ban, payout alerts ────────────────

export async function adminListUsers(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const rows = await sql`
    select p.user_id, p.display_name, p.handle, p.role, p.status, p.social_banned, p.social_followers,
      p.social_monetized, p.payment_method, p.created_at,
      coalesce((select sum(amount_cents)::int from earnings e
        where e.user_id = p.user_id and coalesce(e.status,'available') = 'available'), 0) as earned_cents
    from profiles p
    where p.user_id <> 'desk'
    order by p.created_at desc limit 200
  `;
  return rows.map((r: Record<string, any>) => ({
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
    createdAt: String(r.created_at),
  }));
}

export async function adminBanUser(adminId: string, userId: string, ban: boolean, reason: string) {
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

export async function adminListPages(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor"].includes(text(me[0].role))) throw new Error("Staff only.");
  const rows = await sql`
    select pg.*, p.display_name as owner_name,
      (select count(*)::int from social_posts sp where sp.page_id = pg.id and sp.status = 'published') as post_count,
      (select coalesce(sum(likes+comments+shares+views),0)::int from social_posts sp where sp.page_id = pg.id) as interactions
    from social_pages pg
    join profiles p on p.user_id = pg.owner_id
    order by pg.created_at desc limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    name: text(r.name),
    slug: text(r.slug),
    status: text(r.status),
    followers: num(r.followers),
    ownerName: text(r.owner_name),
    postCount: num(r.post_count),
    interactions: num(r.interactions),
    createdAt: String(r.created_at),
  }));
}

export async function adminListGroups(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor"].includes(text(me[0].role))) throw new Error("Staff only.");
  const rows = await sql`
    select g.*, p.display_name as owner_name
    from social_groups g
    join profiles p on p.user_id = g.owner_id
    order by g.created_at desc limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    name: text(r.name),
    slug: text(r.slug),
    status: text(r.status),
    members: num(r.members),
    privacy: text(r.privacy),
    ownerName: text(r.owner_name),
    createdAt: String(r.created_at),
  }));
}

export async function adminBanEntity(
  adminId: string,
  entityType: "page" | "group",
  entityId: string,
  ban: boolean,
  reason: string,
) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const status = ban ? "banned" : "active";
  if (entityType === "page") {
    await sql`update social_pages set status = ${status}, ban_reason = ${clean(reason, 300)} where id = ${entityId}`;
  } else {
    await sql`update social_groups set status = ${status}, ban_reason = ${clean(reason, 300)} where id = ${entityId}`;
  }
  return ban ? `${entityType} banned.` : `${entityType} restored.`;
}

/** Scan balances and open alerts for users at min payout (call from admin or cron-ish). */
export async function refreshPayoutAlerts(adminId?: string) {
  const sql = await getSql();
  const policy = await getMediaPolicy();
  if (!policy.payoutNotifyAdmin) return { count: 0 };

  const month = new Date().toISOString().slice(0, 7);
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
    const id = crypto.randomUUID();
    const ins = await sql`
      insert into social_payout_alerts (id, user_id, balance_cents, period, status)
      values (${id}, ${text(r.user_id)}, ${bal}, ${month}, 'open')
      on conflict (user_id, period) do nothing
      returning id
    `;
    if (ins[0]) {
      count += 1;
      for (const a of admins) {
        try {
          await createNotification(
            text(a.user_id),
            "payout",
            "Payout threshold reached",
            `${text(r.display_name)} has ${(bal / 100).toFixed(2)} ${policy.currency} ready (min met). Payout day: ${policy.payoutDay}.`,
            "/desk",
          );
        } catch {
          /* */
        }
      }
    }
  }
  return { count, payoutDay: policy.payoutDay, minPayoutCents: policy.minPayoutCents };
}

export async function listPayoutAlerts(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "accountant"].includes(text(me[0].role))) throw new Error("Staff only.");
  const rows = await sql`
    select a.*, p.display_name, p.handle, p.payment_method, p.payment_details
    from social_payout_alerts a
    join profiles p on p.user_id = a.user_id
    where a.status = 'open'
    order by a.balance_cents desc limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    name: text(r.display_name),
    handle: text(r.handle),
    balanceCents: num(r.balance_cents),
    period: text(r.period),
    paymentMethod: text(r.payment_method),
    paymentDetails: text(r.payment_details),
    createdAt: String(r.created_at),
  }));
}

// ── Server functions ───────────────────────────────────────────────

export const mediaPolicyFn = createServerFn({ method: "GET" }).handler(() => getMediaPolicy());

export const saveMediaPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return saveMediaPolicy(context.userId, data);
  });

export const submitReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { targetType: string; targetId: string; reason: string; detail: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return submitReport({ reporterId: context.userId, ...data });
  });

export const listOpenReportsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return listOpenReports(context.userId);
  });

export const resolveReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { reportId: string; decision: "actioned" | "dismissed"; adminNote: string; banUserId?: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return resolveReport(context.userId, data.reportId, data.decision, data.adminNote, data.banUserId);
  });

export const blockUserFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { blockedId: string; reason?: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return blockUser(context.userId, data.blockedId, data.reason);
  });

export const listBlockedFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) return [];
    return listBlocked(context.userId);
  });


async function assertMessagingAccess(userId: string) {
  try {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
    const role = String(rows[0]?.role || "");
    if (!canUseInAppMessaging(role)) {
      throw new Error(
        "In-app messaging is for staff and promoted contributors. Use Contact, Help, Support, or email.",
      );
    }
  } catch (e) {
    if (e instanceof Error && e.message.includes("In-app messaging")) throw e;
    throw new Error("Could not verify messaging access.");
  }
}

export const startChatFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { otherUserId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    await assertMessagingAccess(context.userId);
    return getOrCreateConversation(context.userId, data.otherUserId);
  });

export const sendMessageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { conversationId: string; body: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    await assertMessagingAccess(context.userId);
    return sendMessage(context.userId, data.conversationId, data.body);
  });

export const listConversationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) return [];
    try {
      await assertMessagingAccess(context.userId);
    } catch {
      return [];
    }
    return listConversations(context.userId);
  });

export const listMessagesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .inputValidator((d: { conversationId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return listMessages(context.userId, data.conversationId);
  });

export const createPageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { name: string; description: string; category?: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return createPage(context.userId, data.name, data.description, data.category);
  });

export const followPageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { pageId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return followPage(context.userId, data.pageId);
  });

export const getPageFn = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) => getPage(data.slug));

export const invitePageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { pageId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return inviteToPage(context.userId, data.pageId);
  });

export const createGroupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { name: string; description: string; privacy: "public" | "private" }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return createGroup(context.userId, data.name, data.description, data.privacy);
  });

export const joinGroupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { groupId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return joinGroup(context.userId, data.groupId);
  });

export const getGroupFn = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) => getGroup(data.slug));

export const socialProfileFn = createServerFn({ method: "GET" })
  .inputValidator((d: { handle: string }) => d)
  .handler(async ({ data }) => getPublicSocialProfile(data.handle));

export const updateSocialProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return updateSocialProfile(context.userId, data);
  });

export const createRichPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return createRichPost({ userId: context.userId, ...data });
  });

export const adminListUsersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminListUsers(context.userId);
  });

export const adminBanUserFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { userId: string; ban: boolean; reason: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminBanUser(context.userId, data.userId, data.ban, data.reason);
  });

export const adminListPagesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminListPages(context.userId);
  });

export const adminListGroupsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminListGroups(context.userId);
  });

export const adminBanEntityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { entityType: "page" | "group"; entityId: string; ban: boolean; reason: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminBanEntity(context.userId, data.entityType, data.entityId, data.ban, data.reason);
  });

export const refreshPayoutAlertsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return refreshPayoutAlerts(context.userId);
  });

export const listPayoutAlertsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return listPayoutAlerts(context.userId);
  });

// ── Page delete request (admin reviews) ───────────────────────────

export async function requestPageDelete(userId: string, pageId: string, mode: "temporary" | "permanent", reason: string) {
  const sql = await getSql();
  const page = await sql`select owner_id, status from social_pages where id = ${pageId}`;
  if (!page[0] || text(page[0].owner_id) !== userId) throw new Error("Only the page owner can request deletion.");
  if (text(page[0].status) === "banned") throw new Error("Page already banned.");
  const id = crypto.randomUUID();
  await sql`
    insert into social_page_delete_requests (id, page_id, requester_id, mode, reason)
    values (${id}, ${pageId}, ${userId}, ${mode}, ${clean(reason, 500)})
  `;
  const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 10`;
  for (const a of admins) {
    try {
      await createNotification(text(a.user_id), "page_delete", "Page deletion request", clean(reason, 120), "/desk");
    } catch { /* */ }
  }
  return "Deletion requested. An admin must review before the page is removed.";
}

export async function resolvePageDelete(adminId: string, requestId: string, approve: boolean, note: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const rows = await sql`select * from social_page_delete_requests where id = ${requestId}`;
  if (!rows[0] || text(rows[0].status) !== "pending") throw new Error("Request not found.");
  const r = rows[0];
  if (approve) {
    const mode = text(r.mode);
    if (mode === "permanent") {
      await sql`update social_pages set status = 'banned', ban_reason = ${clean(note || text(r.reason), 300)}, deleted_at = now(), delete_mode = 'permanent' where id = ${text(r.page_id)}`;
    } else {
      await sql`update social_pages set status = 'banned', ban_reason = ${"Temporary: " + clean(text(r.reason), 200)}, deleted_at = now(), delete_mode = 'temporary' where id = ${text(r.page_id)}`;
    }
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
    await createNotification(
      text(r.requester_id),
      "page_delete",
      approve ? "Page deletion approved" : "Page deletion rejected",
      note || (approve ? "Your page was removed after review." : "Your page was kept."),
      "/community",
    );
  } catch { /* */ }
  return approve ? "Page deletion approved." : "Request rejected; page kept.";
}

export async function listPageDeleteRequests(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const rows = await sql`
    select d.*, pg.name as page_name, p.display_name as requester_name
    from social_page_delete_requests d
    join social_pages pg on pg.id = d.page_id
    join profiles p on p.user_id = d.requester_id
    where d.status = 'pending'
    order by d.created_at asc limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    pageId: text(r.page_id),
    pageName: text(r.page_name),
    requesterName: text(r.requester_name),
    mode: text(r.mode),
    reason: text(r.reason),
    createdAt: String(r.created_at),
  }));
}

// ── Account deletion request (authors/users — admin only completes) ─

export async function requestAccountDelete(userId: string, reason: string) {
  const sql = await getSql();
  await requireUser(sql, userId);
  const open = await sql`
    select 1 from account_delete_requests where user_id = ${userId} and status = 'pending' limit 1
  `;
  if (open[0]) return "You already have a pending deletion request.";
  const id = crypto.randomUUID();
  await sql`
    insert into account_delete_requests (id, user_id, reason)
    values (${id}, ${userId}, ${clean(reason, 800)})
  `;
  const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 10`;
  for (const a of admins) {
    try {
      await createNotification(text(a.user_id), "account_delete", "Account deletion request", clean(reason, 120), "/desk");
    } catch { /* */ }
  }
  return "Deletion requested. An admin will review. You cannot delete your account yourself.";
}

export async function resolveAccountDelete(adminId: string, requestId: string, approve: boolean, note: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const rows = await sql`select * from account_delete_requests where id = ${requestId}`;
  if (!rows[0] || text(rows[0].status) !== "pending") throw new Error("Request not found.");
  const r = rows[0];
  if (approve) {
    await sql`
      update profiles set status = 'blocked', social_banned = true,
        social_ban_reason = ${"Account deleted: " + clean(note || text(r.reason), 200)}
      where user_id = ${text(r.user_id)}
    `;
  }
  await sql`
    update account_delete_requests set
      status = ${approve ? "approved" : "rejected"},
      admin_note = ${clean(note, 400)},
      resolved_by = ${adminId},
      resolved_at = now()
    where id = ${requestId}
  `;
  if (!approve) {
    try {
      await createNotification(text(r.user_id), "account_delete", "Deletion request rejected", note || "Your account remains active.", "/earn");
    } catch { /* */ }
  }
  return approve ? "Account marked deleted/blocked." : "Request rejected.";
}

export async function listAccountDeleteRequests(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const rows = await sql`
    select d.*, p.display_name, p.handle, p.role
    from account_delete_requests d
    join profiles p on p.user_id = d.user_id
    where d.status = 'pending'
    order by d.created_at asc limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    name: text(r.display_name),
    handle: text(r.handle),
    role: text(r.role),
    reason: text(r.reason),
    createdAt: String(r.created_at),
  }));
}

// ── Site-wide ad surface toggles ───────────────────────────────────

export async function getAdSurfaces() {
  const sql = await getSql();
  try {
    const rows = await sql`
      select ads_enabled, ads_on_dashboards, ads_on_earn, ads_on_author,
        ads_on_community_always, ads_on_static_pages, monetize_all_posts
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    return {
      adsEnabled: flag(r.ads_enabled),
      dashboards: flag(r.ads_on_dashboards),
      earn: r.ads_on_earn == null ? true : flag(r.ads_on_earn),
      author: r.ads_on_author == null ? true : flag(r.ads_on_author),
      community: r.ads_on_community_always == null ? true : flag(r.ads_on_community_always),
      staticPages: r.ads_on_static_pages == null ? true : flag(r.ads_on_static_pages),
      monetizeAllPosts: r.monetize_all_posts == null ? true : flag(r.monetize_all_posts),
    };
  } catch {
    return { adsEnabled: false, dashboards: false, earn: true, author: true, community: true, staticPages: true, monetizeAllPosts: true };
  }
}

export async function saveAdSurfaces(adminId: string, input: Partial<Awaited<ReturnType<typeof getAdSurfaces>>>) {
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
const NO_DASH_AD_ROLES = new Set(["admin", "super_admin", "editor", "support", "accountant", "desk"]);

export function roleSeesDashboardAds(role: string | undefined | null) {
  if (!role) return true; // logged-out dashboards rare — still allow
  return !NO_DASH_AD_ROLES.has(String(role));
}

export const requestPageDeleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { pageId: string; mode: "temporary" | "permanent"; reason: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return requestPageDelete(context.userId, data.pageId, data.mode, data.reason);
  });

export const listPageDeleteRequestsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return listPageDeleteRequests(context.userId);
  });

export const resolvePageDeleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { requestId: string; approve: boolean; note: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return resolvePageDelete(context.userId, data.requestId, data.approve, data.note);
  });

export const requestAccountDeleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { reason: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return requestAccountDelete(context.userId, data.reason);
  });

export const listAccountDeleteRequestsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return listAccountDeleteRequests(context.userId);
  });

export const resolveAccountDeleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { requestId: string; approve: boolean; note: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return resolveAccountDelete(context.userId, data.requestId, data.approve, data.note);
  });

export const adSurfacesFn = createServerFn({ method: "GET" }).handler(() => getAdSurfaces());

export const saveAdSurfacesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return saveAdSurfaces(context.userId, data);
  });

export const createRichPost = createServerOnlyFn(createRichPostImpl);

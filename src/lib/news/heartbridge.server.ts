/**
 * HeartBridge / Advice Corner
 * Relationship advice, reconciliation requests, community guidance.
 * Monetization: free seeking advice; optional premium posts; teaser + paywall unlocks.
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

const STAFF = new Set(["admin", "super_admin", "editor", "support", "moderator"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export type HeartBridgeSettings = {
  enabled: boolean;
  moderationMode: "open" | "review";
  pageTitle: string;
  pageSubtitle: string;
  premiumPostCents: number;
  unlockCents: number;
  photoUnlockCents: number;
  phoneUnlockCents: number;
  profileUnlockCents: number;
  memberCommissionBps: number;
  platformCommissionBps: number;
  minWithdrawCents: number;
  adsEnabled: boolean;
  guestAdvice: boolean;
  guidelinesMd: string;
  aboutMd: string;
  premiumRequired: boolean;
};

const CATEGORIES = ["love", "marriage", "family", "friendship", "breakup", "other"] as const;
export type HbCategory = (typeof CATEGORIES)[number];

export async function getHeartBridgeSettings(): Promise<HeartBridgeSettings> {
  const defaults: HeartBridgeSettings = {
    enabled: true,
    moderationMode: "review",
    pageTitle: "Advice Corner",
    pageSubtitle: "Share your story. Seek advice. Rebuild bonds.",
    premiumPostCents: 0,
    unlockCents: 0,
    photoUnlockCents: 10000,
    phoneUnlockCents: 10000,
    profileUnlockCents: 15000,
    memberCommissionBps: 7000,
    platformCommissionBps: 3000,
    minWithdrawCents: 50000,
    adsEnabled: true,
    guestAdvice: true,
    guidelinesMd: "",
    aboutMd: "",
    premiumRequired: false,
  };
  try {
    // Select * so missing optional columns never break the query
    const rows = await q(`select * from site_settings limit 1`);
    const r = rows[0] || {};
    return {
      enabled: r.heartbridge_enabled == null ? defaults.enabled : flag(r.heartbridge_enabled),
      moderationMode: text(r.heartbridge_moderation_mode) === "open" ? "open" : "review",
      pageTitle: text(r.heartbridge_page_title) || defaults.pageTitle,
      pageSubtitle: text(r.heartbridge_page_subtitle) || defaults.pageSubtitle,
      premiumPostCents: num(r.heartbridge_premium_post_cents) || defaults.premiumPostCents,
      unlockCents: num(r.heartbridge_unlock_cents) || defaults.unlockCents,
      photoUnlockCents: num(r.heartbridge_photo_unlock_cents) || num(r.heartbridge_unlock_cents) || defaults.photoUnlockCents,
      phoneUnlockCents: num(r.heartbridge_contact_unlock_cents) || defaults.phoneUnlockCents,
      profileUnlockCents: num(r.heartbridge_profile_unlock_cents) || defaults.profileUnlockCents,
      memberCommissionBps: num(r.heartbridge_member_commission_bps) || defaults.memberCommissionBps,
      platformCommissionBps: num(r.heartbridge_platform_commission_bps) || defaults.platformCommissionBps,
      minWithdrawCents: num(r.heartbridge_min_withdraw_cents) || defaults.minWithdrawCents,
      adsEnabled: r.heartbridge_ads_enabled == null ? defaults.adsEnabled : flag(r.heartbridge_ads_enabled),
      guestAdvice: r.heartbridge_guest_advice == null ? defaults.guestAdvice : flag(r.heartbridge_guest_advice),
      guidelinesMd: text(r.heartbridge_guidelines_md),
      aboutMd: text(r.heartbridge_about_md),
      premiumRequired: flag(r.heartbridge_premium_required),
    };
  } catch (err) {
    console.error("[getHeartBridgeSettings]", err);
    return defaults;
  }
}

async function getProfile(userId: string) {
  const rows = await q(
    `select display_name, handle, avatar_url, role,
            coalesce(heartbridge_banned, false) as heartbridge_banned,
            coalesce(banned, false) as banned,
            coalesce(social_banned, false) as social_banned
     from profiles where user_id = $1 limit 1`,
    [userId],
  );
  return rows[0] || {};
}

function mapRequest(r: Record<string, any>, unlocked = true) {
  const isPaywalled = flag(r.is_paywalled);
  const body = unlocked || !isPaywalled ? text(r.body) : "";
  const teaser = text(r.teaser) || (isPaywalled ? text(r.body).slice(0, 220) + "…" : "");
  return {
    id: text(r.id),
    kind: text(r.kind) || "advice",
    title: text(r.title),
    body,
    teaser: isPaywalled ? teaser : "",
    isPaywalled,
    unlockPriceCents: num(r.unlock_price_cents),
    unlocked,
    category: text(r.category) || "family",
    seeking: text(r.seeking),
    isAnonymous: flag(r.is_anonymous),
    isPremiumPost: flag(r.is_premium_post),
    status: text(r.status),
    likes: num(r.likes),
    commentsCount: num(r.comments_count),
    shares: num(r.shares),
    views: num(r.views),
    imageUrl: text(r.image_url),
    successOutcome: text(r.success_outcome),
    publishedAt: text(r.published_at) || text(r.created_at),
    authorName: flag(r.is_anonymous) ? "Anonymous" : text(r.display_name) || text(r.handle) || "Member",
    authorHandle: flag(r.is_anonymous) ? "" : text(r.handle),
    authorAvatar: flag(r.is_anonymous) ? "" : text(r.avatar_url),
  };
}

// ——— Public server functions ———

export const heartBridgeSettingsFn = async () =>
  getHeartBridgeSettings();

export const listHeartBridgeFn = async ({ data }: { data?: {
  q?: string;
  category?: string;
  kind?: string;
  sort?: string;
  limit?: number;
  offset?: number;
} } = { data: {} }) => {
    let settings: HeartBridgeSettings;
    try {
      settings = await getHeartBridgeSettings();
    } catch {
      settings = await getHeartBridgeSettings(); // already has internal defaults
    }
    if (!settings || !settings.enabled) return { settings: settings || { enabled: false, pageTitle: "Advice Corner", pageSubtitle: "", adsEnabled: false, premiumPostCents: 0, unlockCents: 0, photoUnlockCents: 0, phoneUnlockCents: 0, profileUnlockCents: 0, memberCommissionBps: 7000, platformCommissionBps: 3000, minWithdrawCents: 0, guestAdvice: true, guidelinesMd: "", aboutMd: "", premiumRequired: false, moderationMode: "review" as const }, requests: [] as any[] };
    data = data || {};

    try {
    const limit = Math.min(Math.max(num(data.limit) || 24, 1), 60);
    const offset = Math.max(num(data.offset) || 0, 0);
    const params: unknown[] = [];
    let where = `r.status = 'published'`;
    if (data.kind) {
      params.push(text(data.kind));
      where += ` and r.kind = $${params.length}`;
    }
    if (data.category) {
      params.push(text(data.category));
      where += ` and r.category = $${params.length}`;
    }
    if (data.q) {
      params.push(`%${text(data.q).slice(0, 80)}%`);
      where += ` and (r.title ilike $${params.length} or r.body ilike $${params.length} or r.teaser ilike $${params.length})`;
    }
    const sort = text(data.sort) || "new";
    if (sort === "featured") {
      where += ` and coalesce(r.is_featured, false) = true`;
    }
    let orderBy = `r.published_at desc nulls last, r.created_at desc`;
    if (sort === "liked") orderBy = `r.likes desc, r.published_at desc nulls last`;
    if (sort === "featured") orderBy = `r.published_at desc nulls last, r.likes desc`;
    params.push(limit, offset);
    const rows = await q(
      `select r.*, p.display_name, p.handle, p.avatar_url,
              coalesce(p.ledgerline_verified, false) as author_verified,
              coalesce(p.avatar_style, 'half') as author_avatar_style
       from heartbridge_requests r
       left join profiles p on p.user_id = r.user_id
       where ${where}
       order by ${orderBy}
       limit $${params.length - 1} offset $${params.length}`,
      params,
    );
    return {
      settings,
      requests: rows.map((r) => ({
        ...mapRequest(r, false),
        isFeatured: flag(r.is_featured),
        authorVerified: flag(r.author_verified),
        authorAvatarStyle: text(r.author_avatar_style) === "full" ? "full" : "half",
      })),
    };
    } catch (err) {
      console.error("[listHeartBridgeFn]", err);
      return { settings, requests: [] as any[] };
    }
  };

export const getHeartBridgeRequestFn = async ({ data, context }: { data: any; context: any }) => {
    const settings = await getHeartBridgeSettings();
    if (!settings.enabled) throw new Error("Advice Corner is currently disabled by LedgerlinePress.");

    const rows = await q(
      `select r.*, p.display_name, p.handle, p.avatar_url
       from heartbridge_requests r
       left join profiles p on p.user_id = r.user_id
       where r.id = $1 limit 1`,
      [text(data.id)],
    );
    if (!rows[0]) throw new Error("Request not found");
    const r = rows[0];
    if (text(r.status) !== "published" && !STAFF.has(text((await getProfile(requireUser(context) || "x")).role))) {
      // only staff or owner can see non-published
      const uid = text((context as any).userId);
      if (uid !== text(r.user_id)) throw new Error("Request not found");
    }

    let unlocked = !flag(r.is_paywalled);
    const uid = text((context as any).userId);
    if (!unlocked && uid) {
      const u = await q(
        `select 1 from heartbridge_unlocks where request_id = $1 and user_id = $2 and status = 'paid' limit 1`,
        [text(data.id), uid],
      );
      if (u[0]) unlocked = true;
      // Owner always unlocked
      if (uid === text(r.user_id)) unlocked = true;
    }

    // Increment views (best effort)
    void q(`update heartbridge_requests set views = views + 1 where id = $1`, [text(data.id)]).catch(() => {});

    const comments = await q(
      `select c.*, p.display_name, p.handle, p.avatar_url
       from heartbridge_comments c
       left join profiles p on p.user_id = c.user_id
       where c.request_id = $1 and c.status = 'published'
       order by c.created_at asc
       limit 200`,
      [text(data.id)],
    );

    const reactions = await q(
      `select reaction, count(*)::int as cnt from heartbridge_reactions where request_id = $1 group by reaction`,
      [text(data.id)],
    );

    return {
      settings,
      request: mapRequest(r, unlocked),
      comments: comments.map((c) => ({
        id: text(c.id),
        parentId: text(c.parent_id),
        body: text(c.body),
        likes: num(c.likes),
        createdAt: text(c.created_at),
        authorName: text(c.display_name) || text(c.handle) || "Member",
        authorHandle: text(c.handle),
        authorAvatar: text(c.avatar_url),
      })),
      reactions: Object.fromEntries(reactions.map((x) => [text(x.reaction), num(x.cnt)])),
    };
  };

export const createHeartBridgeRequestFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    try {
      const { assertNotSiteBlocked } = await import("./site-moderation.server");
      await assertNotSiteBlocked(userId);
    } catch (e) {
      if (e instanceof Error && e.message.includes("blocked")) throw e;
    }
    const settings = await getHeartBridgeSettings();
    if (!settings.enabled) throw new Error("Advice Corner is currently disabled by LedgerlinePress.");

    const p = await getProfile(userId);
    if (flag(p.banned) || flag(p.social_banned) || flag(p.heartbridge_banned)) {
      throw new Error("You cannot post in Advice Corner at this time.");
    }

    const title = text(data.title).trim().slice(0, 200);
    const body = text(data.body).trim().slice(0, 20000);
    if (!title || body.length < 40) throw new Error("Please provide a clear title and a fuller story (at least a few sentences).");

    const kind = ["advice", "reconciliation", "success"].includes(text(data.kind))
      ? text(data.kind)
      : "advice";
    const category = CATEGORIES.includes(text(data.category) as HbCategory)
      ? text(data.category)
      : "family";

    const isPremiumPost = !!data.isPremiumPost;

    // Post body images: off unless LedgerlinePress enables heartbridge_allow_post_images
    let imageUrl = text(data.imageUrl).slice(0, 800);
    let imageConsent = !!data.imageConsent;
    try {
      const imgRows = await q(`select coalesce(heartbridge_allow_post_images, false) as a from site_settings limit 1`);
      if (!flag(imgRows[0]?.a)) {
        imageUrl = "";
        imageConsent = false;
      }
    } catch { imageUrl = ""; imageConsent = false; }

    if (isPremiumPost && settings.premiumPostCents > 0) {
      // Record pending payment — actual collection happens via platform payment flow
      // For now we allow creation but mark as premium; admin/payment can unlock publish
    }

    const isPaywalled = !!data.isPaywalled;
    let unlockPrice = num(data.unlockPriceCents);
    if (isPaywalled && unlockPrice <= 0) unlockPrice = settings.unlockCents;

    const teaser =
      text(data.teaser).trim().slice(0, 500) ||
      (isPaywalled ? body.slice(0, 220) + "…" : "");

    const status = settings.moderationMode === "open" ? "published" : "pending";
    const rid = id();

    await q(
      `insert into heartbridge_requests (
         id, user_id, kind, title, body, teaser, is_paywalled, unlock_price_cents,
         category, seeking, is_anonymous, is_premium_post, status, image_url, image_consent,
         success_outcome, published_at
       ) values (
         $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17
       )`,
      [
        rid,
        userId,
        kind,
        title,
        body,
        teaser,
        isPaywalled,
        unlockPrice,
        category,
        text(data.seeking).slice(0, 120),
        !!data.isAnonymous,
        isPremiumPost,
        status,
        imageUrl,
        imageConsent,
        text(data.successOutcome).slice(0, 2000),
        status === "published" ? new Date().toISOString() : null,
      ],
    );

    if (isPremiumPost && settings.premiumPostCents > 0) {
      await q(
        `insert into heartbridge_payments (id, user_id, request_id, purpose, amount_cents, status)
         values ($1,$2,$3,'premium_post',$4,'pending')`,
        [id(), userId, rid, settings.premiumPostCents],
      );
    }

    return {
      id: rid,
      status,
      message:
        status === "published"
          ? "Your story is live."
          : "Submitted for review. LedgerlinePress will publish it shortly.",
      premiumPostCents: isPremiumPost ? settings.premiumPostCents : 0,
    };
  };

export const toggleHeartBridgeLikeFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    const rid = text(data.requestId);
    const existing = await q(
      `select 1 from heartbridge_likes where request_id = $1 and user_id = $2`,
      [rid, userId],
    );
    if (existing[0]) {
      await q(`delete from heartbridge_likes where request_id = $1 and user_id = $2`, [rid, userId]);
      await q(`update heartbridge_requests set likes = greatest(likes - 1, 0) where id = $1`, [rid]);
      return { liked: false };
    }
    await q(`insert into heartbridge_likes (request_id, user_id) values ($1,$2) on conflict do nothing`, [
      rid,
      userId,
    ]);
    await q(`update heartbridge_requests set likes = likes + 1 where id = $1`, [rid]);
    return { liked: true };
  };

export const reactHeartBridgeFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    const reaction = text(data.reaction).slice(0, 20) || "like";
    const rid = text(data.requestId);
    const existing = await q(
      `select 1 from heartbridge_reactions where request_id = $1 and user_id = $2 and reaction = $3`,
      [rid, userId, reaction],
    );
    if (existing[0]) {
      await q(
        `delete from heartbridge_reactions where request_id = $1 and user_id = $2 and reaction = $3`,
        [rid, userId, reaction],
      );
      return { active: false };
    }
    await q(
      `insert into heartbridge_reactions (id, request_id, user_id, reaction) values ($1,$2,$3,$4)
       on conflict (request_id, user_id, reaction) do nothing`,
      [id(), rid, userId, reaction],
    );
    return { active: true };
  };

export const addHeartBridgeCommentFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    const settings = await getHeartBridgeSettings();
    const body = text(data.body).trim().slice(0, 4000);
    if (body.length < 2) throw new Error("Comment is too short.");

    const p = await getProfile(userId);
    if (flag(p.banned) || flag(p.heartbridge_banned)) throw new Error("You cannot comment at this time.");

    const cid = id();
    await q(
      `insert into heartbridge_comments (id, request_id, user_id, parent_id, body, status)
       values ($1,$2,$3,$4,$5,'published')`,
      [cid, text(data.requestId), userId, text(data.parentId), body],
    );
    await q(
      `update heartbridge_requests set comments_count = comments_count + 1 where id = $1`,
      [text(data.requestId)],
    );
    try {
      const { monitorComment, assertNotSiteBlocked } = await import("./site-moderation.server");
      await assertNotSiteBlocked(userId);
      await monitorComment({
        source: "heartbridge",
        commentId: cid,
        postId: text(data.requestId),
        body,
        authorId: userId,
      });
    } catch (e) {
      if (e instanceof Error && e.message.includes("blocked by LedgerlinePress")) throw e;
    }
    return {
      id: cid,
      body,
      authorName: text(p.display_name) || text(p.handle) || "Member",
      authorHandle: text(p.handle),
      authorAvatar: text(p.avatar_url),
      parentId: text(data.parentId),
      createdAt: new Date().toISOString(),
      likes: 0,
    };
  };

export const shareHeartBridgeFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = text((context as any).userId) || "";
    await q(`insert into heartbridge_shares (id, request_id, user_id) values ($1,$2,$3)`, [
      id(),
      text(data.requestId),
      userId,
    ]);
    await q(`update heartbridge_requests set shares = shares + 1 where id = $1`, [text(data.requestId)]);
    return { ok: true };
  };

export const reportHeartBridgeFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    await q(
      `insert into heartbridge_reports (id, request_id, comment_id, reporter_id, reason)
       values ($1,$2,$3,$4,$5)`,
      [id(), text(data.requestId), text(data.commentId), userId, text(data.reason).slice(0, 500)],
    );
    return { ok: true, message: "Report received. LedgerlinePress will review it." };
  };

/** Record unlock after payment confirmation (call from payment webhook or STK success) */
export const recordHeartBridgeUnlockFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    const rid = text(data.requestId);
    const rows = await q(`select unlock_price_cents, is_paywalled from heartbridge_requests where id = $1`, [
      rid,
    ]);
    if (!rows[0] || !flag(rows[0].is_paywalled)) throw new Error("This story is not locked.");
    const amount = num(data.amountCents) || num(rows[0].unlock_price_cents);
    await q(
      `insert into heartbridge_unlocks (id, request_id, user_id, amount_cents, method, status)
       values ($1,$2,$3,$4,$5,'paid')
       on conflict (request_id, user_id) do update set status = 'paid'`,
      [id(), rid, userId, amount, text(data.method).slice(0, 40)],
    );
    await q(
      `insert into heartbridge_payments (id, user_id, request_id, purpose, amount_cents, method, status)
       values ($1,$2,$3,'unlock',$4,$5,'paid')`,
      [id(), userId, rid, amount, text(data.method).slice(0, 40)],
    );
    return { ok: true, unlocked: true };
  };

// ——— Admin ———

export const adminListHeartBridgeModerationFn = async ({ context }: { context: any }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    const pending = await q(
      `select r.*, p.display_name, p.handle
       from heartbridge_requests r
       left join profiles p on p.user_id = r.user_id
       where r.status = 'pending'
       order by r.created_at desc limit 50`,
    );
    const reports = await q(
      `select * from heartbridge_reports where status = 'open' order by created_at desc limit 40`,
    );
    return { pending, reports };
  };

export const adminReviewHeartBridgeFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    const status =
      data.action === "publish" ? "published" : data.action === "reject" ? "rejected" : "removed";
    await q(
      `update heartbridge_requests
       set status = $2, admin_note = $3,
           published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end,
           updated_at = now()
       where id = $1`,
      [text(data.id), status, text(data.note).slice(0, 500)],
    );
    return { ok: true, status };
  };

export const adminSetHeartBridgeSettingsFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    await q(
      `update site_settings set
         heartbridge_enabled = coalesce($1, heartbridge_enabled),
         heartbridge_moderation_mode = coalesce($2, heartbridge_moderation_mode),
         heartbridge_page_title = coalesce($3, heartbridge_page_title),
         heartbridge_page_subtitle = coalesce($4, heartbridge_page_subtitle),
         heartbridge_premium_post_cents = coalesce($5, heartbridge_premium_post_cents),
         heartbridge_unlock_cents = coalesce($6, heartbridge_unlock_cents),
         heartbridge_ads_enabled = coalesce($7, heartbridge_ads_enabled),
         heartbridge_guest_advice = coalesce($8, heartbridge_guest_advice),
         heartbridge_guidelines_md = coalesce($9, heartbridge_guidelines_md),
         heartbridge_about_md = coalesce($10, heartbridge_about_md)
       where true`,
      [
        data.enabled == null ? null : data.enabled,
        data.moderationMode ?? null,
        data.pageTitle ?? null,
        data.pageSubtitle ?? null,
        data.premiumPostCents ?? null,
        data.unlockCents ?? null,
        data.adsEnabled == null ? null : data.adsEnabled,
        data.guestAdvice == null ? null : data.guestAdvice,
        data.guidelinesMd ?? null,
        data.aboutMd ?? null,
      ],
    );
    return { ok: true };
  };

// ——— Comment like / react (poster and community) ———

export const reactHeartBridgeCommentFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    const cid = text(data.commentId);
    const reaction = text(data.reaction).slice(0, 20) || "like";
    const existing = await q(
      `select 1 from heartbridge_comment_reactions where comment_id = $1 and user_id = $2 and reaction = $3`,
      [cid, userId, reaction],
    );
    if (existing[0]) {
      await q(
        `delete from heartbridge_comment_reactions where comment_id = $1 and user_id = $2 and reaction = $3`,
        [cid, userId, reaction],
      );
      if (reaction === "like") {
        await q(`update heartbridge_comments set likes = greatest(likes - 1, 0) where id = $1`, [cid]);
      }
      return { active: false };
    }
    await q(
      `insert into heartbridge_comment_reactions (comment_id, user_id, reaction) values ($1,$2,$3)
       on conflict do nothing`,
      [cid, userId, reaction],
    );
    if (reaction === "like") {
      await q(`update heartbridge_comments set likes = likes + 1 where id = $1`, [cid]);
    }
    return { active: true };
  };

// ——— Dating profiles & contact unlock ———

function publicProfile(r: Record<string, any>) {
  return {
    userId: text(r.user_id),
    displayName: text(r.display_name) || text(r.handle) || "Member",
    handle: text(r.handle),
    avatarUrl: text(r.avatar_url),
    avatarStyle: text(r.avatar_style) === "full" ? "full" : "half",
    age: num(r.hb_display_age) || null,
    gender: text(r.hb_gender),
    seeking: text(r.hb_seeking),
    country: text(r.hb_country) || "Kenya",
    county: text(r.hb_county),
    town: text(r.hb_town),
    education: text(r.hb_education),
    occupation: text(r.hb_occupation),
    bio: text(r.hb_bio),
    lookingFor: text(r.hb_looking_for),
    intention: text(r.hb_intention),
    tags: text(r.hb_tags)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    verified: flag(r.ledgerline_verified),
    featured: flag(r.hb_featured),
    likes: num(r.like_count),
  };
}

export const listHeartBridgeProfilesFn = async ({ data }: { data: any }) => {
    const limit = Math.min(Math.max(num(data.limit) || 24, 1), 48);
    const offset = Math.max(num(data.offset) || 0, 0);
    const params: unknown[] = [];
    let where = `coalesce(p.hb_profile_public, false) = true and coalesce(p.hb_profile_approved, false) = true`;
    if (data.gender) {
      params.push(text(data.gender));
      where += ` and p.hb_gender = $${params.length}`;
    }
    if (data.intention) {
      params.push(text(data.intention));
      where += ` and p.hb_intention = $${params.length}`;
    }
    if (data.q) {
      params.push(`%${text(data.q).slice(0, 60)}%`);
      where += ` and (p.display_name ilike $${params.length} or p.hb_bio ilike $${params.length} or p.hb_town ilike $${params.length})`;
    }
    params.push(limit, offset);
    const rows = await q(
      `select p.user_id, p.display_name, p.handle, p.avatar_url, p.avatar_style,
              p.hb_display_age, p.hb_gender, p.hb_seeking, p.hb_country, p.hb_county, p.hb_town,
              p.hb_education, p.hb_occupation, p.hb_bio, p.hb_looking_for, p.hb_intention, p.hb_tags,
              coalesce(p.ledgerline_verified, false) as ledgerline_verified,
              coalesce(p.hb_featured, false) as hb_featured,
              (select count(*)::int from heartbridge_profile_likes l where l.to_user_id = p.user_id) as like_count
       from profiles p
       where ${where}
       order by coalesce(p.hb_featured, false) desc, p.display_name
       limit $${params.length - 1} offset $${params.length}`,
      params,
    );
    return { profiles: rows.map(publicProfile) };
  };

export const getHeartBridgeProfileFn = async ({ data, context }: { data: any; context: any }) => {
    const uid = text(data.userId);
    const rows = await q(
      `select p.*, coalesce(p.ledgerline_verified, false) as ledgerline_verified,
              (select count(*)::int from heartbridge_profile_likes l where l.to_user_id = p.user_id) as like_count
       from profiles p where p.user_id = $1 or p.handle = $1 limit 1`,
      [uid],
    );
    if (!rows[0] || !flag(rows[0].hb_profile_public) || !flag(rows[0].hb_profile_approved)) {
      throw new Error("Profile not found");
    }
    const me = text((context as any).userId);
    let contact: { phone?: string; email?: string } | null = null;
    if (me) {
      const unlocked = await q(
        `select 1 from heartbridge_contact_unlocks
         where buyer_id = $1 and profile_user_id = $2 and status = 'paid' limit 1`,
        [me, text(rows[0].user_id)],
      );
      if (unlocked[0] || me === text(rows[0].user_id) || me === text(rows[0].user_id)) {
        contact = {};
        if (flag(rows[0].hb_share_phone)) contact.phone = text(rows[0].hb_phone_private);
        if (flag(rows[0].hb_share_email)) contact.email = text(rows[0].hb_email_private);
      }
    }
    let unlockPrice = 10000;
    try {
      const s = await q(`select heartbridge_contact_unlock_cents from site_settings limit 1`);
      unlockPrice = num(s[0]?.heartbridge_contact_unlock_cents) || 10000;
    } catch { /* */ }
    return {
      profile: publicProfile({ ...rows[0], user_id: rows[0].user_id }),
      contact,
      unlockPriceCents: unlockPrice,
      contactUnlocked: !!contact,
    };
  };

export const saveMyHeartBridgeProfileFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    // 18+ check
    if (data.dob) {
      const born = new Date(data.dob);
      const ageMs = Date.now() - born.getTime();
      const years = ageMs / (365.25 * 24 * 3600 * 1000);
      if (years < 18) throw new Error("HeartBridge is for adults aged 18 and over only.");
    }
    if (data.age != null && num(data.age) < 18) {
      throw new Error("HeartBridge is for adults aged 18 and over only.");
    }
    await q(
      `update profiles set
         display_name = coalesce(nullif($2,''), display_name),
         avatar_url = coalesce(nullif($3,''), avatar_url),
         avatar_style = coalesce(nullif($4,''), avatar_style),
         hb_display_age = coalesce($5, hb_display_age),
         hb_gender = coalesce(nullif($6,''), hb_gender),
         hb_seeking = coalesce(nullif($7,''), hb_seeking),
         hb_country = coalesce(nullif($8,''), hb_country),
         hb_county = coalesce(nullif($9,''), hb_county),
         hb_town = coalesce(nullif($10,''), hb_town),
         hb_education = coalesce(nullif($11,''), hb_education),
         hb_occupation = coalesce(nullif($12,''), hb_occupation),
         hb_bio = coalesce(nullif($13,''), hb_bio),
         hb_looking_for = coalesce(nullif($14,''), hb_looking_for),
         hb_intention = coalesce(nullif($15,''), hb_intention),
         hb_tags = coalesce(nullif($16,''), hb_tags),
         hb_phone_private = coalesce(nullif($17,''), hb_phone_private),
         hb_email_private = coalesce(nullif($18,''), hb_email_private),
         hb_share_phone = coalesce($19, hb_share_phone),
         hb_share_email = coalesce($20, hb_share_email),
         hb_profile_public = coalesce($21, hb_profile_public),
         hb_dob = coalesce($22::date, hb_dob)
       where user_id = $1`,
      [
        userId,
        text(data.displayName).slice(0, 80),
        text(data.avatarUrl).slice(0, 800),
        data.avatarStyle === "full" ? "full" : data.avatarStyle === "half" ? "half" : "",
        data.age != null ? num(data.age) : null,
        text(data.gender).slice(0, 20),
        text(data.seeking).slice(0, 20),
        text(data.country).slice(0, 60),
        text(data.county).slice(0, 60),
        text(data.town).slice(0, 60),
        text(data.education).slice(0, 120),
        text(data.occupation).slice(0, 120),
        text(data.bio).slice(0, 2000),
        text(data.lookingFor).slice(0, 1000),
        text(data.intention).slice(0, 40),
        text(data.tags).slice(0, 300),
        text(data.phonePrivate).slice(0, 40),
        text(data.emailPrivate).slice(0, 120),
        data.sharePhone == null ? null : !!data.sharePhone,
        data.shareEmail == null ? null : !!data.shareEmail,
        data.profilePublic == null ? null : !!data.profilePublic,
        data.dob || null,
      ],
    );
    // New/updated profiles need approval when going public
    if (data.profilePublic) {
      await q(
        `update profiles set hb_profile_approved = false where user_id = $1 and coalesce(hb_profile_approved, false) = false`,
        [userId],
      );
    }
    return { ok: true, message: "Profile saved. Public profiles are reviewed by LedgerlinePress before they appear in Find a Partner." };
  };

export const likeHeartBridgeProfileFn = async ({ data, context }: { data: any; context: any }) => {
    const me = requireUser(context);
    const target = text(data.userId);
    if (me === target) throw new Error("You cannot like your own profile.");
    const existing = await q(
      `select 1 from heartbridge_profile_likes where from_user_id = $1 and to_user_id = $2`,
      [me, target],
    );
    if (existing[0]) {
      await q(`delete from heartbridge_profile_likes where from_user_id = $1 and to_user_id = $2`, [me, target]);
      return { liked: false };
    }
    await q(
      `insert into heartbridge_profile_likes (from_user_id, to_user_id) values ($1,$2) on conflict do nothing`,
      [me, target],
    );
    return { liked: true };
  };

/** Record contact unlock after payment confirmed — never release contact without this row. */
export const recordContactUnlockFn = async ({ data, context }: { data: any; context: any }) => {
    const buyer = requireUser(context);
    const profileUserId = text(data.profileUserId);
    if (buyer === profileUserId) throw new Error("This is your own profile.");
    const prof = await q(
      `select user_id, hb_share_phone, hb_share_email, hb_phone_private, hb_email_private,
              hb_profile_public, hb_profile_approved
       from profiles where user_id = $1 limit 1`,
      [profileUserId],
    );
    if (!prof[0] || !flag(prof[0].hb_profile_public) || !flag(prof[0].hb_profile_approved)) {
      throw new Error("Profile not available.");
    }
    if (!flag(prof[0].hb_share_phone) && !flag(prof[0].hb_share_email)) {
      throw new Error("This member has not enabled contact unlock.");
    }
    let price = 10000;
    try {
      const s = await q(`select heartbridge_contact_unlock_cents from site_settings limit 1`);
      price = num(s[0]?.heartbridge_contact_unlock_cents) || 10000;
    } catch { /* */ }
    const amount = num(data.amountCents) || price;
    const owner = text(prof[0].user_id);
    await q(
      `insert into heartbridge_contact_unlocks (id, buyer_id, profile_user_id, amount_cents, method, status)
       values ($1,$2,$3,$4,$5,'paid')
       on conflict (buyer_id, profile_user_id) do update set status = 'paid', amount_cents = excluded.amount_cents`,
      [id(), buyer, owner, amount, text(data.method).slice(0, 40)],
    );
    const contact: { phone?: string; email?: string } = {};
    if (flag(prof[0].hb_share_phone)) contact.phone = text(prof[0].hb_phone_private);
    if (flag(prof[0].hb_share_email)) contact.email = text(prof[0].hb_email_private);
    return { ok: true, contact };
  };

export const myHeartBridgeDashboardFn = async ({ context }: { context: any }) => {
    const userId = requireUser(context);
    const { assertDashboardActive } = await import("./verification.server");
    await assertDashboardActive(userId);

    const prof = await q(
      `select * from profiles where user_id = $1 limit 1`,
      [userId],
    );
    const stories = await q(
      `select id, title, kind, status, likes, comments_count, created_at, published_at
       from heartbridge_requests where user_id = $1 order by created_at desc limit 30`,
      [userId],
    );
    const interests = await q(
      `select p.user_id, p.display_name, p.handle, p.avatar_url, p.hb_display_age, p.hb_town, p.hb_occupation
       from heartbridge_profile_likes l
       join profiles p on p.user_id = l.to_user_id
       where l.from_user_id = $1
       order by l.created_at desc limit 40`,
      [userId],
    );
    const payments = await q(
      `select id, profile_user_id, amount_cents, method, status, created_at
       from heartbridge_contact_unlocks where buyer_id = $1 order by created_at desc limit 40`,
      [userId],
    );
    return {
      profile: prof[0] ? publicProfile({ ...prof[0], user_id: prof[0].user_id }) : null,
      raw: prof[0]
        ? {
            sharePhone: flag(prof[0].hb_share_phone),
            shareEmail: flag(prof[0].hb_share_email),
            profilePublic: flag(prof[0].hb_profile_public),
            profileApproved: flag(prof[0].hb_profile_approved),
            phonePrivate: text(prof[0].hb_phone_private),
            emailPrivate: text(prof[0].hb_email_private),
            bio: text(prof[0].hb_bio),
            lookingFor: text(prof[0].hb_looking_for),
          }
        : null,
      stories,
      interests: interests.map((r) => ({
        userId: text(r.user_id),
        displayName: text(r.display_name),
        handle: text(r.handle),
        avatarUrl: text(r.avatar_url),
        age: num(r.hb_display_age),
        town: text(r.hb_town),
        occupation: text(r.hb_occupation),
      })),
      payments: payments.map((p) => ({
        id: text(p.id),
        profileUserId: text(p.profile_user_id),
        amountCents: num(p.amount_cents),
        method: text(p.method),
        status: text(p.status),
        createdAt: text(p.created_at),
      })),
    };
  };

export const adminFeatureHeartBridgeStoryFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    await q(`update heartbridge_requests set is_featured = $2 where id = $1`, [
      text(data.id),
      !!data.featured,
    ]);
    return { ok: true };
  };

export const adminApproveHeartBridgeProfileFn = async ({ data, context }: { data: any; context: any }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    await q(
      `update profiles set hb_profile_approved = $2, hb_photo_approved = $2 where user_id = $1`,
      [text(data.userId), !!data.approved],
    );
    return { ok: true };
  };

/* ──────────────────────────────────────────────────────────────
 * Monetization: confirmed unlocks → entitlements → commission ledger
 * Never credit earnings from pending / failed payments.
 * ────────────────────────────────────────────────────────────── */

export async function confirmHeartBridgeUnlock(params: {
  buyerId: string;
  ownerId: string;
  accessType: "photo" | "phone" | "profile" | "post";
  targetId: string;
  amountCents: number;
  paymentRef: string;
  paymentMethod: string;
}): Promise<{ entitlementId: string; ledgerId: string }> {
  const settings = await getHeartBridgeSettings();
  const memberBps = settings.memberCommissionBps;
  const platformBps = settings.platformCommissionBps;
  const gross = Math.max(0, Math.floor(params.amountCents));
  const memberShare = Math.floor((gross * memberBps) / 10000);
  const platformShare = gross - memberShare;

  const entitlementId = id();
  const ledgerId = id();

  // Idempotency: if already confirmed for this buyer+target, return existing
  const existing = await q(
    `select id from heartbridge_access_entitlements
     where buyer_id = $1 and owner_id = $2 and access_type = $3 and target_id = $4 and status = 'confirmed'
     limit 1`,
    [params.buyerId, params.ownerId, params.accessType, params.targetId],
  );
  if (existing[0]) {
    return { entitlementId: text(existing[0].id), ledgerId: "" };
  }

  await q(
    `insert into heartbridge_access_entitlements
     (id, buyer_id, owner_id, access_type, target_id, amount_cents, payment_ref, payment_method, status, confirmed_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,'confirmed', now())`,
    [
      entitlementId,
      params.buyerId,
      params.ownerId,
      params.accessType,
      params.targetId,
      gross,
      params.paymentRef.slice(0, 120),
      params.paymentMethod.slice(0, 40),
    ],
  );

  await q(
    `insert into heartbridge_commission_ledger
     (id, entitlement_id, owner_id, buyer_id, gross_cents, member_commission_cents, platform_commission_cents,
      member_bps, platform_bps, status, available_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'available', now())`,
    [
      ledgerId,
      entitlementId,
      params.ownerId,
      params.buyerId,
      gross,
      memberShare,
      platformShare,
      memberBps,
      platformBps,
    ],
  );

  // Upsert member earnings summary
  await q(
    `insert into heartbridge_member_earnings (user_id, available_cents, updated_at)
     values ($1, $2, now())
     on conflict (user_id) do update set
       available_cents = heartbridge_member_earnings.available_cents + excluded.available_cents,
       updated_at = now()`,
    [params.ownerId, memberShare],
  );

  return { entitlementId, ledgerId };
}

export const requestHeartBridgeWithdrawalFn = async ({ data, context }: { data: any; context: any }) => {
  const userId = requireUser(context);
  const amount = Math.floor(num(data.amountCents));
  const settings = await getHeartBridgeSettings();
  if (amount < settings.minWithdrawCents) {
    throw new Error(`Minimum withdrawal is ${(settings.minWithdrawCents / 100).toFixed(0)} KES`);
  }
  const earn = await q(`select available_cents from heartbridge_member_earnings where user_id = $1`, [userId]);
  const available = num(earn[0]?.available_cents);
  if (amount > available) throw new Error("Insufficient available earnings");

  const fee = 0; // admin-configurable later
  const net = amount - fee;
  const wid = id();

  await q(
    `insert into heartbridge_withdrawals
     (id, user_id, amount_cents, fee_cents, net_cents, method, payout_details, status)
     values ($1,$2,$3,$4,$5,$6,$7,'requested')`,
    [
      wid,
      userId,
      amount,
      fee,
      net,
      text(data.method || "mpesa").slice(0, 40),
      text(data.payoutDetails || "").slice(0, 200),
    ],
  );

  // Move from available → pending (held)
  await q(
    `update heartbridge_member_earnings
     set available_cents = available_cents - $2,
         pending_cents = pending_cents + $2,
         updated_at = now()
     where user_id = $1`,
    [userId, amount],
  );

  return { ok: true, withdrawalId: wid, message: "Withdrawal requested. Admin will process payout." };
};

export const adminProcessHeartBridgeWithdrawalFn = async ({ data, context }: { data: any; context: any }) => {
  const staffId = requireUser(context);
  await requireStaff(staffId);
  const wid = text(data.id);
  const action = text(data.action); // approve | paid | reject
  const rows = await q(`select * from heartbridge_withdrawals where id = $1 limit 1`, [wid]);
  const w = rows[0];
  if (!w) throw new Error("Withdrawal not found");

  if (action === "approve") {
    await q(`update heartbridge_withdrawals set status = 'approved', admin_note = $2 where id = $1`, [
      wid,
      text(data.note || "").slice(0, 500),
    ]);
  } else if (action === "paid") {
    if (!text(data.payoutRef)) throw new Error("Payout reference required");
    await q(
      `update heartbridge_withdrawals set status = 'paid', payout_ref = $2, paid_at = now(), processed_at = now() where id = $1`,
      [wid, text(data.payoutRef).slice(0, 120)],
    );
    await q(
      `update heartbridge_member_earnings
       set pending_cents = greatest(0, pending_cents - $2),
           paid_cents = paid_cents + $2,
           updated_at = now()
       where user_id = $1`,
      [text(w.user_id), num(w.amount_cents)],
    );
  } else if (action === "reject") {
    await q(`update heartbridge_withdrawals set status = 'rejected', admin_note = $2, processed_at = now() where id = $1`, [
      wid,
      text(data.note || "").slice(0, 500),
    ]);
    // Return funds to available
    await q(
      `update heartbridge_member_earnings
       set pending_cents = greatest(0, pending_cents - $2),
           available_cents = available_cents + $2,
           updated_at = now()
       where user_id = $1`,
      [text(w.user_id), num(w.amount_cents)],
    );
  } else {
    throw new Error("Unknown action");
  }
  return { ok: true };
};

export const hasHeartBridgeAccessFn = async ({ data, context }: { data: any; context: any }) => {
  const buyerId = text((context as any)?.userId || "");
  if (!buyerId) return { hasAccess: false };
  const rows = await q(
    `select id from heartbridge_access_entitlements
     where buyer_id = $1 and owner_id = $2 and access_type = $3 and target_id = $4 and status = 'confirmed'
     limit 1`,
    [buyerId, text(data.ownerId), text(data.accessType), text(data.targetId || "")],
  );
  return { hasAccess: !!rows[0] };
};

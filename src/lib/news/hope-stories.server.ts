import { requireRole } from "@/lib/auth/staff-guard.server";
/**
 * Hope Stories — real assistance / survival stories, help requests, monetization.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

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
  const userId = text((context as { userId?: string } | null | undefined)?.userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "support", "moderator"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export type HopeSettings = {
  enabled: boolean;
  premiumRequired: boolean;
  dashboardPremium: boolean;
  postingRequiresVerified: boolean;
  earningsEnabled: boolean;
  helpRequestsEnabled: boolean;
  moderationMode: "open" | "review";
  pageTitle: string;
  pageSubtitle: string;
  categories: string[];
  featuredStoryId: string;
  termsMd: string;
  privacyMd: string;
  guidelinesMd: string;
  safetyMd: string;
  faqMd: string;
  cookiesMd: string;
  contactMd: string;
  aboutMd: string;
  monetizationMd: string;
};

export type HopePolicySlug =
  | "terms"
  | "privacy"
  | "guidelines"
  | "safety"
  | "faq"
  | "cookies"
  | "contact"
  | "about"
  | "monetization";


export async function getHopeSettings(): Promise<HopeSettings> {
  try {
    const rows = await q(
      `select hope_enabled, hope_premium_required, hope_dashboard_premium,
              hope_posting_requires_verified, hope_earnings_enabled, hope_help_requests_enabled,
              hope_moderation_mode, hope_page_title, hope_page_subtitle,
            coalesce(hope_categories, '') as hope_categories,
            coalesce(hope_featured_story_id, '') as hope_featured_story_id, hope_terms_md,
              hope_privacy_md, hope_guidelines_md, hope_safety_md, hope_faq_md,
              hope_cookies_md, hope_contact_md, hope_about_md, hope_monetization_md
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    return {
      enabled: r.hope_enabled == null ? true : flag(r.hope_enabled),
      premiumRequired: flag(r.hope_premium_required),
      dashboardPremium: flag(r.hope_dashboard_premium),
      postingRequiresVerified: r.hope_posting_requires_verified == null ? true : flag(r.hope_posting_requires_verified),
      earningsEnabled: r.hope_earnings_enabled == null ? true : flag(r.hope_earnings_enabled),
      helpRequestsEnabled: r.hope_help_requests_enabled == null ? true : flag(r.hope_help_requests_enabled),
      moderationMode: text(r.hope_moderation_mode) === "open" ? "open" : "review",
      pageTitle: text(r.hope_page_title) || "Hope Stories",
      pageSubtitle: text(r.hope_page_subtitle) || "Real stories of help, survival, and solidarity.",
      categories: text(r.hope_categories).split(",").map((c) => c.trim()).filter(Boolean),
      featuredStoryId: text(r.hope_featured_story_id),
      termsMd: text(r.hope_terms_md),
      privacyMd: text(r.hope_privacy_md),
      guidelinesMd: text(r.hope_guidelines_md),
      safetyMd: text(r.hope_safety_md),
      faqMd: text(r.hope_faq_md),
      cookiesMd: text(r.hope_cookies_md),
      contactMd: text(r.hope_contact_md),
      aboutMd: text(r.hope_about_md),
      monetizationMd: text(r.hope_monetization_md),
    };
  } catch {
    return {
      enabled: true,
      premiumRequired: false,
      dashboardPremium: false,
      postingRequiresVerified: true,
      earningsEnabled: true,
      helpRequestsEnabled: true,
      moderationMode: "review",
      pageTitle: "Hope Stories",
      pageSubtitle: "Good news from our contributors.",
      categories: ["All","Community","Health","Youth","Education","Kindness","Resilience","Women","Environment","Opportunity","Innovation","Giving"],
      featuredStoryId: "",
      termsMd: "",
      privacyMd: "",
      guidelinesMd: "",
      safetyMd: "",
      faqMd: "",
      cookiesMd: "",
      contactMd: "",
      aboutMd: "",
      monetizationMd: "",
    };
  }
}

async function getProfileFlags(userId: string) {
  const rows = await q(
    `select coalesce(hope_verified, false) as hope_verified,
            coalesce(hope_banned, false) as hope_banned,
            coalesce(hope_ban_reason, '') as hope_ban_reason,
            coalesce(hope_earnings_allowed, false) as hope_earnings_allowed,
            coalesce(banned, false) as banned,
            coalesce(social_banned, false) as social_banned,
            display_name, handle, avatar_url
     from profiles where user_id = $1 limit 1`,
    [userId],
  );
  return rows[0] || {};
}

async function assertCanPost(userId: string) {
  const settings = await getHopeSettings();
  if (!settings.enabled) throw new Error("Hope Stories is disabled.");
  const p = await getProfileFlags(userId);
  if (flag(p.banned) || flag(p.social_banned) || flag(p.hope_banned)) {
    throw new Error(
      text(p.hope_ban_reason) || "Your account cannot post on Hope Stories.",
    );
  }
  if (settings.postingRequiresVerified && !flag(p.hope_verified)) {
    throw new Error("Verify your account before posting Hope Stories.");
  }
  if (settings.premiumRequired) {
    // Soft check — if premium tables exist
    try {
      const sub = await q(
        `select 1 from subscriptions where user_id = $1 and status in ('active','trialing') limit 1`,
        [userId],
      );
      if (!sub[0]) {
        const prem = await q(
          `select 1 from profiles where (user_id = $1 or id = $1) and coalesce(is_premium, false) = true limit 1`,
          [userId],
        ).catch(() => []);
        if (!prem[0]) throw new Error("Hope Stories requires a premium subscription.");
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("premium")) throw e;
    }
  }
  return settings;
}

function mapStory(r: Record<string, any>, images: { url: string; caption: string }[] = []) {
  return {
    id: text(r.id),
    userId: text(r.user_id),
    title: text(r.title),
    body: text(r.body),
    category: text(r.category),
    status: text(r.status),
    seekingHelp: flag(r.seeking_help),
    helpGoalCents: num(r.help_goal_cents),
    helpReceivedCents: num(r.help_received_cents),
    helpCurrency: text(r.help_currency) || "KES",
    paymentMethod: text(r.payment_method),
    paymentDetails: text(r.payment_details),
    locationName: text(r.location_name),
    likes: num(r.likes),
    comments: num(r.comments),
    shares: num(r.shares),
    views: num(r.views),
    featured: flag(r.featured),
    createdAt: text(r.created_at),
    publishedAt: text(r.published_at),
    authorName: text(r.display_name) || text(r.handle) || "Member",
    authorHandle: text(r.handle),
    authorAvatar: text(r.avatar_url),
    authorVerified: flag(r.hope_verified),
    images,
  };
}

// ── Public settings / terms ──────────────────────────────────────

export async function hopeSettingsFn(_opts?: { data?: any; context?: any }) {
  return getHopeSettings();
}


export async function hopeTermsFn(_opts?: { data?: any; context?: any }) {

  const s = await getHopeSettings();
  return { title: s.pageTitle + " Terms", markdown: s.termsMd, slug: "terms" as const };

}


const POLICY_META: Record<HopePolicySlug, { title: string; field: keyof HopeSettings }> = {
  terms: { title: "Terms of use", field: "termsMd" },
  privacy: { title: "Privacy", field: "privacyMd" },
  guidelines: { title: "Community guidelines", field: "guidelinesMd" },
  safety: { title: "Safety", field: "safetyMd" },
  faq: { title: "FAQ", field: "faqMd" },
  cookies: { title: "Cookies", field: "cookiesMd" },
  contact: { title: "Contact", field: "contactMd" },
  about: { title: "About", field: "aboutMd" },
  monetization: { title: "Monetization & fees", field: "monetizationMd" },
};

export async function hopePolicyFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const slug = String(data?.slug ?? "");
    const meta = POLICY_META[slug as HopePolicySlug];
    if (!meta) throw new Error("Unknown policy page");
    const s = await getHopeSettings();
    return {
      slug,
      title: `${s.pageTitle} — ${meta.title}`,
      markdown: text(s[meta.field]) || "This page has not been configured yet.",
      pages: (Object.keys(POLICY_META) as HopePolicySlug[]).map((k) => ({
        slug: k,
        title: POLICY_META[k].title,
      })),
    };
  
}



// ── Feed + search ────────────────────────────────────────────────

export async function listHopeStoriesFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const settings = await getHopeSettings();
    if (!settings.enabled) return { stories: [], settings, total: 0 };

    const limit = Math.min(40, Math.max(1, num(data.limit) || 20));
    const offset = Math.max(0, num(data.offset) || 0);
    const search = text(data.q).trim();
    const category = text(data.category);
    const seeking = data.seekingHelp === true;

    let sql = `
      select s.*, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url,
             coalesce(p.hope_verified, false) as hope_verified
      from hope_stories s
      left join profiles p on p.user_id = s.user_id
      where s.status = 'published'`;
    const params: unknown[] = [];
    let i = 1;
    if (search) {
      sql += ` and (s.title ilike $${i} or s.body ilike $${i} or s.location_name ilike $${i})`;
      params.push(`%${search.slice(0, 120)}%`);
      i++;
    }
    if (category) {
      sql += ` and s.category = $${i}`;
      params.push(category.slice(0, 40));
      i++;
    }
    if (seeking) {
      sql += ` and s.seeking_help = true`;
    }
    sql += ` order by s.featured desc, s.published_at desc nulls last limit $${i} offset $${i + 1}`;
    params.push(limit, offset);

    const rows = await q(sql, params).catch(() => []);
    const stories = [];
    for (const r of rows) {
      const imgs = await q(
        `select url, caption from hope_story_images where story_id = $1 order by sort_order`,
        [text(r.id)],
      ).catch(() => []);
      stories.push(
        mapStory(
          r,
          imgs.map((im) => ({ url: text(im.url), caption: text(im.caption) })),
        ),
      );
    }
    // Round-robin: interleave contributors so one author does not dominate the feed
    const byAuthor = new Map<string, any[]>();
    for (const s of stories) {
      const key = String(s.userId || s.authorHandle || s.id);
      if (!byAuthor.has(key)) byAuthor.set(key, []);
      byAuthor.get(key)!.push(s);
    }
    const queues = [...byAuthor.values()];
    const mixed: any[] = [];
    let guard = 0;
    while (queues.some((q) => q.length) && guard < 500) {
      for (const q of queues) {
        if (q.length) mixed.push(q.shift());
      }
      guard++;
    }
    // Featured first, then round-robin rest
    const featured = mixed.filter((s) => s.featured);
    const rest = mixed.filter((s) => !s.featured);
    const ordered = [...featured, ...rest];
    return { stories: ordered, settings, total: ordered.length };
  
}


export async function getHopeStoryFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const id_ = text(data.id);
    const rows = await q(
      `select s.*, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url,
              coalesce(p.hope_verified, false) as hope_verified
       from hope_stories s
       left join profiles p on p.user_id = s.user_id
       where s.id = $1 limit 1`,
      [id_],
    );
    if (!rows[0]) throw new Error("Story not found");
    if (text(rows[0].status) !== "published") {
      // only owner/staff would need draft — public only published
    }
    // Views are recorded via recordHopeViewFn (session-deduped client call) — not on every fetch.
    const imgs = await q(
      `select url, caption from hope_story_images where story_id = $1 order by sort_order`,
      [id_],
    ).catch(() => []);
    const comments = await q(
      `select c.*, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url
       from hope_comments c
       left join profiles p on p.user_id = c.user_id
       where c.story_id = $1 and c.status = 'visible'
       order by c.created_at asc
       limit 200`,
      [id_],
    ).catch(() => []);
    return {
      story: mapStory(
        rows[0],
        imgs.map((im) => ({ url: text(im.url), caption: text(im.caption) })),
      ),
      comments: comments.map((c) => ({
        id: text(c.id),
        parentId: text(c.parent_id),
        body: text(c.body),
        userId: text(c.user_id),
        name: text(c.display_name) || text(c.handle) || "Member",
        handle: text(c.handle),
        avatarUrl: text(c.avatar_url),
        createdAt: text(c.created_at),
      })),
    };
  
}


// ── Create / manage story ────────────────────────────────────────

export async function createHopeStoryFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = requireUser(context);
    const settings = await assertCanPost(userId);
    const title = text(data.title).trim().slice(0, 200);
    const body = text(data.body).trim().slice(0, 15000);
    if (title.length < 5) throw new Error("Title is too short.");
    if (body.length < 40) throw new Error("Please write a fuller story (at least 40 characters).");

    const storyId = id();
    const status = settings.moderationMode === "open" ? "published" : "pending";
    const seeking = !!data.seekingHelp && settings.helpRequestsEnabled;

    await q(
      `insert into hope_stories (
         id, user_id, title, body, category, status, seeking_help, help_goal_cents,
         payment_method, payment_details, location_name, published_at
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, case when $6 = 'published' then now() else null end)`,
      [
        storyId,
        userId,
        title,
        body,
        text(data.category || "assistance").slice(0, 40),
        status,
        seeking,
        Math.max(0, num(data.helpGoalCents)),
        text(data.paymentMethod).slice(0, 40),
        text(data.paymentDetails).slice(0, 500),
        text(data.locationName).slice(0, 120),
      ],
    );

    const images = Array.isArray(data.images) ? data.images.slice(0, 8) : [];
    let order = 0;
    for (const im of images) {
      const url = text(im.url).slice(0, 2000);
      if (!url) continue;
      await q(
        `insert into hope_story_images (id, story_id, url, sort_order, caption)
         values ($1,$2,$3,$4,$5)`,
        [id(), storyId, url, order++, text(im.caption).slice(0, 200)],
      );
    }

    return {
      id: storyId,
      status,
      message:
        status === "published"
          ? "Story published."
          : "Story submitted for review. You will be notified when it is approved.",
    };
  
}


// ── Engagement ───────────────────────────────────────────────────

export async function toggleHopeLikeFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = text((context as { userId?: string } | null | undefined)?.userId);
    if (!userId) throw new Error("Please sign in to like this story.");
    const storyId = text(data.storyId);
    const existing = await q(
      `select 1 from hope_likes where story_id = $1 and user_id = $2`,
      [storyId, userId],
    );
    if (existing[0]) {
      await q(`delete from hope_likes where story_id = $1 and user_id = $2`, [storyId, userId]);
      await q(`update hope_stories set likes = greatest(0, likes - 1) where id = $1`, [storyId]);
      return { liked: false };
    }
    await q(`insert into hope_likes (story_id, user_id) values ($1,$2) on conflict do nothing`, [
      storyId,
      userId,
    ]);
    await q(`update hope_stories set likes = likes + 1 where id = $1`, [storyId]);
    await maybeAwardHopeEngagement(storyId, "like");
    return { liked: true };
  
}


export async function addHopeCommentFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = text((context as { userId?: string } | null | undefined)?.userId);
    if (!userId) {
      throw new Error("Please sign in to comment on Hope Stories.");
    }
    const storyId = text(data.storyId);
    const body = text(data.body).trim().slice(0, 2000);
    if (body.length < 1) throw new Error("Comment is empty.");

    // Rate limit: max 12 comments / 15 minutes
    try {
      const { checkHopeRateLimit, scoreHopeComment } = await import(
        "./hope-moderation-retention.server"
      );
      const allowed = await checkHopeRateLimit(userId, "comment", 12, 15);
      if (!allowed) throw new Error("You're commenting too quickly. Please wait a few minutes.");
      const pre = scoreHopeComment(body);
      if (pre.spamScore >= 0.85 && pre.reasons.includes("scam_pattern")) {
        throw new Error("This comment was blocked by safety filters. Please revise and try again.");
      }
    } catch (e) {
      if (e instanceof Error && /commenting too quickly|blocked by safety/i.test(e.message)) throw e;
    }

    const parentId = text(data.parentId);
    if (parentId) {
      const parent = await q(
        `select id from hope_comments where id = $1 and story_id = $2`,
        [parentId, storyId],
      );
      if (!parent[0]) throw new Error("Parent comment not found.");
    }
    const cid = id();
    await q(
      `insert into hope_comments (id, story_id, user_id, parent_id, body)
       values ($1,$2,$3,$4,$5)`,
      [cid, storyId, userId, parentId || "", body],
    );
    await q(`update hope_stories set comments = comments + 1 where id = $1`, [storyId]);

    // Advanced moderation pipeline (may auto-hide)
    let moderation: { autoHide?: boolean; reasons?: string[] } = {};
    try {
      const { moderateHopeCommentAfterInsert } = await import("./hope-moderation-retention.server");
      const risk = await moderateHopeCommentAfterInsert({
        commentId: cid,
        storyId,
        body,
        authorId: userId,
      });
      moderation = { autoHide: risk.autoHide, reasons: risk.reasons };
    } catch {
      /* non-blocking */
    }

    if (!moderation.autoHide) {
      await maybeAwardHopeEngagement(storyId, "comment");
    }

    return {
      id: cid,
      status: moderation.autoHide ? "pending_review" : "visible",
      message: moderation.autoHide
        ? "Comment submitted for review."
        : "Comment posted.",
    };
  
}


export async function shareHopeStoryFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    // Share counts are public — signed-in users get credit; guests still increment the counter.
    const userId = text((context as { userId?: string } | null | undefined)?.userId) || "anon";
    const storyId = text(data.storyId);
    if (!storyId) throw new Error("Missing story");
    await q(`insert into hope_shares (id, story_id, user_id) values ($1,$2,$3)`, [
      id(),
      storyId,
      userId,
    ]);
    await q(`update hope_stories set shares = shares + 1 where id = $1`, [storyId]);
    if (userId !== "anon") await maybeAwardHopeEngagement(storyId, "share");
    return { ok: true };
  
}

/** Session-deduped genuine view — client should call once per browser session per story. */
export async function recordHopeViewFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const storyId = text(data?.storyId || data?.id);
  if (!storyId) return { ok: false };
  await q(`update hope_stories set views = views + 1 where id = $1 and status = 'published'`, [
    storyId,
  ]).catch(() => null);
  return { ok: true };
}


async function maybeAwardHopeEngagement(storyId: string, kind: "like" | "comment" | "share") {
  try {
    const settings = await getHopeSettings();
    if (!settings.earningsEnabled) return;
    const story = await q(`select user_id from hope_stories where id = $1`, [storyId]);
    if (!story[0]) return;
    const authorId = text(story[0].user_id);
    const prof = await getProfileFlags(authorId);
    if (!flag(prof.hope_earnings_allowed)) return;
    // Small engagement rates (cents)
    const rates = { like: 2, comment: 5, share: 8 };
    const amount = rates[kind];
    const { creditCreatorNet } = await import("./platform-fee-tax.server");
    await creditCreatorNet({
      userId: authorId,
      grossCents: amount,
      kind: `hope_${kind}`,
      refKey: `hope:${kind}:${storyId}:${Date.now()}`,
      note: `Hope Stories ${kind}`,
      sourceType: "other",
      sourceId: storyId,
      mode: "earnings",
    });
  } catch {
    /* */
  }
}

export async function reportHopeFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = requireUser(context);
    await q(
      `insert into hope_reports (id, story_id, comment_id, reporter_id, reason)
       values ($1,$2,$3,$4,$5)`,
      [
        id(),
        text(data.storyId),
        text(data.commentId),
        userId,
        text(data.reason).slice(0, 500),
      ],
    );
    return { ok: true };
  
}


export async function pledgeHopeHelpFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = requireUser(context);
    const settings = await getHopeSettings();
    if (!settings.helpRequestsEnabled) throw new Error("Help requests are disabled.");
    const storyId = text(data.storyId);
    const amount = Math.max(1, Math.floor(num(data.amountCents)));
    const story = await q(
      `select id, seeking_help, status from hope_stories where id = $1`,
      [storyId],
    );
    if (!story[0] || text(story[0].status) !== "published") throw new Error("Story not found.");
    if (!story[0].seeking_help) throw new Error("This story is not seeking help.");
    const cid = id();
    await q(
      `insert into hope_help_contributions (id, story_id, from_user_id, amount_cents, method, status, note)
       values ($1,$2,$3,$4,$5,'pledged',$6)`,
      [
        cid,
        storyId,
        userId,
        amount,
        text(data.method).slice(0, 40),
        text(data.note).slice(0, 300),
      ],
    );
    return {
      id: cid,
      message: "Pledge recorded. Complete payment using the story’s payment details.",
    };
  
}


// ── Verification + dashboard ─────────────────────────────────────

export async function submitHopeVerificationFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = requireUser(context);
    const fullName = text(data.fullName).trim().slice(0, 120);
    if (fullName.length < 3) throw new Error("Enter your full name.");
    await q(
      `insert into hope_verification_requests (id, user_id, full_name, id_document_url, proof_note, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [
        id(),
        userId,
        fullName,
        text(data.idDocumentUrl).slice(0, 2000),
        text(data.proofNote).slice(0, 1000),
      ],
    );
    return { ok: true, message: "Verification submitted. Moderators will review it." };
  
}


export async function myHopeDashboardFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;

    const userId = requireUser(context);
    // Independent reads run together.
    const [settings, p, stories, ver, stats] = await Promise.all([
      getHopeSettings(),
      getProfileFlags(userId),
      q(`select * from hope_stories where user_id = $1 order by created_at desc limit 50`, [userId]).catch(() => []),
      q(
        `select status, created_at, admin_note from hope_verification_requests
         where user_id = $1 order by created_at desc limit 1`,
        [userId],
      ).catch(() => []),
      q(
        `select coalesce(sum(likes),0)::int as likes, coalesce(sum(comments),0)::int as comments,
                coalesce(sum(shares),0)::int as shares, coalesce(sum(views),0)::int as views,
                coalesce(sum(help_received_cents),0)::int as help_received
         from hope_stories where user_id = $1`,
        [userId],
      ).catch(() => []),
    ]);
    return {
      settings,
      displayName: text(p.display_name) || text(p.handle) || "Contributor",
      handle: text(p.handle),
      avatarUrl: text(p.avatar_url),
      profile: {
        displayName: text(p.display_name) || text(p.handle) || "Contributor",
        handle: text(p.handle),
        avatarUrl: text(p.avatar_url),
      },
      verified: flag(p.hope_verified),
      banned: flag(p.hope_banned),
      earningsAllowed: flag(p.hope_earnings_allowed),
      verificationStatus: text(ver[0]?.status) || "none",
      verificationNote: text(ver[0]?.admin_note),
      stats: {
        likes: num(stats[0]?.likes),
        comments: num(stats[0]?.comments),
        shares: num(stats[0]?.shares),
        views: num(stats[0]?.views),
        helpReceivedCents: num(stats[0]?.help_received),
      },
      stories: stories.map((r) => mapStory(r)),
    };
  
}


// ── Admin ────────────────────────────────────────────────────────

export async function adminSetHopeSettingsFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;
  await requireRole(context, [...STAFF]);

    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         hope_enabled = coalesce($1, hope_enabled),
         hope_premium_required = coalesce($2, hope_premium_required),
         hope_dashboard_premium = coalesce($3, hope_dashboard_premium),
         hope_posting_requires_verified = coalesce($4, hope_posting_requires_verified),
         hope_earnings_enabled = coalesce($5, hope_earnings_enabled),
         hope_help_requests_enabled = coalesce($6, hope_help_requests_enabled),
         hope_moderation_mode = coalesce($7, hope_moderation_mode),
         hope_page_title = coalesce($8, hope_page_title),
         hope_page_subtitle = coalesce($9, hope_page_subtitle),
         hope_terms_md = coalesce($10, hope_terms_md),
         hope_privacy_md = coalesce($11, hope_privacy_md),
         hope_guidelines_md = coalesce($12, hope_guidelines_md),
         hope_safety_md = coalesce($13, hope_safety_md),
         hope_faq_md = coalesce($14, hope_faq_md),
         hope_cookies_md = coalesce($15, hope_cookies_md),
         hope_contact_md = coalesce($16, hope_contact_md),
         hope_about_md = coalesce($17, hope_about_md),
         hope_monetization_md = coalesce($18, hope_monetization_md),
         hope_categories = coalesce($19, hope_categories),
         hope_featured_story_id = coalesce($20, hope_featured_story_id)
       where id = 1`,
      [
        data.enabled ?? null,
        data.premiumRequired ?? null,
        data.dashboardPremium ?? null,
        data.postingRequiresVerified ?? null,
        data.earningsEnabled ?? null,
        data.helpRequestsEnabled ?? null,
        data.moderationMode ?? null,
        data.pageTitle != null ? text(data.pageTitle).slice(0, 80) : null,
        data.pageSubtitle != null ? text(data.pageSubtitle).slice(0, 200) : null,
        data.termsMd != null ? text(data.termsMd).slice(0, 50000) : null,
        data.privacyMd != null ? text(data.privacyMd).slice(0, 50000) : null,
        data.guidelinesMd != null ? text(data.guidelinesMd).slice(0, 50000) : null,
        data.safetyMd != null ? text(data.safetyMd).slice(0, 50000) : null,
        data.faqMd != null ? text(data.faqMd).slice(0, 50000) : null,
        data.cookiesMd != null ? text(data.cookiesMd).slice(0, 50000) : null,
        data.contactMd != null ? text(data.contactMd).slice(0, 50000) : null,
        data.aboutMd != null ? text(data.aboutMd).slice(0, 50000) : null,
        data.monetizationMd != null ? text(data.monetizationMd).slice(0, 50000) : null,
        Array.isArray(data.categories)
          ? data.categories.map((c: any) => String(c).trim()).filter(Boolean).join(",")
          : data.categories != null
            ? String(data.categories)
            : null,
        data.featuredStoryId != null ? String(data.featuredStoryId) : null,
      ],
    );
    return getHopeSettings();
  
}


export async function adminReviewHopeStoryFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;
  await requireRole(context, [...STAFF]);

    await requireStaff(requireUser(context));
    await q(
      `update hope_stories set
         status = $2,
         featured = coalesce($3, featured),
         published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end,
         updated_at = now()
       where id = $1`,
      [text(data.storyId), data.status, data.featured ?? null],
    );
    return { ok: true };
  
}


export async function adminReviewHopeVerificationFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;
  await requireRole(context, [...STAFF]);

    const staffId = requireUser(context);
    await requireStaff(staffId);
    const rows = await q(`select user_id from hope_verification_requests where id = $1`, [
      text(data.requestId),
    ]);
    if (!rows[0]) throw new Error("Request not found");
    const userId = text(rows[0].user_id);
    await q(
      `update hope_verification_requests set status = $2, admin_note = $3, reviewed_at = now(), reviewed_by = $4
       where id = $1`,
      [text(data.requestId), data.status, text(data.note).slice(0, 500), staffId],
    );
    if (data.status === "approved") {
      await q(
        `update profiles set hope_verified = true, hope_verified_at = now() where user_id = $1 or id = $1`,
        [userId],
      );
    }
    return { ok: true };
  
}


export async function adminHopeBanUserFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;
  await requireRole(context, [...STAFF]);

    await requireStaff(requireUser(context));
    await q(
      `update profiles set
         hope_banned = $2,
         hope_ban_reason = case when $2 then coalesce(nullif($3,''), hope_ban_reason) else '' end,
         hope_earnings_allowed = coalesce($4, hope_earnings_allowed)
       where user_id = $1 or id = $1`,
      [text(data.userId), !!data.banned, text(data.reason).slice(0, 500), data.allowEarnings ?? null],
    );
    if (data.banned) {
      await q(
        `update hope_stories set status = 'removed', updated_at = now() where user_id = $1 and status = 'published'`,
        [text(data.userId)],
      ).catch(() => null);
    }
    return { ok: true };
  
}


export async function adminListHopeModerationFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;
  await requireRole(context, [...STAFF]);
  await requireStaff(requireUser(context));
  const pending = await q(
    `select s.*, p.display_name, p.handle from hope_stories s
     left join profiles p on p.user_id = s.user_id
     where s.status = 'pending' order by s.created_at desc limit 50`,
  ).catch(() => []);
  const verifications = await q(
    `select v.*, p.display_name, p.handle from hope_verification_requests v
     left join profiles p on p.user_id = v.user_id
     where v.status = 'pending' order by v.created_at desc limit 50`,
  ).catch(() => []);
  const reports = await q(
    `select * from hope_reports where status = 'open' order by created_at desc limit 50`,
  ).catch(() => []);
  // Include flagged comments queue
  let flaggedComments: any[] = [];
  try {
    const mod = await import("./hope-moderation-retention.server");
    const c = await mod.adminListHopeCommentsFn({
      data: { status: "flagged", limit: 30 },
      context,
    });
    flaggedComments = c.comments || [];
  } catch {
    flaggedComments = [];
  }
  return {
    pendingStories: pending.map((r) => mapStory(r)),
    verifications: verifications.map((v) => ({
      id: text(v.id),
      userId: text(v.user_id),
      name: text(v.display_name) || text(v.handle),
      fullName: text(v.full_name),
      idDocumentUrl: text(v.id_document_url),
      proofNote: text(v.proof_note),
      createdAt: text(v.created_at),
    })),
    reports: reports.map((r) => ({
      id: text(r.id),
      storyId: text(r.story_id),
      commentId: text(r.comment_id),
      reason: text(r.reason),
      createdAt: text(r.created_at),
    })),
    flaggedComments,
  };
}


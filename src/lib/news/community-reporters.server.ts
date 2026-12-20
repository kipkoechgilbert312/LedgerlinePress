/**
 * Community Reporter Network — local news, photos, videos, verified updates.
 * Moderated by LedgerlinePress or assigned page managers.
 */
import { randomBytes } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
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
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required. Register to use LedgerlinePress services.");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "support", "moderator"]);

async function isStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return STAFF.has(text(rows[0]?.role));
}

async function canManagePage(userId: string, pageKey: string) {
  if (await isStaff(userId)) return true;
  const rows = await q(
    `select 1 from page_managers where user_id = $1 and page_key = $2 and active = true limit 1`,
    [userId, pageKey],
  );
  return !!rows[0];
}

export type ServiceAccessSettings = {
  requireRegistrationForServices: boolean;
  communityReportersEnabled: boolean;
  moderationMode: "open" | "review";
  rewardsEnabled: boolean;
  adsEnabledSitewide: boolean;
  /** Public join-page copy — admin only; never hardcoded in the UI */
  intro?: string;
  howItWorks?: string;
  whatYouReport?: string;
  howYouEarn?: string;
  terms?: string;
  guidelines?: string;
  premiumDashboardEnabled?: boolean;
  activationFeeCents?: number;
  currency?: string;
};

/** Ensure site_settings columns exist for community reporter join-page copy */
export async function ensureCommunityReporterCopyColumns(): Promise<void> {
  const cols = [
    "community_reporters_intro text",
    "community_reporters_how_it_works text",
    "community_reporters_what_you_report text",
    "community_reporters_how_you_earn text",
    "community_reporters_terms text",
    "community_reporters_guidelines text",
    "community_reporters_premium_enabled boolean default false",
    "community_reporters_activation_fee_cents integer default 0",
  ];
  for (const def of cols) {
    const name = def.split(" ")[0];
    try {
      await q(`alter table site_settings add column if not exists ${def}`);
    } catch (e) {
      console.error("[ensureCommunityReporterCopyColumns]", name, e);
    }
  }
}

export async function getServiceAccessSettings(): Promise<ServiceAccessSettings> {
  const base: ServiceAccessSettings = {
    requireRegistrationForServices: true,
    communityReportersEnabled: true,
    moderationMode: "review",
    rewardsEnabled: true,
    adsEnabledSitewide: true,
    intro: "",
    howItWorks: "",
    whatYouReport: "",
    howYouEarn: "",
    premiumDashboardEnabled: false,
    activationFeeCents: 0,
    currency: "KES",
  };
  try {
    const rows = await q(
      `select require_registration_for_services, community_reporters_enabled,
              community_reporters_moderation, community_reporters_rewards_enabled,
              ads_enabled_sitewide
       from site_settings limit 1`,
    );
    const r = rows[0] || {};
    base.requireRegistrationForServices =
      r.require_registration_for_services == null ? true : flag(r.require_registration_for_services);
    base.communityReportersEnabled =
      r.community_reporters_enabled == null ? true : flag(r.community_reporters_enabled);
    base.moderationMode = text(r.community_reporters_moderation) === "open" ? "open" : "review";
    base.rewardsEnabled =
      r.community_reporters_rewards_enabled == null ? true : flag(r.community_reporters_rewards_enabled);
    base.adsEnabledSitewide = r.ads_enabled_sitewide == null ? true : flag(r.ads_enabled_sitewide);
  } catch {
    /* keep defaults */
  }
  try {
    await ensureCommunityReporterCopyColumns();
  } catch {
    /* */
  }
  try {
    const extra = await q(
      `select community_reporters_intro, community_reporters_how_it_works,
              community_reporters_what_you_report, community_reporters_how_you_earn,
              community_reporters_terms, community_reporters_guidelines,
              community_reporters_premium_enabled, community_reporters_activation_fee_cents,
              coalesce(nullif(currency, ''), 'KES') as currency
       from site_settings limit 1`,
    );
    const x = extra[0] || {};
    base.intro = text(x.community_reporters_intro);
    base.howItWorks = text(x.community_reporters_how_it_works);
    base.whatYouReport = text(x.community_reporters_what_you_report);
    base.howYouEarn = text(x.community_reporters_how_you_earn);
    base.terms = text(x.community_reporters_terms);
    base.guidelines = text(x.community_reporters_guidelines);
    if (x.community_reporters_premium_enabled != null)
      base.premiumDashboardEnabled = flag(x.community_reporters_premium_enabled);
    if (x.community_reporters_activation_fee_cents != null)
      base.activationFeeCents = num(x.community_reporters_activation_fee_cents);
    if (x.currency) base.currency = text(x.currency) || "KES";
  } catch {
    /* */
  }
  return base;
}

export const serviceAccessSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  getServiceAccessSettings(),
);

/** Enforce registration when LedgerlinePress requires it for services */
export async function assertServiceAccess(userId: string | null | undefined) {
  const s = await getServiceAccessSettings();
  if (s.requireRegistrationForServices && !userId) {
    throw new Error("Registration required. Sign in to use this LedgerlinePress service.");
  }
}


export async function listCommunityReporterPostsInternal(data: { limit?: number; status?: string } = {}) {
  const settings = await getServiceAccessSettings();
  if (!settings.communityReportersEnabled) return { settings, posts: [] as any[] };
  const limit = Math.min(Math.max(num(data.limit) || 20, 1), 50);
  const status = text(data.status) || "published";
  try {
    const rows = await q(
      `select s.*, p.display_name, p.handle, p.avatar_url,
              coalesce(p.community_reporter_approved, false) as reporter_approved,
              u.image as user_image
       from community_reporter_submissions s
       left join profiles p on p.user_id = s.user_id or p.id = s.user_id
       left join "user" u on u.id = s.user_id
       where s.status = $1
       order by s.published_at desc nulls last, s.created_at desc
       limit $2`,
      [status, limit],
    );
    return {
      settings,
      posts: rows.map((r: any) => ({
        id: text(r.id),
        title: text(r.title),
        body: text(r.body),
        category: text(r.category),
        locationName: text(r.location_name),
        mediaUrls: (() => {
          try {
            const v = r.media_urls;
            if (Array.isArray(v)) return v;
            return JSON.parse(text(v) || "[]");
          } catch {
            return [];
          }
        })(),
        isSponsored: flag(r.is_sponsored),
        publishedAt: text(r.published_at) || text(r.created_at),
        authorName: text(r.display_name) || text(r.handle) || "Reporter",
        authorHandle: text(r.handle),
        authorAvatar: text(r.avatar_url) || text(r.user_image),
        reporterApproved: flag(r.reporter_approved),
      })),
    };
  } catch (err) {
    console.error("[listCommunityReporterPostsInternal]", err);
    return { settings, posts: [] as any[] };
  }
}

export const listCommunityReporterPostsFn = createServerFn({ method: "GET" })
  .validator((d: { limit?: number; status?: string }) => d)
  .handler(async ({ data }) => {
    try {
    const settings = await getServiceAccessSettings();
    if (!settings.communityReportersEnabled) return { settings, posts: [] as any[] };
    const limit = Math.min(Math.max(num(data.limit) || 20, 1), 50);
    const status = text(data.status) || "published";
    const rows = await q(
      `select s.*, p.display_name, p.handle, p.avatar_url,
              coalesce(p.community_reporter_approved, false) as reporter_approved,
              u.image as user_image
       from community_reporter_submissions s
       left join profiles p on p.user_id = s.user_id or p.id = s.user_id
       left join "user" u on u.id = s.user_id
       where s.status = $1
       order by s.published_at desc nulls last, s.created_at desc
       limit $2`,
      [status, limit],
    );
    return {
      settings,
      posts: rows.map((r) => ({
        id: text(r.id),
        title: text(r.title),
        body: text(r.body),
        category: text(r.category),
        locationName: text(r.location_name),
        mediaUrls: (() => {
          try {
            return JSON.parse(text(r.media_urls) || "[]");
          } catch {
            return [];
          }
        })(),
        isSponsored: flag(r.is_sponsored),
        publishedAt: text(r.published_at) || text(r.created_at),
        authorName: text(r.display_name) || text(r.handle) || "Reporter",
        authorHandle: text(r.handle),
        authorAvatar: text(r.avatar_url) || text(r.user_image),
        reporterApproved: flag(r.reporter_approved),
      })),
    };
    } catch (err) {
      console.error("[listCommunityReporterPostsFn]", err);
      return { settings: { communityReportersEnabled: true }, posts: [] as any[] };
    }
  });


/** Core submit used by the auth-wrapped function layer (and createServerFn below). */
export async function submitCommunityReportCore(
  userId: string,
  data: {
    title: string;
    body: string;
    category?: string;
    locationName?: string;
    mediaUrls?: string[];
    consentGiven: boolean;
    consentNote?: string;
  },
) {
  await (await import("./community-reporters-admin.server")).assertReporterNotSuspended(userId);
  if (!userId) throw new Error("Sign in required to submit a community update.");
  await assertServiceAccess(userId);
  try {
    const { assertNotSiteBlocked } = await import("./site-moderation.server");
    await assertNotSiteBlocked(userId);
  } catch (e) {
    if (e instanceof Error && e.message.includes("blocked")) throw e;
  }
  const settings = await getServiceAccessSettings();
  if (!settings.communityReportersEnabled) {
    throw new Error("Community Reporter Network is disabled by LedgerlinePress.");
  }
  if (!data.consentGiven) {
    throw new Error("You must confirm consent and rights to publish before submitting.");
  }
  const title = text(data.title).trim().slice(0, 200);
  const body = text(data.body).trim().slice(0, 20000);
  if (!title || body.length < 40) throw new Error("Provide a clear headline and fuller update (at least 40 characters).");

  const status = settings.moderationMode === "open" ? "published" : "pending";
  const rid = id();
  const media = JSON.stringify((data.mediaUrls || []).slice(0, 8).map((u) => text(u).slice(0, 500)));

  try {
    await q(
      `insert into community_reporter_submissions
         (id, user_id, title, body, category, location_name, media_urls, consent_given, consent_note, status, published_at)
       values ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10)`,
      [
        rid,
        userId,
        title,
        body,
        text(data.category).slice(0, 40) || "local",
        text(data.locationName).slice(0, 120),
        media,
        text(data.consentNote).slice(0, 500),
        status,
        status === "published" ? new Date().toISOString() : null,
      ],
    );
  } catch (err) {
    // Table may not exist yet — create and retry once
    console.error("[submitCommunityReportCore] insert", err);
    try {
      await q(`
        create table if not exists community_reporter_submissions (
          id text primary key,
          user_id text not null,
          title text not null,
          body text not null,
          category text default 'local',
          location_name text default '',
          media_urls jsonb default '[]',
          consent_given boolean default false,
          consent_note text default '',
          status text default 'pending',
          published_at timestamptz,
          created_at timestamptz default now(),
          reviewed_at timestamptz,
          reviewer_note text default '',
          reward_cents int default 0
        )
      `);
      await q(
        `insert into community_reporter_submissions
           (id, user_id, title, body, category, location_name, media_urls, consent_given, consent_note, status, published_at)
         values ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10)`,
        [
          rid, userId, title, body,
          text(data.category).slice(0, 40) || "local",
          text(data.locationName).slice(0, 120),
          media, text(data.consentNote).slice(0, 500), status,
          status === "published" ? new Date().toISOString() : null,
        ],
      );
    } catch (e2) {
      console.error("[submitCommunityReportCore] retry", e2);
      throw new Error("Could not save your update. Please try again in a moment.");
    }
  }
  return {
    id: rid,
    status,
    message:
      status === "published"
        ? "Published. Thank you for contributing."
        : "Submitted for LedgerlinePress review. Approved community reporters earn under published rules.",
  };
}

export async function myReporterDashboardCore(userId: string) {
  const settings = await getServiceAccessSettings();
  const prof = await q(
    `select display_name, handle, avatar_url,
            coalesce(community_reporter, false) as community_reporter,
            coalesce(community_reporter_approved, false) as community_reporter_approved
     from profiles where user_id = $1 limit 1`,
    [userId],
  );
  let posts: any[] = [];
  try {
    posts = await q(
      `select id, title, status, category, location_name, created_at, published_at, reward_cents
       from community_reporter_submissions where user_id = $1
       order by created_at desc limit 40`,
      [userId],
    );
  } catch {
    posts = [];
  }
  return {
    settings,
    profile: prof[0] || null,
    posts,
  };
}

export const submitCommunityReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      title: string;
      body: string;
      category?: string;
      locationName?: string;
      mediaUrls?: string[];
      consentGiven: boolean;
      consentNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    return submitCommunityReportCore(userId, data);
  });

export const myReporterDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const settings = await getServiceAccessSettings();
    let prof: any[] = [];
    try {
      prof = await q(
        `select display_name, handle, avatar_url,
                coalesce(community_reporter, false) as community_reporter,
                coalesce(community_reporter_approved, false) as community_reporter_approved
         from profiles where user_id = $1 limit 1`,
        [userId],
      );
    } catch {
      prof = [];
    }
    let subs: any[] = [];
    try {
      subs = await q(
        `select id, title, status, category, reward_cents, reward_status, created_at, published_at
         from community_reporter_submissions where user_id = $1 order by created_at desc limit 40`,
        [userId],
      );
    } catch {
      subs = [];
    }
    const posts = (subs || []).map((s) => ({
      id: text(s.id),
      title: text(s.title),
      status: text(s.status),
      category: text(s.category),
      rewardCents: num(s.reward_cents),
      reward_cents: num(s.reward_cents),
      rewardStatus: text(s.reward_status),
      createdAt: text(s.created_at),
      created_at: text(s.created_at),
      publishedAt: text(s.published_at),
      published_at: text(s.published_at),
    }));
    return {
      settings,
      profile: prof[0]
        ? {
            displayName: text(prof[0].display_name),
            display_name: text(prof[0].display_name),
            handle: text(prof[0].handle),
            avatarUrl: text(prof[0].avatar_url),
            avatar_url: text(prof[0].avatar_url),
            isReporter: flag(prof[0].community_reporter),
            approved: flag(prof[0].community_reporter_approved),
            community_reporter_approved: flag(prof[0].community_reporter_approved),
          }
        : null,
      posts,
      submissions: posts,
    };
  });

export { applyCommunityReporter as applyCommunityReporterFn };

export const applyCommunityReporter = async (context: { userId?: string }) => {
  const userId = requireUser(context);
  await q(
    `update profiles set community_reporter = true where user_id = $1`,
    [userId],
  );
  return {
    ok: true,
    message: "Application noted. LedgerlinePress will review before full contributor privileges.",
  };
};

export const adminReviewReporterSubmissionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id: string;
      action: "approve" | "reject" | "publish";
      note?: string;
      rewardCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    if (!(await canManagePage(userId, "community_reporters"))) {
      throw new Error("Not allowed to moderate Community Reporter Network.");
    }
    const status =
      data.action === "reject" ? "rejected" : data.action === "publish" || data.action === "approve" ? "published" : "pending";
    await q(
      `update community_reporter_submissions
       set status = $2, admin_note = $3,
           reward_cents = coalesce($4, reward_cents),
           reward_status = case when coalesce($4, 0) > 0 then 'pending' else reward_status end,
           published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end,
           updated_at = now()
       where id = $1`,
      [text(data.id), status, text(data.note).slice(0, 500), data.rewardCents ?? null],
    );
    if (status === "published") {
      const owner = await q(`select user_id from community_reporter_submissions where id = $1`, [
        text(data.id),
      ]);
      if (owner[0]) {
        await q(
          `update profiles set community_reporter = true, community_reporter_approved = true,
                  community_reporter_at = coalesce(community_reporter_at, now())
           where user_id = $1`,
          [text(owner[0].user_id)],
        );
      }
    }
    return { ok: true, status };
  });

export const adminAssignPageManagerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      pageKey: string;
      userId: string;
      role?: string;
      canModerate?: boolean;
      canPublish?: boolean;
      canManageAds?: boolean;
      active?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const staffId = requireUser(context);
    if (!(await isStaff(staffId))) throw new Error("Only LedgerlinePress staff can assign page managers.");
    const pageKey = text(data.pageKey).slice(0, 60);
    const target = text(data.userId);
    if (!pageKey || !target) throw new Error("pageKey and userId required");
    await q(
      `insert into page_managers (id, page_key, user_id, role, can_moderate, can_publish, can_manage_ads, assigned_by, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8,true)
       on conflict (page_key, user_id) do update set
         role = excluded.role,
         can_moderate = excluded.can_moderate,
         can_publish = excluded.can_publish,
         can_manage_ads = excluded.can_manage_ads,
         active = coalesce($9, true),
         assigned_by = excluded.assigned_by`,
      [
        id(),
        pageKey,
        target,
        text(data.role).slice(0, 40) || "manager",
        data.canModerate !== false,
        data.canPublish !== false,
        !!data.canManageAds,
        staffId,
        data.active == null ? true : !!data.active,
      ],
    );
    return { ok: true, message: `Assigned manager for ${pageKey}.` };
  });

export const adminListPageManagersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { pageKey?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    if (!(await isStaff(userId))) throw new Error("Staff only");
    const params: unknown[] = [];
    let where = "m.active = true";
    if (data.pageKey) {
      params.push(text(data.pageKey));
      where += ` and m.page_key = $${params.length}`;
    }
    const rows = await q(
      `select m.*, p.display_name, p.handle
       from page_managers m
       left join profiles p on p.user_id = m.user_id or p.id = m.user_id
       where ${where}
       order by m.page_key, m.created_at desc
       limit 100`,
      params,
    );
    return {
      managers: rows.map((r) => ({
        id: text(r.id),
        pageKey: text(r.page_key),
        userId: text(r.user_id),
        role: text(r.role),
        canModerate: flag(r.can_moderate),
        canPublish: flag(r.can_publish),
        canManageAds: flag(r.can_manage_ads),
        displayName: text(r.display_name),
        handle: text(r.handle),
        createdAt: text(r.created_at),
      })),
    };
  });

export const adminSetServiceAccessFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: Partial<{
      requireRegistrationForServices: boolean;
      communityReportersEnabled: boolean;
      moderationMode: string;
      rewardsEnabled: boolean;
      adsEnabledSitewide: boolean;
      intro?: string;
      howItWorks?: string;
      whatYouReport?: string;
      howYouEarn?: string;
      terms?: string;
      guidelines?: string;
      premiumDashboardEnabled?: boolean;
      activationFeeCents?: number;
    }>) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    if (!(await isStaff(userId))) throw new Error("Staff only");
    await q(
      `update site_settings set
         require_registration_for_services = coalesce($1, require_registration_for_services),
         community_reporters_enabled = coalesce($2, community_reporters_enabled),
         community_reporters_moderation = coalesce($3, community_reporters_moderation),
         community_reporters_rewards_enabled = coalesce($4, community_reporters_rewards_enabled),
         ads_enabled_sitewide = coalesce($5, ads_enabled_sitewide)
       where true`,
      [
        data.requireRegistrationForServices == null ? null : data.requireRegistrationForServices,
        data.communityReportersEnabled == null ? null : data.communityReportersEnabled,
        data.moderationMode ?? null,
        data.rewardsEnabled == null ? null : data.rewardsEnabled,
        data.adsEnabledSitewide == null ? null : data.adsEnabledSitewide,
      ],
    );
    try {
      await ensureCommunityReporterCopyColumns();
      await q(
        `update site_settings set
           community_reporters_intro = coalesce($1, community_reporters_intro),
           community_reporters_how_it_works = coalesce($2, community_reporters_how_it_works),
           community_reporters_what_you_report = coalesce($3, community_reporters_what_you_report),
           community_reporters_how_you_earn = coalesce($4, community_reporters_how_you_earn),
           community_reporters_terms = coalesce($5, community_reporters_terms),
           community_reporters_guidelines = coalesce($6, community_reporters_guidelines),
           community_reporters_premium_enabled = coalesce($7, community_reporters_premium_enabled),
           community_reporters_activation_fee_cents = coalesce($8, community_reporters_activation_fee_cents)
         where true`,
        [
          data.intro === undefined ? null : text(data.intro).slice(0, 4000),
          data.howItWorks === undefined ? null : text(data.howItWorks).slice(0, 8000),
          data.whatYouReport === undefined ? null : text(data.whatYouReport).slice(0, 8000),
          data.howYouEarn === undefined ? null : text(data.howYouEarn).slice(0, 8000),
          data.terms === undefined ? null : text(data.terms).slice(0, 12000),
          data.guidelines === undefined ? null : text(data.guidelines).slice(0, 12000),
          data.premiumDashboardEnabled === undefined ? null : data.premiumDashboardEnabled,
          data.activationFeeCents === undefined ? null : Math.max(0, num(data.activationFeeCents)),
        ],
      );
    } catch (e) {
      console.error("[adminSetServiceAccessFn] copy fields", e);
    }
    return { ok: true };
  });

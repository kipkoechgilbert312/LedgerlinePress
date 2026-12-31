/**
 * Growth layer: viral shares, two-sided referrals, SEO landings,
 * dashboard feature flags, super-admin role limits.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { createHash, randomBytes } from "node:crypto";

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
function hashKey(s: string) {
  return createHash("sha256").update(s).digest("hex").slice(0, 32);
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  return (await db.query(sql, params)) as T[];
}

async function originOf(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    return new URL(getRequest().url).origin;
  } catch {
    return process.env.APP_URL || "";
  }
}

// ── Permissions / super admin ───────────────────────────────────────────────

export async function getUserRole(userId: string): Promise<string> {
  const rows = await q<{ role: string }>(
    `select role from profiles where user_id = $1 or id = $1 limit 1`,
    [userId]
  );
  return text(rows[0]?.role) || "subscriber";
}

export async function hasPermission(userId: string, permissionKey: string): Promise<boolean> {
  const role = await getUserRole(userId);
  if (role === "super_admin") return true;
  // user override first
  const ov = await q<{ allowed: boolean }>(
    `select allowed from user_permission_overrides where user_id = $1 and permission_key = $2`,
    [userId, permissionKey]
  );
  if (ov[0]) return flag(ov[0].allowed);
  const rp = await q<{ allowed: boolean }>(
    `select allowed from role_permissions where role_id = $1 and permission_key = $2`,
    [role, permissionKey]
  );
  if (rp[0]) return flag(rp[0].allowed);
  // legacy: admin gets most things except limit_roles
  if (role === "admin" && permissionKey !== "limit_roles") return true;
  return false;
}

export async function requirePermission(userId: string, permissionKey: string) {
  if (!(await hasPermission(userId, permissionKey))) {
    throw new Error("You do not have permission for this action.");
  }
}

export const listRolePermissionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "limit_roles");
    const rows = await q(
      `select role_id, permission_key, allowed from role_permissions order by role_id, permission_key`
    );
    const overrides = await q(
      `select user_id, permission_key, allowed, note from user_permission_overrides order by updated_at desc limit 200`
    );
    return {
      roles: rows.map((r) => ({
        roleId: text(r.role_id),
        permissionKey: text(r.permission_key),
        allowed: flag(r.allowed),
      })),
      overrides: overrides.map((r) => ({
        userId: text(r.user_id),
        permissionKey: text(r.permission_key),
        allowed: flag(r.allowed),
        note: text(r.note),
      })),
    };
  });

export const setRolePermissionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { roleId: string; permissionKey: string; allowed: boolean }) => d)
  .handler(async ({ context, data }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "limit_roles");
    const roleId = clean(text(data.roleId), 40);
    if (roleId === "super_admin") throw new Error("Cannot restrict super_admin role.");
    await q(
      `insert into role_permissions (role_id, permission_key, allowed, updated_by, updated_at)
       values ($1,$2,$3,$4,now())
       on conflict (role_id, permission_key) do update set allowed = $3, updated_by = $4, updated_at = now()`,
      [roleId, clean(text(data.permissionKey), 60), flag(data.allowed), userId]
    );
    return { ok: true };
  });

export const setUserPermissionOverrideFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { targetUserId: string; permissionKey: string; allowed: boolean; note?: string }) => d)
  .handler(async ({ context, data }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "limit_roles");
    const target = clean(text(data.targetUserId), 80);
    const targetRole = await getUserRole(target);
    if (targetRole === "super_admin") throw new Error("Cannot override super_admin.");
    await q(
      `insert into user_permission_overrides (user_id, permission_key, allowed, note, set_by, updated_at)
       values ($1,$2,$3,$4,$5,now())
       on conflict (user_id, permission_key) do update set allowed = $3, note = $4, set_by = $5, updated_at = now()`,
      [target, clean(text(data.permissionKey), 60), flag(data.allowed), clean(text(data.note), 200), userId]
    );
    return { ok: true };
  });

export const assignStaffRoleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { targetUserId: string; role: string }) => d)
  .handler(async ({ context, data }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "manage_staff");
    const role = clean(text(data.role), 40);
    const actorRole = await getUserRole(userId);
    // Only super_admin can promote/demote admins or assign super_admin
    if ((role === "super_admin" || role === "admin") && actorRole !== "super_admin") {
      throw new Error("Only super admin can assign admin or super_admin roles.");
    }
    if (role === "super_admin" && actorRole !== "super_admin") {
      throw new Error("Only super admin can create another super admin.");
    }
    await q(`update profiles set role = $2 where user_id = $1 or id = $1`, [
      clean(text(data.targetUserId), 80),
      role,
    ]);
    return { ok: true };
  });

// ── Dashboard feature flags ─────────────────────────────────────────────────

export const listDashboardFeaturesFn = createServerFn({ method: "GET" })
  .validator((dashboardKey?: string) => dashboardKey || "")
  .handler(async ({ data }) => {
    const key = clean(text(data), 40);
    const rows = key
      ? await q(
          `select * from dashboard_features where dashboard_key = $1 order by sort_order`,
          [key]
        )
      : await q(`select * from dashboard_features order by dashboard_key, sort_order`);
    return rows.map((r) => ({
      dashboardKey: text(r.dashboard_key),
      featureKey: text(r.feature_key),
      label: text(r.label),
      enabled: flag(r.enabled),
      configJson: text(r.config_json),
      sortOrder: num(r.sort_order),
    }));
  });

export const setDashboardFeatureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      dashboardKey: string;
      featureKey: string;
      enabled: boolean;
      label?: string;
      configJson?: string;
    }) => d
  )
  .handler(async ({ context, data }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "manage_settings");
    await q(
      `insert into dashboard_features (dashboard_key, feature_key, label, enabled, config_json, updated_at)
       values ($1,$2,$3,$4,$5,now())
       on conflict (dashboard_key, feature_key) do update set
         enabled = $4,
         label = coalesce(nullif($3,''), dashboard_features.label),
         config_json = coalesce(nullif($5,''), dashboard_features.config_json),
         updated_at = now()`,
      [
        clean(text(data.dashboardKey), 40),
        clean(text(data.featureKey), 40),
        clean(text(data.label), 80),
        flag(data.enabled),
        text(data.configJson || "{}").slice(0, 4000),
      ]
    );
    return { ok: true };
  });

// ── Viral share engine ──────────────────────────────────────────────────────

export const recordShareEventFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      entityType: string;
      entityId?: string;
      channel: string;
      referralCode?: string;
    }) => d
  )
  .handler(async ({ data, context }) => {
    const userId = text((context as any)?.userId) || "";
    const channel = clean(text(data.channel), 30).toLowerCase();
    const allowed = ["whatsapp", "tiktok", "facebook", "instagram", "x", "copy", "other", "telegram"];
    if (!allowed.includes(channel)) throw new Error("Invalid channel");
    await q(
      `insert into share_events (entity_type, entity_id, channel, sharer_user_id, referral_code)
       values ($1,$2,$3,$4,$5)`,
      [
        clean(text(data.entityType), 40),
        clean(text(data.entityId), 80),
        channel,
        userId,
        clean(text(data.referralCode), 40),
      ]
    );
    // optional growth rollup
    try {
      await q(
        `insert into growth_daily_stats (day, shares) values (current_date, 1)
         on conflict (day) do update set shares = growth_daily_stats.shares + 1, updated_at = now()`
      );
    } catch {
      /* */
    }
    return { ok: true };
  });

export function buildShareUrls(pageUrl: string, text: string) {
  const u = encodeURIComponent(pageUrl);
  const t = encodeURIComponent(text.slice(0, 200));
  return {
    whatsapp: `https://wa.me/?text=${t}%20${u}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${t}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    // TikTok / Instagram: copy-link focused (no stable web share URL)
    copy: pageUrl,
  };
}

// ── Referral program ────────────────────────────────────────────────────────

async function ensureReferralCode(userId: string): Promise<string> {
  const rows = await q<{ referral_code: string }>(
    `select referral_code from profiles where user_id = $1`,
    [userId]
  );
  let code = text(rows[0]?.referral_code);
  if (code) return code;
  code = randomBytes(5).toString("hex");
  await q(`update profiles set referral_code = $2 where user_id = $1`, [userId, code]);
  return code;
}

export const myReferralDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = text((context as { userId?: string }).userId);
    if (!userId) throw new Error("Sign in");
    const code = await ensureReferralCode(userId);
    const origin = await originOf();
    const link = `${origin.replace(/\/$/, "")}/join?ref=${code}`;
    const prof = await q(
      `select display_name, handle, referral_signups, referral_conversions, referral_earnings_cents
       from profiles where user_id = $1`,
      [userId]
    );
    const p = prof[0] || {};
    const visits = await q<{ c: number }>(
      `select count(*)::int as c from referral_visits where referral_code = $1`,
      [code]
    );
    const conversions = await q<{ c: number }>(
      `select count(*)::int as c from referral_visits where referral_code = $1 and converted = true`,
      [code]
    );
    const recent = await q(
      `select path, converted, convert_type, created_at from referral_visits
       where referral_code = $1 order by created_at desc limit 30`,
      [code]
    );
    let earned = 0;
    try {
      const er = await q<{ s: number }>(
        `select coalesce(sum(amount_cents),0)::int as s from earnings
         where user_id = $1 and kind in ('referral','referral_signup','referral_provider','referral_customer','invite_bonus')`,
        [userId]
      );
      earned = num(er[0]?.s);
    } catch {
      earned = num(p.referral_earnings_cents);
    }
    const settings = await q(
      `select referral_program_enabled, referral_signup_bonus_cents, referral_provider_bonus_cents,
              referral_customer_bonus_cents, currency from site_settings limit 1`
    );
    const ss = settings[0] || {};
    const features = await q(
      `select feature_key, label, enabled from dashboard_features where dashboard_key = 'referral' order by sort_order`
    );
    const v = num(visits[0]?.c);
    const conv = num(conversions[0]?.c);
    return {
      code,
      link,
      shareUrls: buildShareUrls(link, "Join me on this platform"),
      profile: {
        displayName: text(p.display_name),
        handle: text(p.handle),
      },
      stats: {
        visits: v,
        signups: num(p.referral_signups) || conv,
        conversions: conv,
        earnedCents: earned,
        viralCoefficient: v > 0 ? Number((conv / v).toFixed(3)) : 0,
      },
      recent: recent.map((r) => ({
        path: text(r.path),
        converted: flag(r.converted),
        convertType: text(r.convert_type),
        createdAt: text(r.created_at),
      })),
      settings: {
        enabled: ss.referral_program_enabled == null ? true : flag(ss.referral_program_enabled),
        signupBonusCents: num(ss.referral_signup_bonus_cents),
        providerBonusCents: num(ss.referral_provider_bonus_cents),
        customerBonusCents: num(ss.referral_customer_bonus_cents),
        currency: text(ss.currency) || "KES",
      },
      features: features.map((f) => ({
        key: text(f.feature_key),
        label: text(f.label),
        enabled: flag(f.enabled),
      })),
    };
  });

export const trackReferralVisitFn = createServerFn({ method: "POST" })
  .validator((d: { code: string; path?: string; visitorKey?: string }) => d)
  .handler(async ({ data }) => {
    const code = clean(text(data.code), 40).toLowerCase();
    if (!code) return { ok: false };
    const ref = await q<{ user_id: string }>(
      `select user_id from profiles where referral_code = $1 limit 1`,
      [code]
    );
    if (!ref[0]) return { ok: false };
    const visitor = hashKey(clean(text(data.visitorKey), 80) || randomBytes(8).toString("hex"));
    await q(
      `insert into referral_visits (referral_code, referrer_user_id, path, visitor_hash)
       values ($1,$2,$3,$4)`,
      [code, text(ref[0].user_id), clean(text(data.path), 300), visitor]
    );
    try {
      await q(
        `insert into growth_daily_stats (day, share_visits) values (current_date, 1)
         on conflict (day) do update set share_visits = growth_daily_stats.share_visits + 1, updated_at = now()`
      );
    } catch {
      /* */
    }
    return { ok: true };
  });

/** Call after signup / space payment / qualifying action */
export async function attributeReferralConversion(opts: {
  code: string;
  convertUserId: string;
  convertType: string;
}) {
  const code = clean(opts.code, 40).toLowerCase();
  if (!code) return;
  const ref = await q<{ user_id: string }>(
    `select user_id from profiles where referral_code = $1 limit 1`,
    [code]
  );
  if (!ref[0]) return;
  const referrerId = text(ref[0].user_id);
  if (referrerId === opts.convertUserId) return; // no self-ref

  await q(
    `update referral_visits set converted = true, convert_type = $2, convert_user_id = $3
     where id = (
       select id from referral_visits where referral_code = $1 and converted = false
       order by created_at desc limit 1
     )`,
    [code, clean(opts.convertType, 40), opts.convertUserId]
  );

  await q(
    `update profiles set
       referral_signups = referral_signups + case when $2 = 'signup' then 1 else 0 end,
       referral_conversions = referral_conversions + 1
     where user_id = $1`,
    [referrerId, opts.convertType]
  );

  const settings = await q(
    `select referral_program_enabled, referral_signup_bonus_cents, referral_provider_bonus_cents,
            referral_customer_bonus_cents from site_settings limit 1`
  );
  const ss = settings[0];
  if (ss && ss.referral_program_enabled === false) return;

  let amount = 0;
  let kind = "referral";
  if (opts.convertType === "signup") {
    amount = num(ss?.referral_signup_bonus_cents) || 1000;
    kind = "referral_signup";
  } else if (opts.convertType === "space_request" || opts.convertType === "provider") {
    amount = num(ss?.referral_provider_bonus_cents) || 5000;
    kind = "referral_provider";
  } else {
    amount = num(ss?.referral_customer_bonus_cents) || 500;
    kind = "referral_customer";
  }
  if (amount <= 0) return;

  const refKey = `ref:${kind}:${referrerId}:${opts.convertUserId}`;
  try {
    await q(
      `insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
       values ($1,$2,null,$3,$4,$5,$6,'available',now())
       on conflict (ref_key) do nothing`,
      [
        randomBytes(12).toString("hex"),
        referrerId,
        kind,
        amount,
        refKey,
        `Referral ${opts.convertType}`,
      ]
    );
    await q(
      `update profiles set referral_earnings_cents = referral_earnings_cents + $2 where user_id = $1`,
      [referrerId, amount]
    );
  } catch {
    /* earnings schema variance */
  }
}

export const attributeReferralFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { code: string; convertType: string }) => d)
  .handler(async ({ context, data }) => {
    const userId = text((context as { userId?: string }).userId);
    await attributeReferralConversion({
      code: data.code,
      convertUserId: userId,
      convertType: data.convertType || "signup",
    });
    return { ok: true };
  });

// ── Programmatic SEO pages ──────────────────────────────────────────────────

export const listSeoLandingsFn = createServerFn({ method: "GET" })
  .validator((d?: { status?: string; limit?: number }) => d || {})
  .handler(async ({ data }) => {
    const status = clean(text(data?.status) || "live", 20);
    const limit = Math.min(100, Math.max(1, num(data?.limit) || 40));
    const rows = await q(
      `select id, slug, page_type, title, h1, meta_description, category_slug, location_label, status, impressions, clicks
       from seo_landing_pages where status = $1 order by updated_at desc limit $2`,
      [status, limit]
    );
    return rows.map((r) => ({
      id: text(r.id),
      slug: text(r.slug),
      pageType: text(r.page_type),
      title: text(r.title),
      h1: text(r.h1),
      metaDescription: text(r.meta_description),
      categorySlug: text(r.category_slug),
      locationLabel: text(r.location_label),
      status: text(r.status),
      impressions: num(r.impressions),
      clicks: num(r.clicks),
    }));
  });

export const getSeoLandingFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    const slug = clean(text(data), 160).replace(/^\/+/, "");
    const rows = await q(`select * from seo_landing_pages where slug = $1 and status = 'live'`, [
      slug,
    ]);
    if (!rows[0]) return null;
    void q(
      `update seo_landing_pages set impressions = impressions + 1 where id = $1`,
      [text(rows[0].id)]
    );
    return {
      id: text(rows[0].id),
      slug: text(rows[0].slug),
      title: text(rows[0].title),
      h1: text(rows[0].h1) || text(rows[0].title),
      metaDescription: text(rows[0].meta_description),
      bodyMd: text(rows[0].body_md),
      categorySlug: text(rows[0].category_slug),
      locationLabel: text(rows[0].location_label),
      pageType: text(rows[0].page_type),
    };
  });

export const adminUpsertSeoLandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      slug: string;
      title: string;
      h1?: string;
      metaDescription?: string;
      bodyMd?: string;
      categorySlug?: string;
      locationSlug?: string;
      locationLabel?: string;
      pageType?: string;
      status?: string;
    }) => d
  )
  .handler(async ({ context, data }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "manage_content");
    const slug = clean(text(data.slug), 160)
      .toLowerCase()
      .replace(/[^a-z0-9/_-]+/g, "-")
      .replace(/^\/+|\/+$/g, "");
    if (!slug) throw new Error("Slug required");
    const status = clean(text(data.status) || "live", 20);
    if (data.id) {
      await q(
        `update seo_landing_pages set
          slug=$2, title=$3, h1=$4, meta_description=$5, body_md=$6,
          category_slug=$7, location_slug=$8, location_label=$9, page_type=$10,
          status=$11, published_at=case when $11='live' then coalesce(published_at, now()) else published_at end,
          updated_at=now()
         where id=$1`,
        [
          clean(text(data.id), 40),
          slug,
          clean(text(data.title), 200),
          clean(text(data.h1), 200),
          clean(text(data.metaDescription), 300),
          text(data.bodyMd).slice(0, 50000),
          clean(text(data.categorySlug), 80),
          clean(text(data.locationSlug), 80),
          clean(text(data.locationLabel), 120),
          clean(text(data.pageType) || "service_location", 40),
          status,
        ]
      );
      return { ok: true, id: data.id, slug };
    }
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into seo_landing_pages (
        id, slug, page_type, title, h1, meta_description, body_md,
        category_slug, location_slug, location_label, status, published_at
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, case when $11='live' then now() else null end)`,
      [
        id,
        slug,
        clean(text(data.pageType) || "service_location", 40),
        clean(text(data.title), 200),
        clean(text(data.h1) || text(data.title), 200),
        clean(text(data.metaDescription), 300),
        text(data.bodyMd).slice(0, 50000),
        clean(text(data.categorySlug), 80),
        clean(text(data.locationSlug), 80),
        clean(text(data.locationLabel), 120),
        status,
      ]
    );
    return { ok: true, id, slug };
  });

// ── Growth analytics snapshot ───────────────────────────────────────────────

export const growthAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = text((context as { userId?: string }).userId);
    await requirePermission(userId, "view_analytics");
    const days = await q(
      `select * from growth_daily_stats order by day desc limit 30`
    );
    let zeroSearches = 0;
    try {
      // if search analytics table exists from earlier migrations
      const z = await q<{ c: number }>(
        `select count(*)::int as c from search_analytics where result_count = 0 and created_at > now() - interval '7 days'`
      );
      zeroSearches = num(z[0]?.c);
    } catch {
      /* */
    }
    return {
      days: days.map((d) => ({
        day: text(d.day),
        dau: num(d.dau),
        shares: num(d.shares),
        shareVisits: num(d.share_visits),
        referralSignups: num(d.referral_signups),
        referralConversions: num(d.referral_conversions),
        serviceViews: num(d.service_views),
        enquiries: num(d.enquiries),
      })),
      zeroResultSearches7d: zeroSearches,
    };
  });

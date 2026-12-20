/**
 * Account verification, onboarding intents, contact inbox, support online/offline, SEO hub.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { randomBytes } from "node:crypto";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

// ─── Verification ───────────────────────────────────────────────────────────

export const getServiceVerificationRuleFn = createServerFn({ method: "GET" })
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(
      `select * from service_verification_rules where feature_key = $1`,
      [data.featureKey],
    );
    return {
      required: !!row?.verification_required && row?.enabled !== false,
      methods: (() => {
        try {
          return JSON.parse(row?.methods || '["email"]');
        } catch {
          return ["email"];
        }
      })(),
      label: row?.label || data.featureKey,
    };
  });

export const getMyVerificationStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) return null;
    const p = await q1(
      `select email_verified, phone_verified, admin_verified, verification_level,
              onboarding_intent, onboarding_done, account_type, role
       from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    return p;
  });

export const requestEmailVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { email?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const email = data.email || (context as any)?.user?.email || "";
    if (!email) throw new Error("Email required");
    const token = randomBytes(24).toString("hex");
    await q(
      `insert into verification_tokens (id, user_id, channel, token, destination, expires_at)
       values ($1,$2,'email',$3,$4, now() + interval '24 hours')`,
      [crypto.randomUUID(), userId, token, email],
    );
    // In production: send email with link /verify-email?token=
    return {
      ok: true,
      token, // exposed for self-host testing; production should email only
      message: `Verification link created. Open /verify-email?token=${token} (or check email when mail is configured).`,
      verifyPath: `/verify-email?token=${token}`,
    };
  });

export const confirmEmailVerificationFn = createServerFn({ method: "POST" })
  .validator((d: { token: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(
      `select * from verification_tokens where token = $1 and channel = 'email' and used_at is null and expires_at > now()`,
      [data.token],
    );
    if (!row) throw new Error("Invalid or expired verification link.");
    await q(`update verification_tokens set used_at = now() where id = $1`, [row.id]);
    await q(
      `update profiles set email_verified = true,
        email_verified_at = coalesce(email_verified_at, now()),
        verification_level = case when admin_verified then 'full' when phone_verified then 'phone' else 'email' end,
        application_status = case
          when role = 'employer' and application_status = 'pending' then 'approved'
          else application_status
        end,
        employer_verified_at = case
          when role = 'employer' and employer_verified_at is null then now()
          else employer_verified_at
        end
       where user_id = $1 or id = $1`,
      [row.user_id],
    );
    return { ok: true, message: "Email verified. Employers can open CareerBridge; other services are unlocked." };
  });

export const adminSetUserVerifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; adminVerified?: boolean; emailVerified?: boolean }) => d)
  .handler(async ({ data }) => {
    await q(
      `update profiles set
        admin_verified = coalesce($2, admin_verified),
        email_verified = coalesce($3, email_verified),
        verification_level = case
          when coalesce($2, admin_verified) then 'full'
          when coalesce($3, email_verified) or email_verified then 'email'
          else verification_level end
       where user_id = $1 or id = $1`,
      [data.userId, data.adminVerified ?? null, data.emailVerified ?? null],
    );
    return { ok: true };
  });

export const canAccessServiceFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    const rule = await q1(
      `select * from service_verification_rules where feature_key = $1`,
      [data.featureKey],
    );
    if (!rule || !rule.verification_required || rule.enabled === false) {
      return { allowed: true, reason: "Verification not required for this service." };
    }
    if (!userId) return { allowed: false, reason: "Sign in required." };
    const p = await q1(
      `select email_verified, phone_verified, admin_verified from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    let methods: string[] = [];
    try {
      methods = JSON.parse(rule.methods || "[]");
    } catch {
      methods = ["email"];
    }
    if (methods.includes("admin") && p?.admin_verified) return { allowed: true, reason: "Admin verified." };
    if (methods.includes("email") && p?.email_verified) return { allowed: true, reason: "Email verified." };
    if (methods.includes("phone") && p?.phone_verified) return { allowed: true, reason: "Phone verified." };
    if (methods.includes("admin") && !methods.includes("email")) {
      return { allowed: false, reason: "Admin approval required before using this service." };
    }
    return {
      allowed: false,
      reason: "Please verify your email (or wait for admin approval) before using this service.",
      needsEmail: methods.includes("email"),
      needsAdmin: methods.includes("admin"),
    };
  });

// ─── Onboarding ─────────────────────────────────────────────────────────────

export { listOnboardingIntents as listOnboardingIntentsFn, saveOnboardingIntent as saveOnboardingIntentFn };

export const listOnboardingIntents = async () => {
  try {
    const intents = await q(
      `select * from onboarding_intents where enabled = true order by sort_order`,
    );
    return { intents };
  } catch {
    return { intents: [] };
  }
};

export const saveOnboardingIntent = async (
  userId: string,
  data: { intentKey: string; accountType?: string },
) => {
  if (!userId) throw new Error("Sign in required");
  const intent = await q1(`select * from onboarding_intents where key = $1`, [data.intentKey]);
  await q(
    `update profiles set onboarding_intent = $2, onboarding_done = true,
      account_type = coalesce($3, account_type)
     where user_id = $1 or id = $1`,
    [userId, data.intentKey, data.accountType || null],
  );
  return {
    ok: true,
    href: intent?.href || "/",
    label: intent?.label || data.intentKey,
    featureKey: intent?.feature_key || "",
  };
};

// ─── Contact & support online/offline ───────────────────────────────────────

export const getSupportStatusFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const s = await q1(
      `select support_online, support_offline_message, support_notify_email, contact_email
       from site_settings limit 1`,
    );
    return {
      online: s?.support_online !== false,
      offlineMessage:
        s?.support_offline_message ||
        "We are currently offline. Leave a message and we will get back to you.",
      notifyEmail: s?.support_notify_email || s?.contact_email || "",
    };
  } catch {
    return {
      online: true,
      offlineMessage: "We are currently offline. Leave a message and we will get back to you.",
      notifyEmail: "",
    };
  }
});

export const submitContactMessageFn = createServerFn({ method: "POST" })
  .validator((d: {
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    body: string;
    trap?: string;
    featureKey?: string;
    source?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    if (data.trap) return { ok: true, message: "Sent." }; // honeypot
    const userId = (context as any)?.user?.id || "";
    const id = crypto.randomUUID();
    const source = data.source || data.featureKey || "contact_form";
    const subject = data.subject || (data.featureKey ? `Inquiry · ${data.featureKey}` : "Inquiry");
    await q(
      `insert into contact_messages (id, name, email, phone, subject, body, user_id, status, source)
       values ($1,$2,$3,$4,$5,$6,$7,'new',$8)`,
      [
        id,
        data.name,
        data.email,
        data.phone || "",
        subject,
        data.body,
        userId,
        source,
      ],
    );
    const status = await getSupportStatusFn();
    const msg = status.online
      ? "Message received. Our team will reply soon."
      : status.offlineMessage + " Your message was saved in our inbox.";
    // Email notify when configured (hook for SMTP)
    return { ok: true, id, message: msg, online: status.online };
  });

export const adminListContactMessagesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { source?: string } = {}) => d)
  .handler(async ({ data }) => {
    const source = data?.source || "";
    const messages = source
      ? await q(
          `select * from contact_messages where source = $1 order by created_at desc limit 200`,
          [source],
        )
      : await q(`select * from contact_messages order by created_at desc limit 200`);
    const sources = await q(
      `select source, count(*)::int as c from contact_messages group by source order by c desc`,
    ).catch(() => []);
    return { messages, sources };
  });

export const adminReplyContactFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; reply: string; status?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update contact_messages set admin_reply = $2, status = coalesce($3, 'replied'), updated_at = now()
       where id = $1`,
      [data.id, data.reply, data.status || "replied"],
    );
    return { ok: true };
  });

export const adminSetSupportOnlineFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { online: boolean; offlineMessage?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set support_online = $1,
        support_offline_message = coalesce($2, support_offline_message)`,
      [data.online, data.offlineMessage ?? null],
    );
    return { ok: true };
  });

// ─── SEO hub ────────────────────────────────────────────────────────────────

export const getSeoHubFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const s = await q1(
      `select google_site_verification, bing_site_verification, yandex_verification,
              seo_title_suffix, seo_keywords, default_og_image, organization_description,
              seo_default_title_template, seo_default_description, seo_twitter_site,
              seo_sitemap_ping_enabled, seo_last_sitemap_ping_at, gsc_property, site_name, tagline
       from site_settings limit 1`,
    );
    const overrides = await q(
      `select * from seo_page_overrides order by path limit 100`,
    ).catch(() => []);
    const issues = await q(
      `select * from seo_crawl_issues where status = 'open' order by created_at desc limit 50`,
    ).catch(() => []);
    const backlinks = await q(
      `select * from seo_backlink_notes order by created_at desc limit 50`,
    ).catch(() => []);
    return {
      settings: s,
      overrides,
      issues,
      backlinks,
      checklist: [
        { id: "gsc", label: "Connect Google Search Console (verification meta)", done: !!s?.google_site_verification },
        { id: "sitemap", label: "XML sitemap at /sitemap.xml", done: true },
        { id: "robots", label: "robots.txt at /robots.txt", done: true },
        { id: "bing", label: "Bing verification", done: !!s?.bing_site_verification },
        { id: "og", label: "Default OG image set", done: !!s?.default_og_image },
        { id: "https", label: "HTTPS in production (host/nginx)", done: true },
        { id: "mobile", label: "Mobile-friendly layout", done: true },
        { id: "rss", label: "RSS feed at /rss.xml", done: true },
      ],
    };
  });

export const adminSaveSeoSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set
        google_site_verification = coalesce($1, google_site_verification),
        bing_site_verification = coalesce($2, bing_site_verification),
        yandex_verification = coalesce($3, yandex_verification),
        seo_title_suffix = coalesce($4, seo_title_suffix),
        seo_keywords = coalesce($5, seo_keywords),
        default_og_image = coalesce($6, default_og_image),
        organization_description = coalesce($7, organization_description),
        seo_default_title_template = coalesce($8, seo_default_title_template),
        seo_default_description = coalesce($9, seo_default_description),
        seo_twitter_site = coalesce($10, seo_twitter_site),
        gsc_property = coalesce($11, gsc_property)
      `,
      [
        data.googleSiteVerification ?? null,
        data.bingSiteVerification ?? null,
        data.yandexVerification ?? null,
        data.seoTitleSuffix ?? null,
        data.seoKeywords ?? null,
        data.defaultOgImage ?? null,
        data.organizationDescription ?? null,
        data.seoDefaultTitleTemplate ?? null,
        data.seoDefaultDescription ?? null,
        data.seoTwitterSite ?? null,
        data.gscProperty ?? null,
      ],
    );
    return { ok: true };
  });

export const adminSaveSeoPageOverrideFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    path: string;
    title?: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    noindex?: boolean;
    schemaType?: string;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into seo_page_overrides (path, title, description, canonical, og_image, noindex, schema_type, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7, now())
       on conflict (path) do update set
         title = excluded.title,
         description = excluded.description,
         canonical = excluded.canonical,
         og_image = excluded.og_image,
         noindex = excluded.noindex,
         schema_type = excluded.schema_type,
         updated_at = now()`,
      [
        data.path,
        data.title || "",
        data.description || "",
        data.canonical || "",
        data.ogImage || "",
        !!data.noindex,
        data.schemaType || "",
      ],
    );
    return { ok: true };
  });

export const pingSitemapFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const origin =
      process.env.SITE_URL || process.env.BETTER_AUTH_URL || "https://www.ledgerlinepress.com";
    const sitemapUrl = `${String(origin).replace(/\/$/, "")}/sitemap.xml`;
    const results: string[] = [];
    // Google deprecated ping; still attempt for legacy tools + Bing
    for (const u of [
      `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`,
      `https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`,
    ]) {
      try {
        const res = await fetch(u, { method: "GET" });
        results.push(`${u.split("?")[0]} → ${res.status}`);
      } catch (e: any) {
        results.push(`fail: ${e?.message || e}`);
      }
    }
    await q(`update site_settings set seo_last_sitemap_ping_at = now()`).catch(() => null);
    return {
      ok: true,
      sitemapUrl,
      results,
      note: "Primary discovery path: Search Console → Sitemaps. Pings are optional helpers.",
    };
  });

export const adminLogCrawlIssueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { path: string; issueType: string; detail?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into seo_crawl_issues (id, path, issue_type, detail) values ($1,$2,$3,$4)`,
      [crypto.randomUUID(), data.path, data.issueType, data.detail || ""],
    );
    return { ok: true };
  });

export const adminSaveBacklinkNoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sourceUrl: string; targetUrl?: string; note?: string; status?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into seo_backlink_notes (id, source_url, target_url, note, status)
       values ($1,$2,$3,$4,$5)`,
      [
        crypto.randomUUID(),
        data.sourceUrl,
        data.targetUrl || "",
        data.note || "",
        data.status || "prospect",
      ],
    );
    return { ok: true };
  });

export const adminSetVerificationRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    featureKey: string;
    verificationRequired: boolean;
    methods?: string[];
    label?: string;
    enabled?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into service_verification_rules (feature_key, verification_required, methods, label, enabled)
       values ($1,$2,$3,$4,$5)
       on conflict (feature_key) do update set
         verification_required = excluded.verification_required,
         methods = excluded.methods,
         label = coalesce(nullif(excluded.label,''), service_verification_rules.label),
         enabled = excluded.enabled`,
      [
        data.featureKey,
        data.verificationRequired,
        JSON.stringify(data.methods || ["email"]),
        data.label || "",
        data.enabled !== false,
      ],
    );
    return { ok: true };
  });

/**
 * Admin-configured social network credentials for optional publishing.
 * Secrets stay server-side; public UI only sees which networks are configured.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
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

const STAFF = new Set(["admin", "super_admin", "editor"]);

async function requireStaff(context: any) {
  const userId = text(context?.userId || context?.user?.id);
  if (!userId) throw new Error("Sign in required");
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
  return userId;
}

export async function ensureSocialCredentialsSchema() {
  await q(`
    create table if not exists social_network_credentials (
      id int primary key default 1,
      site_url text not null default '',
      default_og_image text not null default '/og.jpg',
      twitter_enabled boolean not null default false,
      twitter_bearer_token text not null default '',
      twitter_api_key text not null default '',
      twitter_api_secret text not null default '',
      twitter_access_token text not null default '',
      twitter_access_secret text not null default '',
      facebook_enabled boolean not null default false,
      facebook_page_id text not null default '',
      facebook_page_token text not null default '',
      linkedin_enabled boolean not null default false,
      linkedin_access_token text not null default '',
      linkedin_org_id text not null default '',
      updated_at timestamptz not null default now(),
      updated_by text
    )
  `).catch(() => null);
  await q(`insert into social_network_credentials (id) values (1) on conflict (id) do nothing`).catch(() => null);
  await q(`
    create table if not exists social_publish_log (
      id text primary key,
      network text not null,
      content_type text not null default '',
      content_id text not null default '',
      caption text not null default '',
      status text not null default 'pending',
      remote_id text not null default '',
      error_detail text not null default '',
      actor_id text,
      created_at timestamptz not null default now()
    )
  `).catch(() => null);
}

export type SocialCredentialsPublic = {
  siteUrl: string;
  defaultOgImage: string;
  twitterConfigured: boolean;
  twitterEnabled: boolean;
  facebookConfigured: boolean;
  facebookEnabled: boolean;
  linkedinConfigured: boolean;
  linkedinEnabled: boolean;
};

export type SocialCredentialsAdmin = SocialCredentialsPublic & {
  twitterBearerToken: string;
  twitterApiKey: string;
  twitterApiSecret: string;
  twitterAccessToken: string;
  twitterAccessSecret: string;
  facebookPageId: string;
  facebookPageToken: string;
  linkedinAccessToken: string;
  linkedinOrgId: string;
};

function mask(s: string) {
  const t = text(s);
  if (t.length < 8) return t ? "••••" : "";
  return t.slice(0, 4) + "••••" + t.slice(-4);
}

export async function getSocialCredentialsAdmin(context: any): Promise<SocialCredentialsAdmin> {
  await requireStaff(context);
  await ensureSocialCredentialsSchema();
  const rows = await q(`select * from social_network_credentials where id = 1`);
  const r = rows[0] || {};
  return {
    siteUrl: text(r.site_url),
    defaultOgImage: text(r.default_og_image) || "/og.jpg",
    twitterEnabled: flag(r.twitter_enabled),
    twitterConfigured: Boolean(text(r.twitter_bearer_token) || text(r.twitter_access_token)),
    twitterBearerToken: mask(text(r.twitter_bearer_token)),
    twitterApiKey: mask(text(r.twitter_api_key)),
    twitterApiSecret: mask(text(r.twitter_api_secret)),
    twitterAccessToken: mask(text(r.twitter_access_token)),
    twitterAccessSecret: mask(text(r.twitter_access_secret)),
    facebookEnabled: flag(r.facebook_enabled),
    facebookConfigured: Boolean(text(r.facebook_page_token) && text(r.facebook_page_id)),
    facebookPageId: text(r.facebook_page_id),
    facebookPageToken: mask(text(r.facebook_page_token)),
    linkedinEnabled: flag(r.linkedin_enabled),
    linkedinConfigured: Boolean(text(r.linkedin_access_token)),
    linkedinAccessToken: mask(text(r.linkedin_access_token)),
    linkedinOrgId: text(r.linkedin_org_id),
  };
}

export async function getSocialCredentialsPublic(): Promise<SocialCredentialsPublic> {
  try {
    await ensureSocialCredentialsSchema();
    const rows = await q(`select * from social_network_credentials where id = 1`);
    const r = rows[0] || {};
    return {
      siteUrl: text(r.site_url),
      defaultOgImage: text(r.default_og_image) || "/og.jpg",
      twitterEnabled: flag(r.twitter_enabled),
      twitterConfigured: Boolean(text(r.twitter_bearer_token) || text(r.twitter_access_token)),
      facebookEnabled: flag(r.facebook_enabled),
      facebookConfigured: Boolean(text(r.facebook_page_token) && text(r.facebook_page_id)),
      linkedinEnabled: flag(r.linkedin_enabled),
      linkedinConfigured: Boolean(text(r.linkedin_access_token)),
    };
  } catch {
    return {
      siteUrl: "",
      defaultOgImage: "/og.jpg",
      twitterEnabled: false,
      twitterConfigured: false,
      facebookEnabled: false,
      facebookConfigured: false,
      linkedinEnabled: false,
      linkedinConfigured: false,
    };
  }
}

/** Save credentials. Empty string fields leave existing secrets unchanged. */
export async function saveSocialCredentials(data: Record<string, any>, context: any) {
  const userId = await requireStaff(context);
  await ensureSocialCredentialsSchema();
  const cur = (await q(`select * from social_network_credentials where id = 1`))[0] || {};

  const keepOrSet = (incoming: unknown, existing: unknown) => {
    const v = text(incoming);
    if (!v || v.includes("••••")) return text(existing);
    return v;
  };

  await q(
    `update social_network_credentials set
      site_url = coalesce(nullif($1,''), site_url),
      default_og_image = coalesce(nullif($2,''), default_og_image),
      twitter_enabled = coalesce($3, twitter_enabled),
      twitter_bearer_token = $4,
      twitter_api_key = $5,
      twitter_api_secret = $6,
      twitter_access_token = $7,
      twitter_access_secret = $8,
      facebook_enabled = coalesce($9, facebook_enabled),
      facebook_page_id = coalesce(nullif($10,''), facebook_page_id),
      facebook_page_token = $11,
      linkedin_enabled = coalesce($12, linkedin_enabled),
      linkedin_access_token = $13,
      linkedin_org_id = coalesce(nullif($14,''), linkedin_org_id),
      updated_at = now(),
      updated_by = $15
    where id = 1`,
    [
      text(data.siteUrl),
      text(data.defaultOgImage),
      data.twitterEnabled == null ? null : !!data.twitterEnabled,
      keepOrSet(data.twitterBearerToken, cur.twitter_bearer_token),
      keepOrSet(data.twitterApiKey, cur.twitter_api_key),
      keepOrSet(data.twitterApiSecret, cur.twitter_api_secret),
      keepOrSet(data.twitterAccessToken, cur.twitter_access_token),
      keepOrSet(data.twitterAccessSecret, cur.twitter_access_secret),
      data.facebookEnabled == null ? null : !!data.facebookEnabled,
      text(data.facebookPageId),
      keepOrSet(data.facebookPageToken, cur.facebook_page_token),
      data.linkedinEnabled == null ? null : !!data.linkedinEnabled,
      keepOrSet(data.linkedinAccessToken, cur.linkedin_access_token),
      text(data.linkedinOrgId),
      userId,
    ],
  );
  return { ok: true };
}

async function loadRawCreds() {
  await ensureSocialCredentialsSchema();
  return (await q(`select * from social_network_credentials where id = 1`))[0] || {};
}

/**
 * Attempt real publish when credentials + enable flags are set.
 * Returns honest status — never claims success without API response.
 */
export async function publishToSocialNetwork(
  input: {
    network: "facebook" | "x" | "linkedin";
    caption: string;
    linkUrl?: string;
    imageUrl?: string;
    contentType?: string;
    contentId?: string;
  },
  context: any,
) {
  const userId = await requireStaff(context);
  const creds = await loadRawCreds();
  const caption = text(input.caption).slice(0, 2000);
  const link = text(input.linkUrl);
  const logId = id();

  if (input.network === "facebook") {
    if (!flag(creds.facebook_enabled) || !text(creds.facebook_page_token) || !text(creds.facebook_page_id)) {
      await q(
        `insert into social_publish_log (id, network, content_type, content_id, caption, status, error_detail, actor_id)
         values ($1,'facebook',$2,$3,$4,'failed',$5,$6)`,
        [logId, text(input.contentType), text(input.contentId), caption, "Facebook not configured or disabled in admin", userId],
      );
      return { ok: false, published: false, error: "Facebook Page ID and Page access token must be configured and enabled in admin." };
    }
    try {
      const pageId = text(creds.facebook_page_id);
      const token = text(creds.facebook_page_token);
      const body: Record<string, string> = { message: caption, access_token: token };
      if (link) body.link = link;
      const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/feed`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(body),
      });
      const json: any = await res.json().catch(() => ({}));
      if (!res.ok || json.error) {
        const err = text(json?.error?.message || res.statusText);
        await q(
          `insert into social_publish_log (id, network, content_type, content_id, caption, status, error_detail, actor_id)
           values ($1,'facebook',$2,$3,$4,'failed',$5,$6)`,
          [logId, text(input.contentType), text(input.contentId), caption, err.slice(0, 400), userId],
        );
        return { ok: false, published: false, error: err };
      }
      await q(
        `insert into social_publish_log (id, network, content_type, content_id, caption, status, remote_id, actor_id)
         values ($1,'facebook',$2,$3,$4,'completed',$5,$6)`,
        [logId, text(input.contentType), text(input.contentId), caption, text(json.id), userId],
      );
      return { ok: true, published: true, remoteId: text(json.id) };
    } catch (e) {
      const err = e instanceof Error ? e.message : "Facebook request failed";
      await q(
        `insert into social_publish_log (id, network, content_type, content_id, caption, status, error_detail, actor_id)
         values ($1,'facebook',$2,$3,$4,'failed',$5,$6)`,
        [logId, text(input.contentType), text(input.contentId), caption, err.slice(0, 400), userId],
      );
      return { ok: false, published: false, error: err };
    }
  }

  if (input.network === "x") {
    const bearer = text(creds.twitter_bearer_token);
    if (!flag(creds.twitter_enabled) || !bearer) {
      return {
        ok: false,
        published: false,
        error: "X (Twitter) bearer token must be configured and enabled in admin. User-context posting may require OAuth 1.0a access tokens.",
      };
    }
    try {
      const res = await fetch("https://api.twitter.com/2/tweets", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${bearer}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: (caption + (link ? ` ${link}` : "")).slice(0, 280) }),
      });
      const json: any = await res.json().catch(() => ({}));
      if (!res.ok || json.errors) {
        const err = text(json?.detail || json?.errors?.[0]?.message || res.statusText);
        await q(
          `insert into social_publish_log (id, network, content_type, content_id, caption, status, error_detail, actor_id)
           values ($1,'x',$2,$3,$4,'failed',$5,$6)`,
          [logId, text(input.contentType), text(input.contentId), caption, err.slice(0, 400), userId],
        );
        return { ok: false, published: false, error: err };
      }
      const remoteId = text(json?.data?.id);
      await q(
        `insert into social_publish_log (id, network, content_type, content_id, caption, status, remote_id, actor_id)
         values ($1,'x',$2,$3,$4,'completed',$5,$6)`,
        [logId, text(input.contentType), text(input.contentId), caption, remoteId, userId],
      );
      return { ok: true, published: true, remoteId };
    } catch (e) {
      const err = e instanceof Error ? e.message : "X request failed";
      return { ok: false, published: false, error: err };
    }
  }

  if (input.network === "linkedin") {
    if (!flag(creds.linkedin_enabled) || !text(creds.linkedin_access_token)) {
      return { ok: false, published: false, error: "LinkedIn access token must be configured and enabled in admin." };
    }
    // LinkedIn UGC posts require organization URN — document requirement honestly
    if (!text(creds.linkedin_org_id)) {
      return {
        ok: false,
        published: false,
        error: "LinkedIn organization ID (URN) is required for page posts. Add it in admin Social credentials.",
      };
    }
    try {
      const token = text(creds.linkedin_access_token);
      const org = text(creds.linkedin_org_id);
      const author = org.startsWith("urn:") ? org : `urn:li:organization:${org}`;
      const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: caption },
              shareMediaCategory: link ? "ARTICLE" : "NONE",
              ...(link
                ? {
                    media: [
                      {
                        status: "READY",
                        originalUrl: link,
                        title: { text: caption.slice(0, 200) },
                      },
                    ],
                  }
                : {}),
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      });
      const json: any = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = text(json?.message || res.statusText);
        await q(
          `insert into social_publish_log (id, network, content_type, content_id, caption, status, error_detail, actor_id)
           values ($1,'linkedin',$2,$3,$4,'failed',$5,$6)`,
          [logId, text(input.contentType), text(input.contentId), caption, err.slice(0, 400), userId],
        );
        return { ok: false, published: false, error: err };
      }
      await q(
        `insert into social_publish_log (id, network, content_type, content_id, caption, status, remote_id, actor_id)
         values ($1,'linkedin',$2,$3,$4,'completed',$5,$6)`,
        [logId, text(input.contentType), text(input.contentId), caption, text(json.id), userId],
      );
      return { ok: true, published: true, remoteId: text(json.id) };
    } catch (e) {
      const err = e instanceof Error ? e.message : "LinkedIn request failed";
      return { ok: false, published: false, error: err };
    }
  }

  return { ok: false, published: false, error: "Unknown network" };
}

export async function listSocialPublishLog(context: any, limit = 30) {
  await requireStaff(context);
  await ensureSocialCredentialsSchema();
  return q(`select * from social_publish_log order by created_at desc limit $1`, [Math.min(limit, 100)]).catch(() => []);
}

/** Absolute URL helper for Open Graph (uses admin site_url when set) */
export async function resolvePublicOrigin(): Promise<string> {
  try {
    const pub = await getSocialCredentialsPublic();
    if (pub.siteUrl) return pub.siteUrl.replace(/\/$/, "");
  } catch {
    /* */
  }
  if (typeof process !== "undefined") {
    const env = process.env.BETTER_AUTH_URL || process.env.SITE_URL || process.env.PUBLIC_SITE_URL || "";
    if (env) return env.replace(/\/$/, "");
  }
  return "";
}

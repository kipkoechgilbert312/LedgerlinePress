/**
 * User search, admin messaging (LedgerlinePress labels), ban, password reset resend, site location.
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

const STAFF_ROLES = new Set([
  "admin",
  "super_admin",
  "editor",
  "support",
  "technical",
  "accountant",
  "marketer",
]);

function isStaffRole(role: string) {
  return STAFF_ROLES.has(role);
}

/** Public-facing sender label — never includes phone numbers */
export function buildSenderLabel(profile: {
  role?: string;
  display_name?: string;
  public_email?: string;
  email?: string;
}): { label: string; email: string } {
  const role = profile.role || "admin";
  const name = (profile.display_name || "").trim();
  const email = (profile.public_email || profile.email || "desk@ledgerlinepress.com").trim();
  const brand = "LedgerlinePress";
  if (role === "super_admin" || role === "admin") {
    return {
      label: name ? `${name} · ${brand} Admin` : `${brand} Admin`,
      email,
    };
  }
  if (role === "support") {
    return {
      label: name ? `${name} · ${brand} Customer Care` : `${brand} Customer Care`,
      email,
    };
  }
  if (role === "editor") {
    return {
      label: name ? `${name} · ${brand} Editor` : `${brand} Editor`,
      email,
    };
  }
  if (role === "technical") {
    return {
      label: name ? `${name} · ${brand} Technical` : `${brand} Technical`,
      email,
    };
  }
  if (role === "accountant" || role === "marketer") {
    return {
      label: name ? `${name} · ${brand}` : brand,
      email,
    };
  }
  return { label: brand, email };
}

async function requireStaff(userId: string) {
  const p = await q1(
    `select role, display_name, public_email from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  );
  if (!p || !isStaffRole(p.role)) throw new Error("Staff access required.");
  return p;
}

// ─── Search ─────────────────────────────────────────────────────────────────

export const searchUsersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { q: string; limit?: number }) => d)
  .handler(async ({ data, context }) => {
    const actorId = (context as any)?.user?.id;
    if (!actorId) throw new Error("Sign in required");
    const actor = await q1(
      `select role from profiles where user_id = $1 or id = $1 limit 1`,
      [actorId],
    );
    const staff = actor && isStaffRole(actor.role);
    const settings = await q1(`select public_user_search_enabled from site_settings limit 1`).catch(
      () => null,
    );
    if (!staff && settings?.public_user_search_enabled === false) {
      throw new Error("User search is not available.");
    }
    if (!staff && !settings?.public_user_search_enabled) {
      // default: only staff unless admin enabled public search
      throw new Error("User search is limited to staff. Sign in as staff or enable public search.");
    }

    const term = (data.q || "").trim();
    if (term.length < 2) return { users: [], staffView: staff };
    const like = `%${term.replace(/%/g, "")}%`;
    const limit = Math.min(50, data.limit || 25);

    if (staff) {
      // Full admin view
      const users = await q(
        `select user_id, id, handle, display_name, role, status, email, phone,
                banned, ban_reason, account_type, onboarding_intent, email_verified,
                admin_verified, created_at, short_bio, avatar_url
         from profiles
         where handle ilike $1
            or display_name ilike $1
            or coalesce(email,'') ilike $1
            or coalesce(phone,'') ilike $1
            or coalesce(user_id,'') ilike $1
         order by created_at desc nulls last
         limit $2`,
        [like, limit],
      ).catch(async () => {
        // schemas without email on profiles
        return q(
          `select user_id, id, handle, display_name, role, status, banned, created_at
           from profiles
           where handle ilike $1 or display_name ilike $1
           limit $2`,
          [like, limit],
        );
      });
      return { users, staffView: true };
    }

    // Public / limited: no email, phone, ban details
    const users = await q(
      `select handle, display_name, role, avatar_url, short_bio
       from profiles
       where (banned is not true)
         and (handle ilike $1 or display_name ilike $1)
       order by handle
       limit $2`,
      [like, limit],
    );
    return { users, staffView: false };
  });

export const adminGetUserDetailFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff((context as any)?.user?.id);
    const user = await q1(
      `select * from profiles where user_id = $1 or id = $1 or handle = $1 limit 1`,
      [data.userId],
    );
    if (!user) throw new Error("User not found");
    // strip nothing for admin — full profile
    const caps = await q(
      `select capability from staff_capabilities where user_id = $1`,
      [user.user_id || user.id],
    ).catch(() => []);
    return {
      user,
      capabilities: caps.map((c: any) => c.capability),
    };
  });

export const adminListUsersByRoleFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { audience?: string; limit?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    await requireStaff((context as any)?.user?.id);
    const limit = Math.min(200, data?.limit || 100);
    const audience = data?.audience || "all";
    let where = "true";
    if (audience === "authors") where = `role in ('author','editor')`;
    else if (audience === "employers")
      where = `account_type = 'employer' or role = 'employer'`;
    else if (audience === "editors") where = `role = 'editor'`;
    else if (audience === "subscribers") where = `role = 'subscriber'`;
    else if (audience === "staff")
      where = `role in ('admin','super_admin','editor','support','technical','accountant','marketer')`;
    else if (audience === "feed_users")
      where = `onboarding_intent in ('read','sell') or account_type = 'reader'`;
    else if (audience === "banned") where = `banned = true`;

    const users = await q(
      `select user_id, id, handle, display_name, role, status, email, phone, banned,
              account_type, onboarding_intent, created_at
       from profiles
       where ${where}
       order by created_at desc nulls last
       limit $1`,
      [limit],
    ).catch(() => []);
    return { users, audience };
  });

// ─── Ban / block ────────────────────────────────────────────────────────────

export const adminBanUserFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; banned: boolean; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff((context as any)?.user?.id);
    await q(
      `update profiles set
        banned = $2,
        ban_reason = coalesce($3, ban_reason),
        banned_at = case when $2 then now() else null end,
        status = case when $2 then 'banned' else coalesce(nullif(status,'banned'), 'active') end
       where user_id = $1 or id = $1`,
      [data.userId, data.banned, data.reason ?? null],
    );
    return { ok: true, banned: data.banned };
  });

// ─── Password reset resend ──────────────────────────────────────────────────

export const adminResendPasswordResetFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId?: string; email?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff((context as any)?.user?.id);
    let email = data.email || "";
    let userId = data.userId || "";
    if (userId && !email) {
      const p = await q1(
        `select email, user_id from profiles where user_id = $1 or id = $1 limit 1`,
        [userId],
      );
      email = p?.email || "";
      userId = p?.user_id || userId;
    }
    if (!email) throw new Error("Email required to send reset.");
    const token = randomBytes(24).toString("hex");
    // Store token if table exists; otherwise return path for manual send
    await q(
      `insert into verification_tokens (id, user_id, channel, token, destination, expires_at)
       values ($1,$2,'email',$3,$4, now() + interval '2 hours')`,
      [crypto.randomUUID(), userId || email, token, email],
    ).catch(() => null);
    const resetPath = `/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
    return {
      ok: true,
      email,
      resetPath,
      message: `Reset link prepared for ${email}. Configure mail to deliver automatically, or share the secure link from Desk.`,
      // token only returned to staff for operational resend when SMTP not wired
      token,
    };
  });

// ─── Messaging ──────────────────────────────────────────────────────────────

export const adminSendMessageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    audience: string; // one | all | authors | employers | editors | subscribers | feed_users | staff
    targetUserId?: string;
    subject?: string;
    body: string;
    confirmAudience?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const actorId = (context as any)?.user?.id;
    const actor = await requireStaff(actorId);
    const actorEmail = (context as any)?.user?.email || "";
    const sender = buildSenderLabel({
      role: actor.role,
      display_name: actor.display_name,
      public_email: actor.public_email,
      email: actorEmail,
    });

    // Require explicit confirm for mass audiences
    const mass = ["all", "authors", "employers", "editors", "subscribers", "feed_users", "staff"];
    if (mass.includes(data.audience) && !data.confirmAudience) {
      return {
        ok: false,
        needsConfirm: true,
        audience: data.audience,
        prompt: `Send this message to all “${data.audience}”? Confirm to continue.`,
        senderLabel: sender.label,
      };
    }

    if (data.audience === "one") {
      if (!data.targetUserId) throw new Error("Select a user.");
      const id = crypto.randomUUID();
      await q(
        `insert into admin_outbound_messages
         (id, sender_id, sender_label, sender_email, audience, target_user_id, subject, body)
         values ($1,$2,$3,$4,'one',$5,$6,$7)`,
        [
          id,
          actorId,
          sender.label,
          sender.email,
          data.targetUserId,
          data.subject || "",
          data.body,
        ],
      );
      // Also drop into in-app messages if table exists
      try {
        const threadId = crypto.randomUUID();
        await q(`insert into message_threads (id, subject, created_by) values ($1,$2,$3)`, [
          threadId,
          data.subject || sender.label,
          actorId,
        ]);
        await q(`insert into message_participants (thread_id, user_id) values ($1,$2), ($1,$3)`, [
          threadId,
          actorId,
          data.targetUserId,
        ]);
        await q(
          `insert into in_app_messages (id, thread_id, sender_id, body, channel, status)
           values ($1,$2,$3,$4,'in_app','sent')`,
          [
            crypto.randomUUID(),
            threadId,
            actorId,
            `From: ${sender.label} <${sender.email}>\n\n${data.body}`,
          ],
        );
      } catch {
        /* optional */
      }
      return { ok: true, senderLabel: sender.label, count: 1 };
    }

    // Resolve audience user ids
    const list = await adminListUsersByRoleFn({ data: { audience: data.audience, limit: 500 } });
    const targets = (list.users || [])
      .map((u: any) => u.user_id || u.id)
      .filter(Boolean);
    const batchId = crypto.randomUUID();
    await q(
      `insert into admin_outbound_messages
       (id, sender_id, sender_label, sender_email, audience, target_user_id, subject, body)
       values ($1,$2,$3,$4,$5,'',$6,$7)`,
      [
        batchId,
        actorId,
        sender.label,
        sender.email,
        data.audience,
        data.subject || "",
        data.body,
      ],
    );
    return {
      ok: true,
      senderLabel: sender.label,
      count: targets.length,
      message: `Queued message from ${sender.label} to ${targets.length} ${data.audience} user(s).`,
    };
  });

// ─── Site location / contact chrome ─────────────────────────────────────────

export const getSiteLocationFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const s = await q1(
      `select contact_email, contact_phone, contact_address, contact_map_embed_url,
              contact_map_lat, contact_map_lng, contact_hours, site_name, site_public_url
       from site_settings limit 1`,
    );
    return {
      email: s?.contact_email || "",
      phone: s?.contact_phone || "",
      address: s?.contact_address || "",
      mapEmbedUrl: s?.contact_map_embed_url || "",
      lat: s?.contact_map_lat || "",
      lng: s?.contact_map_lng || "",
      hours: s?.contact_hours || "",
      siteName: s?.site_name || "LedgerlinePress",
      siteUrl: s?.site_public_url || "https://www.ledgerlinepress.com",
    };
  } catch {
    return {
      email: "",
      phone: "",
      address: "",
      mapEmbedUrl: "",
      lat: "",
      lng: "",
      hours: "",
      siteName: "LedgerlinePress",
      siteUrl: "https://www.ledgerlinepress.com",
    };
  }
});

export const adminSaveSiteLocationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    email?: string;
    phone?: string;
    address?: string;
    mapEmbedUrl?: string;
    lat?: string;
    lng?: string;
    hours?: string;
    publicUserSearchEnabled?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff((context as any)?.user?.id);
    await q(
      `update site_settings set
        contact_email = coalesce($1, contact_email),
        contact_phone = coalesce($2, contact_phone),
        contact_address = coalesce($3, contact_address),
        contact_map_embed_url = coalesce($4, contact_map_embed_url),
        contact_map_lat = coalesce($5, contact_map_lat),
        contact_map_lng = coalesce($6, contact_map_lng),
        contact_hours = coalesce($7, contact_hours),
        public_user_search_enabled = coalesce($8, public_user_search_enabled)`,
      [
        data.email ?? null,
        data.phone ?? null,
        data.address ?? null,
        data.mapEmbedUrl ?? null,
        data.lat ?? null,
        data.lng ?? null,
        data.hours ?? null,
        data.publicUserSearchEnabled ?? null,
      ],
    );
    return { ok: true };
  });

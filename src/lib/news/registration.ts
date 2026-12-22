/**
 * Registration verification (email / SMS OTP / captcha), profile completion gate,
 * auto or admin approval, welcome emails, follows.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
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
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

export function isStrongPassword(pw: string): { ok: boolean; message: string } {
  if (pw.length < 10) return { ok: false, message: "Password must be at least 10 characters." };
  if (!/[a-z]/.test(pw)) return { ok: false, message: "Include a lowercase letter." };
  if (!/[A-Z]/.test(pw)) return { ok: false, message: "Include an uppercase letter." };
  if (!/[0-9]/.test(pw)) return { ok: false, message: "Include a number." };
  if (!/[^A-Za-z0-9]/.test(pw)) return { ok: false, message: "Include a special character." };
  return { ok: true, message: "OK" };
}

export async function getRegistrationSettings() {
  const sql = await getSql();
  const rows = await sql`
    select
      require_email_verification, require_phone_otp, require_captcha,
      captcha_provider, captcha_site_key, captcha_secret_key,
      sms_otp_enabled, sms_api_url, sms_api_key, sms_sender_id,
      profile_auto_approve, min_author_age, strong_password_required,
      in_article_ads_enabled, in_article_ads_every_n_blocks,
      smtp_host, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  return {
    requireEmailVerification: r.require_email_verification === undefined || r.require_email_verification === null ? true : flag(r.require_email_verification),
    requirePhoneOtp: flag(r.require_phone_otp),
    requireCaptcha: r.require_captcha === undefined || r.require_captcha === null ? true : flag(r.require_captcha),
    captchaProvider: text(r.captcha_provider) || "turnstile",
    captchaSiteKey: text(r.captcha_site_key),
    captchaSecretSet: Boolean(text(r.captcha_secret_key)),
    smsOtpEnabled: flag(r.sms_otp_enabled),
    smsApiUrl: text(r.sms_api_url),
    smsSenderId: text(r.sms_sender_id),
    profileAutoApprove: flag(r.profile_auto_approve),
    minAuthorAge: num(r.min_author_age) || 18,
    strongPasswordRequired: r.strong_password_required === undefined || r.strong_password_required === null ? true : flag(r.strong_password_required),
    inArticleAdsEnabled: r.in_article_ads_enabled === undefined || r.in_article_ads_enabled === null ? true : flag(r.in_article_ads_enabled),
    inArticleAdsEveryNBlocks: Math.max(1, num(r.in_article_ads_every_n_blocks) || 3),
    siteLoginUrl: (typeof process !== "undefined" && process.env.BETTER_AUTH_URL) || "",
  };
}

// Web Crypto, so the browser bundle never evaluates node:crypto.
function toHexString(bytes: Uint8Array) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashCode(code: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
  return toHexString(new Uint8Array(digest));
}

/** Uniform six-digit code (rejection sampling avoids modulo bias). */
function sixDigitCode() {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / 900000) * 900000;
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return String(100000 + (buf[0] % 900000));
}

export async function issueOtp(channel: "email" | "sms", destination: string, purpose = "verify"): Promise<{ ok: boolean; detail: string }> {
  const sql = await getSql();
  const code = sixDigitCode();
  const id = crypto.randomUUID();
  const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await sql`
    insert into otp_codes (id, channel, destination, code_hash, purpose, expires_at)
    values (${id}, ${channel}, ${destination.toLowerCase()}, ${await hashCode(code)}, ${purpose}, ${expires})
  `;
  if (channel === "email") {
    try {
      await sendPlainEmail(destination, "Your LedgerlinePress verification code", `Your verification code is ${code}. It expires in 15 minutes.`);
      return { ok: true, detail: "Code sent by email." };
    } catch (e) {
      return { ok: false, detail: e instanceof Error ? e.message : "Email failed" };
    }
  }
  // SMS via admin-configured HTTP API
  const settings = await getRegistrationSettings();
  if (!settings.smsOtpEnabled || !settings.smsApiUrl) {
    return { ok: false, detail: "SMS OTP is not configured by LedgerlinePress." };
  }
  try {
    const sql2 = await getSql();
    const keys = await sql2`select sms_api_key from site_settings where id = 1`;
    const apiKey = text(keys[0]?.sms_api_key);
    await fetch(settings.smsApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        to: destination,
        from: settings.smsSenderId,
        message: `LedgerlinePress code: ${code}`,
      }),
    });
    return { ok: true, detail: "Code sent by SMS." };
  } catch (e) {
    return { ok: false, detail: e instanceof Error ? e.message : "SMS failed" };
  }
}

export async function verifyOtp(destination: string, code: string, purpose = "verify"): Promise<boolean> {
  const sql = await getSql();
  const rows = await sql`
    select id, code_hash, attempts, expires_at from otp_codes
    where destination = ${destination.toLowerCase()} and purpose = ${purpose} and consumed_at is null
    order by created_at desc limit 1
  `;
  if (!rows[0]) return false;
  if (new Date(String(rows[0].expires_at)).getTime() < Date.now()) return false;
  if (num(rows[0].attempts) >= 5) return false;
  await sql`update otp_codes set attempts = attempts + 1 where id = ${text(rows[0].id)}`;
  if (text(rows[0].code_hash) !== (await hashCode(code.trim()))) return false;
  await sql`update otp_codes set consumed_at = now() where id = ${text(rows[0].id)}`;
  return true;
}

async function sendPlainEmail(to: string, subject: string, body: string) {
  const sql = await getSql();
  const rows = await sql`
    select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  if (!text(r.smtp_host) || !text(r.smtp_from_email)) throw new Error("SMTP not configured.");
  const nodemailer = await import("nodemailer").catch(() => null);
  if (!nodemailer) throw new Error("nodemailer not installed.");
  const transport = nodemailer.createTransport({
    host: text(r.smtp_host),
    port: num(r.smtp_port) || 587,
    secure: flag(r.smtp_secure),
    auth: text(r.smtp_user) ? { user: text(r.smtp_user), pass: text(r.smtp_password) } : undefined,
  });
  await transport.sendMail({
    from: `"${text(r.smtp_from_name) || "LedgerlinePress"}" <${text(r.smtp_from_email)}>`,
    to,
    subject,
    text: body,
  });
}

export async function sendWelcomeEmail(email: string, name: string) {
  const settings = await getRegistrationSettings();
  const loginUrl = settings.siteLoginUrl ? `${settings.siteLoginUrl.replace(/\/$/, "")}/login` : "/login";
  const body = `Hello ${name || "there"},

Your LedgerlinePress registration was successful.

Sign in: ${loginUrl}
Use your email (or username / phone once set) and your password.

After you sign in, complete your profile (username, short bio, date of birth). Accounts under ${settings.minAuthorAge} are not allowed. An admin may need to approve your profile before you can publish.

— LedgerlinePress`;
  try {
    await sendPlainEmail(email, "Welcome to LedgerlinePress — registration successful", body);
  } catch (e) {
    console.error("[registration] welcome email", e);
  }
}

export async function getProfileGate(userId: string) {
  const sql = await getSql();
  const rows = await sql`select * from profiles where user_id = ${userId}`;
  if (!rows[0]) {
    return {
      exists: false,
      accountStatus: "pending_profile",
      profileComplete: false,
      canPublish: false,
      needsProfile: true,
      fingerprintEnabled: false,
    };
  }
  const r = rows[0];
  const status = text(r.account_status) || "pending_profile";
  const complete = flag(r.profile_complete);
  return {
    exists: true,
    accountStatus: status,
    profileComplete: complete,
    canPublish: status === "active" && complete,
    needsProfile: !complete || status === "pending_profile",
    handle: text(r.handle),
    displayName: text(r.display_name),
    shortBio: text(r.short_bio),
    dateOfBirth: r.date_of_birth ? text(r.date_of_birth) : "",
    avatarUrl: text(r.avatar_url),
    phone: text(r.phone),
    fingerprintEnabled: flag(r.fingerprint_login_enabled),
    role: text(r.role),
  };
}

export async function completeProfile(userId: string, input: {
  handle: string;
  displayName?: string;
  shortBio: string;
  dateOfBirth: string;
  avatarUrl?: string;
  phone?: string;
}): Promise<{ status: string; message: string }> {
  const sql = await getSql();
  const settings = await getRegistrationSettings();
  const handle = clean(input.handle, 40).toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (handle.length < 3) throw new Error("Username must be at least 3 characters (letters, numbers, underscore).");
  const bio = clean(input.shortBio, 500);
  if (bio.length < 20) throw new Error("Short bio must be at least 20 characters.");
  const dob = input.dateOfBirth;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) throw new Error("Enter a valid date of birth.");
  const birth = new Date(dob + "T00:00:00Z");
  const age = (Date.now() - birth.getTime()) / (365.25 * 86400000);
  if (age < settings.minAuthorAge) throw new Error(`You must be at least ${settings.minAuthorAge} years old.`);

  const clash = await sql`select user_id from profiles where handle = ${handle} and user_id <> ${userId}`;
  if (clash[0]) throw new Error("That username is taken.");

  const auto = settings.profileAutoApprove;
  const nextStatus = auto ? "active" : "pending_review";

  await sql`
    update profiles set
      handle = ${handle},
      display_name = ${clean(input.displayName || handle, 80)},
      short_bio = ${bio},
      bio = ${bio},
      date_of_birth = ${dob},
      avatar_url = ${clean(input.avatarUrl || "", 500)},
      phone = ${clean(input.phone || "", 30)},
      profile_complete = true,
      account_status = ${nextStatus},
      approved_at = ${auto ? new Date().toISOString() : null},
      updated_at = now()
    where user_id = ${userId}
  `;

  if (auto) {
    try {
      const u = await sql`select email from "user" where id = ${userId}`.catch(() => []);
      // better-auth user table may vary
      const emailRows = await sql`select email from users where id = ${userId}`.catch(() => u);
      const email = text(emailRows[0]?.email);
      if (email) {
        await sendPlainEmail(
          email,
          "Your LedgerlinePress profile is approved",
          "Your profile is complete and active. You can start posting from the desk.",
        );
      }
    } catch { /* */ }
  }

  return {
    status: nextStatus,
    message: auto
      ? "Profile saved. Your account is active — you can start posting."
      : "Profile saved. An admin will review your account; you will be notified when you can start posting.",
  };
}

export async function adminSetAccountStatus(adminId: string, userId: string, status: "active" | "rejected" | "suspended") {
  const sql = await getSql();
  await sql`
    update profiles set
      account_status = ${status},
      approved_at = ${status === "active" ? new Date().toISOString() : null},
      approved_by = ${adminId},
      updated_at = now()
    where user_id = ${userId}
  `;
  if (status === "active") {
    try {
      const rows = await sql`select email from users where id = ${userId}`.catch(() => []);
      const email = text(rows[0]?.email);
      if (email) {
        await sendPlainEmail(email, "You can start posting on LedgerlinePress", "An admin approved your profile. Sign in to the desk and start posting.");
      }
    } catch { /* */ }
  }
}

export async function followAuthor(followerId: string, authorId: string) {
  if (followerId === authorId) throw new Error("You cannot follow yourself.");
  const sql = await getSql();
  await sql`
    insert into author_follows (follower_id, author_id)
    values (${followerId}, ${authorId})
    on conflict do nothing
  `;
}

export async function unfollowAuthor(followerId: string, authorId: string) {
  const sql = await getSql();
  await sql`delete from author_follows where follower_id = ${followerId} and author_id = ${authorId}`;
}

export async function followerCount(authorId: string) {
  const sql = await getSql();
  const rows = await sql`select count(*)::int as c from author_follows where author_id = ${authorId}`;
  return num(rows[0]?.c);
}

export async function setFingerprintPreference(userId: string, enabled: boolean) {
  const sql = await getSql();
  await sql`update profiles set fingerprint_login_enabled = ${enabled} where user_id = ${userId}`;
}

// Server functions
export const registrationSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await getRegistrationSettings();
  return {
    ...s,
    // never expose secrets
    captchaSiteKey: s.captchaSiteKey,
  };
});

export const sendOtpFn = createServerFn({ method: "POST" })
  .validator((input: { channel: "email" | "sms"; destination: string }) => input)
  .handler(async ({ data }) => issueOtp(data.channel, data.destination));

export const verifyOtpFn = createServerFn({ method: "POST" })
  .validator((input: { destination: string; code: string }) => input)
  .handler(async ({ data }) => ({ ok: await verifyOtp(data.destination, data.code) }));

export const profileGateFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => getProfileGate((context as any).userId));

export const completeProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    handle: string;
    displayName?: string;
    shortBio: string;
    dateOfBirth: string;
    avatarUrl?: string;
    phone?: string;
  }) => input)
  .handler(async ({ context, data }) => completeProfile((context as any).userId, data));

export const followAuthorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { authorId: string }) => input)
  .handler(async ({ context, data }) => {
    await followAuthor((context as any).userId, data.authorId);
    return { ok: true };
  });

export const unfollowAuthorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { authorId: string }) => input)
  .handler(async ({ context, data }) => {
    await unfollowAuthor((context as any).userId, data.authorId);
    return { ok: true };
  });

export const setFingerprintFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { enabled: boolean }) => input)
  .handler(async ({ context, data }) => {
    await setFingerprintPreference((context as any).userId, data.enabled);
    return { ok: true };
  });

export const checkPasswordStrengthFn = createServerFn({ method: "POST" })
  .validator((input: { password: string }) => input)
  .handler(async ({ data }) => isStrongPassword(data.password));

export const adminAccountStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string; status: "active" | "rejected" | "suspended" }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    await adminSetAccountStatus((context as any).userId, data.userId, data.status);
    return { ok: true };
  });

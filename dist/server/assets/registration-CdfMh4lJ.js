import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/registration.ts?tss-serverfn-split
/**
* Registration verification (email / SMS OTP / captcha), profile completion gate,
* auto or admin approval, welcome emails, follows.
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
function isStrongPassword(pw) {
	if (pw.length < 10) return {
		ok: false,
		message: "Password must be at least 10 characters."
	};
	if (!/[a-z]/.test(pw)) return {
		ok: false,
		message: "Include a lowercase letter."
	};
	if (!/[A-Z]/.test(pw)) return {
		ok: false,
		message: "Include an uppercase letter."
	};
	if (!/[0-9]/.test(pw)) return {
		ok: false,
		message: "Include a number."
	};
	if (!/[^A-Za-z0-9]/.test(pw)) return {
		ok: false,
		message: "Include a special character."
	};
	return {
		ok: true,
		message: "OK"
	};
}
async function getRegistrationSettings() {
	const r = (await (await getSql())`
    select
      require_email_verification, require_phone_otp, require_captcha,
      captcha_provider, captcha_site_key, captcha_secret_key,
      sms_otp_enabled, sms_api_url, sms_api_key, sms_sender_id,
      profile_auto_approve, min_author_age, strong_password_required,
      in_article_ads_enabled, in_article_ads_every_n_blocks,
      smtp_host, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `)[0] || {};
	return {
		requireEmailVerification: r.require_email_verification === void 0 || r.require_email_verification === null ? true : flag(r.require_email_verification),
		requirePhoneOtp: flag(r.require_phone_otp),
		requireCaptcha: r.require_captcha === void 0 || r.require_captcha === null ? true : flag(r.require_captcha),
		captchaProvider: text(r.captcha_provider) || "turnstile",
		captchaSiteKey: text(r.captcha_site_key),
		captchaSecretSet: Boolean(text(r.captcha_secret_key)),
		smsOtpEnabled: flag(r.sms_otp_enabled),
		smsApiUrl: text(r.sms_api_url),
		smsSenderId: text(r.sms_sender_id),
		profileAutoApprove: flag(r.profile_auto_approve),
		minAuthorAge: num(r.min_author_age) || 18,
		strongPasswordRequired: r.strong_password_required === void 0 || r.strong_password_required === null ? true : flag(r.strong_password_required),
		inArticleAdsEnabled: r.in_article_ads_enabled === void 0 || r.in_article_ads_enabled === null ? true : flag(r.in_article_ads_enabled),
		inArticleAdsEveryNBlocks: Math.max(1, num(r.in_article_ads_every_n_blocks) || 3),
		siteLoginUrl: typeof process !== "undefined" && process.env.BETTER_AUTH_URL || ""
	};
}
function toHexString(bytes) {
	return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
async function hashCode(code) {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
	return toHexString(new Uint8Array(digest));
}
/** Uniform six-digit code (rejection sampling avoids modulo bias). */
function sixDigitCode() {
	const buf = /* @__PURE__ */ new Uint32Array(1);
	const limit = Math.floor(4294967296 / 9e5) * 9e5;
	do
		crypto.getRandomValues(buf);
	while (buf[0] >= limit);
	return String(1e5 + buf[0] % 9e5);
}
async function issueOtp(channel, destination, purpose = "verify") {
	const sql = await getSql();
	const code = sixDigitCode();
	const id = crypto.randomUUID();
	const expires = new Date(Date.now() + 9e5).toISOString();
	await sql`
    insert into otp_codes (id, channel, destination, code_hash, purpose, expires_at)
    values (${id}, ${channel}, ${destination.toLowerCase()}, ${await hashCode(code)}, ${purpose}, ${expires})
  `;
	if (channel === "email") try {
		await sendPlainEmail(destination, "Your LedgerlinePress verification code", `Your verification code is ${code}. It expires in 15 minutes.`);
		return {
			ok: true,
			detail: "Code sent by email."
		};
	} catch (e) {
		return {
			ok: false,
			detail: e instanceof Error ? e.message : "Email failed"
		};
	}
	const settings = await getRegistrationSettings();
	if (!settings.smsOtpEnabled || !settings.smsApiUrl) return {
		ok: false,
		detail: "SMS OTP is not configured by LedgerlinePress."
	};
	try {
		const apiKey = text((await (await getSql())`select sms_api_key from site_settings where id = 1`)[0]?.sms_api_key);
		await fetch(settings.smsApiUrl, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				to: destination,
				from: settings.smsSenderId,
				message: `LedgerlinePress code: ${code}`
			})
		});
		return {
			ok: true,
			detail: "Code sent by SMS."
		};
	} catch (e) {
		return {
			ok: false,
			detail: e instanceof Error ? e.message : "SMS failed"
		};
	}
}
async function verifyOtp(destination, code, purpose = "verify") {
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
	if (text(rows[0].code_hash) !== await hashCode(code.trim())) return false;
	await sql`update otp_codes set consumed_at = now() where id = ${text(rows[0].id)}`;
	return true;
}
async function sendPlainEmail(to, subject, body) {
	const r = (await (await getSql())`
    select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `)[0] || {};
	if (!text(r.smtp_host) || !text(r.smtp_from_email)) throw new Error("SMTP not configured.");
	const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default)).catch(() => null);
	if (!nodemailer) throw new Error("nodemailer not installed.");
	await nodemailer.createTransport({
		host: text(r.smtp_host),
		port: num(r.smtp_port) || 587,
		secure: flag(r.smtp_secure),
		auth: text(r.smtp_user) ? {
			user: text(r.smtp_user),
			pass: text(r.smtp_password)
		} : void 0
	}).sendMail({
		from: `"${text(r.smtp_from_name) || "LedgerlinePress"}" <${text(r.smtp_from_email)}>`,
		to,
		subject,
		text: body
	});
}
async function getProfileGate(userId) {
	const rows = await (await getSql())`select * from profiles where user_id = ${userId}`;
	if (!rows[0]) return {
		exists: false,
		accountStatus: "pending_profile",
		profileComplete: false,
		canPublish: false,
		needsProfile: true,
		fingerprintEnabled: false
	};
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
		role: text(r.role)
	};
}
async function completeProfile(userId, input) {
	const sql = await getSql();
	const settings = await getRegistrationSettings();
	const handle = clean(input.handle, 40).toLowerCase().replace(/[^a-z0-9_]/g, "");
	if (handle.length < 3) throw new Error("Username must be at least 3 characters (letters, numbers, underscore).");
	const bio = clean(input.shortBio, 500);
	if (bio.length < 20) throw new Error("Short bio must be at least 20 characters.");
	const dob = input.dateOfBirth;
	if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) throw new Error("Enter a valid date of birth.");
	const birth = /* @__PURE__ */ new Date(dob + "T00:00:00Z");
	if ((Date.now() - birth.getTime()) / 315576e5 < settings.minAuthorAge) throw new Error(`You must be at least ${settings.minAuthorAge} years old.`);
	if ((await sql`select user_id from profiles where handle = ${handle} and user_id <> ${userId}`)[0]) throw new Error("That username is taken.");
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
      approved_at = ${auto ? (/* @__PURE__ */ new Date()).toISOString() : null},
      updated_at = now()
    where user_id = ${userId}
  `;
	if (auto) try {
		const u = await sql`select email from "user" where id = ${userId}`.catch(() => []);
		const email = text((await sql`select email from users where id = ${userId}`.catch(() => u))[0]?.email);
		if (email) await sendPlainEmail(email, "Your LedgerlinePress profile is approved", "Your profile is complete and active. You can start posting from the desk.");
	} catch {}
	return {
		status: nextStatus,
		message: auto ? "Profile saved. Your account is active — you can start posting." : "Profile saved. An admin will review your account; you will be notified when you can start posting."
	};
}
async function adminSetAccountStatus(adminId, userId, status) {
	const sql = await getSql();
	await sql`
    update profiles set
      account_status = ${status},
      approved_at = ${status === "active" ? (/* @__PURE__ */ new Date()).toISOString() : null},
      approved_by = ${adminId},
      updated_at = now()
    where user_id = ${userId}
  `;
	if (status === "active") try {
		const email = text((await sql`select email from users where id = ${userId}`.catch(() => []))[0]?.email);
		if (email) await sendPlainEmail(email, "You can start posting on LedgerlinePress", "An admin approved your profile. Sign in to the desk and start posting.");
	} catch {}
}
async function followAuthor(followerId, authorId) {
	if (followerId === authorId) throw new Error("You cannot follow yourself.");
	await (await getSql())`
    insert into author_follows (follower_id, author_id)
    values (${followerId}, ${authorId})
    on conflict do nothing
  `;
}
async function unfollowAuthor(followerId, authorId) {
	await (await getSql())`delete from author_follows where follower_id = ${followerId} and author_id = ${authorId}`;
}
async function setFingerprintPreference(userId, enabled) {
	await (await getSql())`update profiles set fingerprint_login_enabled = ${enabled} where user_id = ${userId}`;
}
var registrationSettingsFn_createServerFn_handler = createServerRpc({
	id: "5102cb18aa7c7523aea6c1fa831557c76c9f19e7b2c97625e792995e2a9a7e7e",
	name: "registrationSettingsFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => registrationSettingsFn.__executeServer(opts));
var registrationSettingsFn = createServerFn({ method: "GET" }).handler(registrationSettingsFn_createServerFn_handler, async () => {
	const s = await getRegistrationSettings();
	return {
		...s,
		captchaSiteKey: s.captchaSiteKey
	};
});
var sendOtpFn_createServerFn_handler = createServerRpc({
	id: "9fadc39e6aff375b48914e1594603972f23ae0a0cce36d5cf76538021462b506",
	name: "sendOtpFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => sendOtpFn.__executeServer(opts));
var sendOtpFn = createServerFn({ method: "POST" }).validator((input) => input).handler(sendOtpFn_createServerFn_handler, async ({ data }) => issueOtp(data.channel, data.destination));
var verifyOtpFn_createServerFn_handler = createServerRpc({
	id: "94cdf24ed7c3092b28a10355f02d7fa21d5139afb16a2737409e3b197c721640",
	name: "verifyOtpFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => verifyOtpFn.__executeServer(opts));
var verifyOtpFn = createServerFn({ method: "POST" }).validator((input) => input).handler(verifyOtpFn_createServerFn_handler, async ({ data }) => ({ ok: await verifyOtp(data.destination, data.code) }));
var profileGateFn_createServerFn_handler = createServerRpc({
	id: "dccee491130d682b52b6a95d668349d905ae7b1178f52790e05eea1e757f5891",
	name: "profileGateFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => profileGateFn.__executeServer(opts));
var profileGateFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(profileGateFn_createServerFn_handler, async ({ context }) => getProfileGate(context.userId));
var completeProfileFn_createServerFn_handler = createServerRpc({
	id: "4c6fa94d45532d10348468898a4b665dd1b9d22e4ce259561cacfcbd4d0fbe79",
	name: "completeProfileFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => completeProfileFn.__executeServer(opts));
var completeProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(completeProfileFn_createServerFn_handler, async ({ context, data }) => completeProfile(context.userId, data));
var followAuthorFn_createServerFn_handler = createServerRpc({
	id: "5921d6b077ed6bc9bfbdbf9b69c524cba4bb687bb1400265b037df7a273510ba",
	name: "followAuthorFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => followAuthorFn.__executeServer(opts));
var followAuthorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(followAuthorFn_createServerFn_handler, async ({ context, data }) => {
	await followAuthor(context.userId, data.authorId);
	return { ok: true };
});
var unfollowAuthorFn_createServerFn_handler = createServerRpc({
	id: "5ae75a9fa1c4c98c94db54fa6baf8a1e9a56b4674f519727645c3751a16e7149",
	name: "unfollowAuthorFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => unfollowAuthorFn.__executeServer(opts));
var unfollowAuthorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(unfollowAuthorFn_createServerFn_handler, async ({ context, data }) => {
	await unfollowAuthor(context.userId, data.authorId);
	return { ok: true };
});
var setFingerprintFn_createServerFn_handler = createServerRpc({
	id: "9bb68fb3c4869b57991deefc79901437751b973aff9e491a9c97505e7b43711a",
	name: "setFingerprintFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => setFingerprintFn.__executeServer(opts));
var setFingerprintFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setFingerprintFn_createServerFn_handler, async ({ context, data }) => {
	await setFingerprintPreference(context.userId, data.enabled);
	return { ok: true };
});
var checkPasswordStrengthFn_createServerFn_handler = createServerRpc({
	id: "d5ba0f36bc600fe2b30bfd210806f876d642f420e59675209e9e8b660bf4d8ec",
	name: "checkPasswordStrengthFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => checkPasswordStrengthFn.__executeServer(opts));
var checkPasswordStrengthFn = createServerFn({ method: "POST" }).validator((input) => input).handler(checkPasswordStrengthFn_createServerFn_handler, async ({ data }) => isStrongPassword(data.password));
var adminAccountStatusFn_createServerFn_handler = createServerRpc({
	id: "d8ff232667ead5b94fd372f450a87d3ea05a85e98161a1a9756fded61d744826",
	name: "adminAccountStatusFn",
	filename: "src/lib/news/registration.ts"
}, (opts) => adminAccountStatusFn.__executeServer(opts));
var adminAccountStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(adminAccountStatusFn_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	await adminSetAccountStatus(context.userId, data.userId, data.status);
	return { ok: true };
});
//#endregion
export { adminAccountStatusFn_createServerFn_handler, checkPasswordStrengthFn_createServerFn_handler, completeProfileFn_createServerFn_handler, followAuthorFn_createServerFn_handler, profileGateFn_createServerFn_handler, registrationSettingsFn_createServerFn_handler, sendOtpFn_createServerFn_handler, setFingerprintFn_createServerFn_handler, unfollowAuthorFn_createServerFn_handler, verifyOtpFn_createServerFn_handler };

//# sourceMappingURL=registration-CdfMh4lJ.js.map
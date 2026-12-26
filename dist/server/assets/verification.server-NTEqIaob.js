import { a as getSql } from "./db-RUbJNqVS.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/verification.server.ts
/**
* LedgerlinePress identity verification — required for elegant dashboards when enabled.
* Optional small fee set by LedgerlinePress. Admin (staff) approves requests.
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
function id() {
	return randomBytes(12).toString("hex");
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const userId = text(context?.userId);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor",
	"support",
	"moderator"
]);
async function requireStaff(userId) {
	const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
	if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}
async function getSiteActionSettings() {
	try {
		const r = (await q(`select require_sign_in_for_actions, verification_enabled, verification_fee_cents,
              verification_required_for_dashboard, verification_instructions_md, default_avatar_style,
              allow_image_uploads, allow_image_urls, heartbridge_allow_post_images
       from site_settings limit 1`))[0] || {};
		return {
			requireSignInForActions: r.require_sign_in_for_actions == null ? true : flag(r.require_sign_in_for_actions),
			verificationEnabled: r.verification_enabled == null ? true : flag(r.verification_enabled),
			verificationFeeCents: num(r.verification_fee_cents) || 1e4,
			verificationRequiredForDashboard: r.verification_required_for_dashboard == null ? true : flag(r.verification_required_for_dashboard),
			verificationInstructionsMd: text(r.verification_instructions_md),
			defaultAvatarStyle: text(r.default_avatar_style) === "full" ? "full" : "half",
			allowImageUploads: flag(r.allow_image_uploads),
			allowImageUrls: r.allow_image_urls == null ? true : flag(r.allow_image_urls),
			heartbridgeAllowPostImages: flag(r.heartbridge_allow_post_images)
		};
	} catch {
		return {
			requireSignInForActions: true,
			verificationEnabled: true,
			verificationFeeCents: 1e4,
			verificationRequiredForDashboard: true,
			verificationInstructionsMd: "",
			defaultAvatarStyle: "half",
			allowImageUploads: false,
			allowImageUrls: true,
			heartbridgeAllowPostImages: false
		};
	}
}
async function siteActionSettingsFn() {
	return getSiteActionSettings();
}
async function myVerificationStatusFn(opts) {
	const context = opts?.context;
	const userId = requireUser(context);
	const settings = await getSiteActionSettings();
	const p = (await q(`select coalesce(ledgerline_verified, false) as verified,
              ledgerline_verified_at, avatar_url, avatar_style, display_name, handle
       from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0] || {};
	const latest = (await q(`select id, status, payment_status, fee_cents, admin_note, created_at, reviewed_at
       from ledgerline_verification_requests
       where user_id = $1 order by created_at desc limit 1`, [userId]))[0];
	const verified = flag(p.verified);
	const dashboardActive = !settings.verificationRequiredForDashboard || verified || !settings.verificationEnabled;
	return {
		settings,
		verified,
		verifiedAt: text(p.ledgerline_verified_at),
		dashboardActive,
		avatarUrl: text(p.avatar_url),
		avatarStyle: text(p.avatar_style) === "full" ? "full" : settings.defaultAvatarStyle,
		displayName: text(p.display_name),
		handle: text(p.handle),
		latestRequest: latest ? {
			id: text(latest.id),
			status: text(latest.status),
			paymentStatus: text(latest.payment_status),
			feeCents: num(latest.fee_cents),
			adminNote: text(latest.admin_note),
			createdAt: text(latest.created_at)
		} : null
	};
}
async function submitVerificationRequestFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	const settings = await getSiteActionSettings();
	if (!settings.verificationEnabled) throw new Error("Verification is currently disabled by LedgerlinePress.");
	if ((await q(`select id, status from ledgerline_verification_requests
       where user_id = $1 and status = 'pending' limit 1`, [userId]))[0]) throw new Error("You already have a pending verification request.");
	const fee = settings.verificationFeeCents;
	const paymentStatus = fee <= 0 ? "waived" : text(data.paymentRef) ? "pending" : "pending";
	const rid = id();
	await q(`insert into ledgerline_verification_requests
         (id, user_id, full_name, id_document_url, proof_note, fee_cents, payment_status, payment_method, payment_ref, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending')`, [
		rid,
		userId,
		text(data.fullName).slice(0, 120),
		text(data.idDocumentUrl).slice(0, 800),
		text(data.proofNote).slice(0, 1e3),
		fee,
		paymentStatus,
		text(data.paymentMethod).slice(0, 40),
		text(data.paymentRef).slice(0, 120)
	]);
	return {
		id: rid,
		feeCents: fee,
		message: fee > 0 ? `Request submitted. Pay ${(fee / 100).toFixed(0)} KES as set by LedgerlinePress, then wait for review.` : "Request submitted. LedgerlinePress will review shortly."
	};
}
/** Mark verification payment paid (call from STK/Paystack success or staff). */
async function markVerificationPaidFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	const rows = await q(`select user_id, fee_cents from ledgerline_verification_requests where id = $1 limit 1`, [text(data.requestId)]);
	if (!rows[0]) throw new Error("Request not found");
	const owner = text(rows[0].user_id);
	const me = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
	const isStaff = STAFF.has(text(me[0]?.role));
	if (owner !== userId && !isStaff) throw new Error("Not allowed");
	await q(`update ledgerline_verification_requests
       set payment_status = 'paid', payment_method = coalesce(nullif($2,''), payment_method),
           payment_ref = coalesce(nullif($3,''), payment_ref)
       where id = $1`, [
		text(data.requestId),
		text(data.method),
		text(data.ref)
	]);
	await q(`update profiles set verification_paid_at = now() where user_id = $1 or id = $1`, [owner]);
	return { ok: true };
}
async function setMyAvatarStyleFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	const style = data.style === "full" ? "full" : "half";
	await q(`update profiles set avatar_style = $2 where user_id = $1 or id = $1`, [userId, style]);
	return {
		ok: true,
		style
	};
}
async function adminReviewVerificationFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	await requireStaff(userId);
	const rows = await q(`select user_id from ledgerline_verification_requests where id = $1`, [text(data.id)]);
	if (!rows[0]) throw new Error("Not found");
	const target = text(rows[0].user_id);
	const status = data.action === "approve" ? "approved" : "rejected";
	await q(`update ledgerline_verification_requests
       set status = $2, admin_note = $3, reviewed_at = now(), reviewed_by = $4
       where id = $1`, [
		text(data.id),
		status,
		text(data.note).slice(0, 500),
		userId
	]);
	if (data.action === "approve") await q(`update profiles set ledgerline_verified = true, ledgerline_verified_at = now()
         where user_id = $1 or id = $1`, [target]);
	return {
		ok: true,
		status
	};
}
async function adminListVerificationFn(opts) {
	const context = opts?.context;
	await requireStaff(requireUser(context));
	return { pending: (await q(`select v.*, p.display_name, p.handle, p.avatar_url
       from ledgerline_verification_requests v
       left join profiles p on p.user_id = v.user_id or p.id = v.user_id
       where v.status = 'pending'
       order by v.created_at asc limit 80`)).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		fullName: text(r.full_name),
		idDocumentUrl: text(r.id_document_url),
		proofNote: text(r.proof_note),
		feeCents: num(r.fee_cents),
		paymentStatus: text(r.payment_status),
		paymentRef: text(r.payment_ref),
		createdAt: text(r.created_at),
		displayName: text(r.display_name),
		handle: text(r.handle),
		avatarUrl: text(r.avatar_url)
	})) };
}
async function adminSetSiteActionSettingsFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	await requireStaff(requireUser(context));
	await q(`update site_settings set
         require_sign_in_for_actions = coalesce($1, require_sign_in_for_actions),
         verification_enabled = coalesce($2, verification_enabled),
         verification_fee_cents = coalesce($3, verification_fee_cents),
         verification_required_for_dashboard = coalesce($4, verification_required_for_dashboard),
         verification_instructions_md = coalesce($5, verification_instructions_md),
         default_avatar_style = coalesce($6, default_avatar_style),
         allow_image_uploads = coalesce($7, allow_image_uploads),
         allow_image_urls = coalesce($8, allow_image_urls),
         heartbridge_allow_post_images = coalesce($9, heartbridge_allow_post_images)
       where true`, [
		data.requireSignInForActions == null ? null : data.requireSignInForActions,
		data.verificationEnabled == null ? null : data.verificationEnabled,
		data.verificationFeeCents ?? null,
		data.verificationRequiredForDashboard == null ? null : data.verificationRequiredForDashboard,
		data.verificationInstructionsMd ?? null,
		data.defaultAvatarStyle ?? null,
		data.allowImageUploads == null ? null : data.allowImageUploads,
		data.allowImageUrls == null ? null : data.allowImageUrls,
		data.heartbridgeAllowPostImages == null ? null : data.heartbridgeAllowPostImages
	]);
	return { ok: true };
}
/** Server helper: throw if dashboard requires verification and user is not verified. */
async function assertDashboardActive(userId) {
	const settings = await getSiteActionSettings();
	if (!settings.verificationEnabled || !settings.verificationRequiredForDashboard) return;
	if (!flag((await q(`select coalesce(ledgerline_verified, false) as v from profiles where user_id = $1 limit 1`, [userId]))[0]?.v)) throw new Error("Your elegant dashboard is inactive until LedgerlinePress verifies your account. Complete verification (a small fee may apply).");
}
//#endregion
export { adminListVerificationFn, adminReviewVerificationFn, adminSetSiteActionSettingsFn, assertDashboardActive, markVerificationPaidFn, myVerificationStatusFn, setMyAvatarStyleFn, siteActionSettingsFn, submitVerificationRequestFn };

//# sourceMappingURL=verification.server-NTEqIaob.js.map
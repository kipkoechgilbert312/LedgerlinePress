import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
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
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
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
var siteActionSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("b8593419d20c4adcaceca66e8bd90a24ce1f3fc5c457379c5e42d972fc173dd7"));
var myVerificationStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9dbecf88d5e7786289b5d59388d8a10edd6a2225eda5a4f1cd519f177e53e64b"));
var submitVerificationRequestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1ad1b9560ea6dc596f595dd0fec24d4905bcc9606931f7cc033fb718f606972c"));
/** Mark verification payment paid (call from STK/Paystack success or staff). */
var markVerificationPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2100df7728944f8311a257c3eea1aff524f5edce2144e9ded817a1f93c264160"));
var setMyAvatarStyleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0d3f997e3743670615e3c14878a0370f025eb4c7518cc0cc402d9b3ad8892938"));
var adminReviewVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8daa03c2194af04e45fa30394ae4ab3607953806859b9b3e21ade1c3af7652d5"));
var adminListVerificationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d0947901e2086f6129a43804feaf718ea760f682941df56c2135698b9363f00e"));
var adminSetSiteActionSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9fda7ee6a487de3d70a34e66d3982a98d7306960fb7f250363ed31b7f8c7f327"));
/** Server helper: throw if dashboard requires verification and user is not verified. */
async function assertDashboardActive(userId) {
	const settings = await getSiteActionSettings();
	if (!settings.verificationEnabled || !settings.verificationRequiredForDashboard) return;
	if (!flag((await q(`select coalesce(ledgerline_verified, false) as v from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0]?.v)) throw new Error("Your elegant dashboard is inactive until LedgerlinePress verifies your account. Complete verification (a small fee may apply).");
}
//#endregion
export { adminListVerificationFn, adminReviewVerificationFn, adminSetSiteActionSettingsFn, assertDashboardActive, markVerificationPaidFn, myVerificationStatusFn, setMyAvatarStyleFn, siteActionSettingsFn, submitVerificationRequestFn };

//# sourceMappingURL=verification.server-6bGn6vYV.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DQZhupqQ.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/growth.server.ts
/**
* Growth layer: viral shares, two-sided referrals, SEO landings,
* dashboard feature flags, super-admin role limits.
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
async function q(sql, params = []) {
	return await (await getSql()).query(sql, params);
}
async function getUserRole(userId) {
	return text((await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0]?.role) || "subscriber";
}
async function hasPermission(userId, permissionKey) {
	const role = await getUserRole(userId);
	if (role === "super_admin") return true;
	const ov = await q(`select allowed from user_permission_overrides where user_id = $1 and permission_key = $2`, [userId, permissionKey]);
	if (ov[0]) return flag(ov[0].allowed);
	const rp = await q(`select allowed from role_permissions where role_id = $1 and permission_key = $2`, [role, permissionKey]);
	if (rp[0]) return flag(rp[0].allowed);
	if (role === "admin" && permissionKey !== "limit_roles") return true;
	return false;
}
async function requirePermission(userId, permissionKey) {
	if (!await hasPermission(userId, permissionKey)) throw new Error("You do not have permission for this action.");
}
var listRolePermissionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("578607d64f1cb318d2b3f8b01655ae5101defe082de4fc38457bb218ae8c45f2"));
var setRolePermissionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fbaf4acba68d039d5c7d1e7060f2099a3d2662c020cad64b25f011cf7018518e"));
var setUserPermissionOverrideFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8a6272544c1b66a485f8ddd467ceb1a7991aaefe8c9d4a3cebad403bf4559417"));
var assignStaffRoleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b6830a0180dccceafd91db2ad5cdd83e4cde242fab545d2d81a29b9a95d5dfc"));
var listDashboardFeaturesFn = createServerFn({ method: "GET" }).validator((dashboardKey) => dashboardKey || "").handler(createSsrRpc("ebd38cca2f2084282e767fd70701221da0f5f83686bb50e990620b77e9dcf746"));
var setDashboardFeatureFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a1ed813be0115ea96346a952e80ba2a66ce56cadc0a21e680766ef6748b844ae"));
var recordShareEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d627bc4181994ac19416dbbaecabd8f973dfc4071ac3cf3dd45b544e3189b33f"));
function buildShareUrls(pageUrl, text) {
	const u = encodeURIComponent(pageUrl);
	const t = encodeURIComponent(text.slice(0, 200));
	return {
		whatsapp: `https://wa.me/?text=${t}%20${u}`,
		facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
		x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
		telegram: `https://t.me/share/url?url=${u}&text=${t}`,
		linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
		copy: pageUrl
	};
}
var myReferralDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f03419f5c70f4a9a2c0ac32302cd1ac6c9a2e12a63fa19f9a3316200bfa0b767"));
var trackReferralVisitFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("c48427f06dd15d7a6b39064c3e68c46dfec0dbfca69383b52628a759d6c5b996"));
/** Call after signup / space payment / qualifying action */
async function attributeReferralConversion(opts) {
	const code = clean(opts.code, 40).toLowerCase();
	if (!code) return;
	const ref = await q(`select user_id from profiles where referral_code = $1 limit 1`, [code]);
	if (!ref[0]) return;
	const referrerId = text(ref[0].user_id);
	if (referrerId === opts.convertUserId) return;
	await q(`update referral_visits set converted = true, convert_type = $2, convert_user_id = $3
     where id = (
       select id from referral_visits where referral_code = $1 and converted = false
       order by created_at desc limit 1
     )`, [
		code,
		clean(opts.convertType, 40),
		opts.convertUserId
	]);
	await q(`update profiles set
       referral_signups = referral_signups + case when $2 = 'signup' then 1 else 0 end,
       referral_conversions = referral_conversions + 1
     where user_id = $1`, [referrerId, opts.convertType]);
	const ss = (await q(`select referral_program_enabled, referral_signup_bonus_cents, referral_provider_bonus_cents,
            referral_customer_bonus_cents from site_settings limit 1`))[0];
	if (ss && ss.referral_program_enabled === false) return;
	let amount = 0;
	let kind = "referral";
	if (opts.convertType === "signup") {
		amount = num(ss?.referral_signup_bonus_cents) || 1e3;
		kind = "referral_signup";
	} else if (opts.convertType === "space_request" || opts.convertType === "provider") {
		amount = num(ss?.referral_provider_bonus_cents) || 5e3;
		kind = "referral_provider";
	} else {
		amount = num(ss?.referral_customer_bonus_cents) || 500;
		kind = "referral_customer";
	}
	if (amount <= 0) return;
	const refKey = `ref:${kind}:${referrerId}:${opts.convertUserId}`;
	try {
		await q(`insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
       values ($1,$2,null,$3,$4,$5,$6,'available',now())
       on conflict (ref_key) do nothing`, [
			randomBytes(12).toString("hex"),
			referrerId,
			kind,
			amount,
			refKey,
			`Referral ${opts.convertType}`
		]);
		await q(`update profiles set referral_earnings_cents = referral_earnings_cents + $2 where user_id = $1`, [referrerId, amount]);
	} catch {}
}
var attributeReferralFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8638ef7a67e46573eb4d893c3a3c5152f89162e6d227ba70e211c0e762b28f0d"));
var listSeoLandingsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("9f54b2fb145e97e16b6cd7317eda49b34c331c3436ec01919f6994482421b7b8"));
var getSeoLandingFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("812644a4351b7694d0ca48ccfa6b0f6cbda68ab58395cf72b6fa77b282180e17"));
var adminUpsertSeoLandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cadf895f1ba9efd7821263c94efbd52005b4630f3c6f977700b626dfd0016b6c"));
var growthAnalyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("daacec996ed579928247a0dabf746e45e881db856624277aac47fcb9d7c1eb8b"));
//#endregion
export { adminUpsertSeoLandingFn, assignStaffRoleFn, attributeReferralConversion, attributeReferralFn, buildShareUrls, getSeoLandingFn, getUserRole, growthAnalyticsFn, hasPermission, listDashboardFeaturesFn, listRolePermissionsFn, listSeoLandingsFn, myReferralDashboardFn, recordShareEventFn, requirePermission, setDashboardFeatureFn, setRolePermissionFn, setUserPermissionOverrideFn, trackReferralVisitFn };

//# sourceMappingURL=growth.server-DTdH5y7O.js.map
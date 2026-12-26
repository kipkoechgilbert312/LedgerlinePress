import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/admin-earnings-ads.server.ts
/**
* Admin: earnings switches, withdrawal frequency, master ads.
* Users: set payment / account details; request withdraw with frequency limits.
*/
var admin_earnings_ads_server_exports = /* @__PURE__ */ __exportAll({
	PLATFORM_FIRST_PAYMENT_NOTE: () => PLATFORM_FIRST_PAYMENT_NOTE,
	adminGetEarningsAdsFn: () => adminGetEarningsAdsFn,
	adminListWithdrawRequestsFn: () => adminListWithdrawRequestsFn,
	adminProcessWithdrawFn: () => adminProcessWithdrawFn,
	adminSetEarningsAdsFn: () => adminSetEarningsAdsFn,
	adminSetUserEarningsFn: () => adminSetUserEarningsFn,
	getEarningsWithdrawAdsSettings: () => getEarningsWithdrawAdsSettings,
	getMyPaymentProfileFn: () => getMyPaymentProfileFn,
	requestWithdrawFn: () => requestWithdrawFn,
	saveMyPaymentProfileFn: () => saveMyPaymentProfileFn
});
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
async function getEarningsWithdrawAdsSettings() {
	try {
		const r = (await q(`select
         coalesce(earnings_enabled, true) as earnings_enabled,
         coalesce(earnings_social_enabled, true) as earnings_social_enabled,
         coalesce(earnings_live_enabled, true) as earnings_live_enabled,
         coalesce(earnings_reader_enabled, true) as earnings_reader_enabled,
         coalesce(earnings_delay_hours, 24) as earnings_delay_hours,
         coalesce(withdrawals_enabled, true) as withdrawals_enabled,
         coalesce(withdraw_frequency, 'weekly') as withdraw_frequency,
         coalesce(withdraw_cooldown_hours, 24) as withdraw_cooldown_hours,
         coalesce(withdraw_min_cents, social_min_withdraw_cents, 50000) as withdraw_min_cents,
         coalesce(withdraw_max_cents, 5000000) as withdraw_max_cents,
         coalesce(withdraw_require_payment_details, true) as withdraw_require_payment_details,
         coalesce(withdraw_auto_approve_under_cents, 0) as withdraw_auto_approve_under_cents,
         coalesce(ads_master_enabled, ads_enabled, true) as ads_master_enabled,
         coalesce(ads_home_enabled, true) as ads_home_enabled,
         coalesce(ads_article_enabled, true) as ads_article_enabled,
         coalesce(ads_rail_enabled, true) as ads_rail_enabled,
         coalesce(ads_social_enabled, social_ads_enabled, true) as ads_social_enabled,
         coalesce(ads_jobs_enabled, jobs_ads_enabled, true) as ads_jobs_enabled,
         coalesce(ads_open_feed_enabled, true) as ads_open_feed_enabled,
         coalesce(ads_live_enabled, true) as ads_live_enabled
       from site_settings where id = 1`))[0] || {};
		const freq = text(r.withdraw_frequency);
		return {
			earningsEnabled: r.earnings_enabled == null ? true : flag(r.earnings_enabled),
			earningsSocialEnabled: r.earnings_social_enabled == null ? true : flag(r.earnings_social_enabled),
			earningsLiveEnabled: r.earnings_live_enabled == null ? true : flag(r.earnings_live_enabled),
			earningsReaderEnabled: r.earnings_reader_enabled == null ? true : flag(r.earnings_reader_enabled),
			earningsDelayHours: Math.max(0, num(r.earnings_delay_hours) || 24),
			withdrawalsEnabled: r.withdrawals_enabled == null ? true : flag(r.withdrawals_enabled),
			withdrawFrequency: freq === "daily" || freq === "monthly" || freq === "once" ? freq : "weekly",
			withdrawCooldownHours: Math.max(0, num(r.withdraw_cooldown_hours) || 24),
			withdrawMinCents: Math.max(0, num(r.withdraw_min_cents) || 5e4),
			withdrawMaxCents: Math.max(0, num(r.withdraw_max_cents) || 5e6),
			withdrawRequirePaymentDetails: r.withdraw_require_payment_details == null ? true : flag(r.withdraw_require_payment_details),
			withdrawAutoApproveUnderCents: Math.max(0, num(r.withdraw_auto_approve_under_cents)),
			adsMasterEnabled: r.ads_master_enabled == null ? true : flag(r.ads_master_enabled),
			adsHomeEnabled: r.ads_home_enabled == null ? true : flag(r.ads_home_enabled),
			adsArticleEnabled: r.ads_article_enabled == null ? true : flag(r.ads_article_enabled),
			adsRailEnabled: r.ads_rail_enabled == null ? true : flag(r.ads_rail_enabled),
			adsSocialEnabled: r.ads_social_enabled == null ? true : flag(r.ads_social_enabled),
			adsJobsEnabled: r.ads_jobs_enabled == null ? true : flag(r.ads_jobs_enabled),
			adsOpenFeedEnabled: r.ads_open_feed_enabled == null ? true : flag(r.ads_open_feed_enabled),
			adsLiveEnabled: r.ads_live_enabled == null ? true : flag(r.ads_live_enabled)
		};
	} catch {
		return {
			earningsEnabled: true,
			earningsSocialEnabled: true,
			earningsLiveEnabled: true,
			earningsReaderEnabled: true,
			earningsDelayHours: 24,
			withdrawalsEnabled: true,
			withdrawFrequency: "weekly",
			withdrawCooldownHours: 24,
			withdrawMinCents: 5e4,
			withdrawMaxCents: 5e6,
			withdrawRequirePaymentDetails: true,
			withdrawAutoApproveUnderCents: 0,
			adsMasterEnabled: true,
			adsHomeEnabled: true,
			adsArticleEnabled: true,
			adsRailEnabled: true,
			adsSocialEnabled: true,
			adsJobsEnabled: true,
			adsOpenFeedEnabled: true,
			adsLiveEnabled: true
		};
	}
}
var adminGetEarningsAdsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("703e9de2d4334653df8d7a6c4394a5ff4e6a7c49e13aa13a3bcec04f1dd76e18"));
var adminSetEarningsAdsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6572bc86b158c8718626a354f650062aec5d697853634b98ef87b65f4de26887"));
var adminSetUserEarningsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("69ffc1822e7848abfab8dc7327a792673fc739ab7f3d28976f9b25182cdb2b35"));
var getMyPaymentProfileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f27e41aa79a2acc6b5a1747800d27a76d19cec9f3b959a1f5a116857a689b025"));
var saveMyPaymentProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f90f6b93339f4890cdec852e2f47c987d8bdab0613d322815b1ea9f233b44ed0"));
var requestWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0b261a17c20bbc8b6f7016093dadedf4f7d9c7e1410794ead41aa8583547a298"));
var adminListWithdrawRequestsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("274e8900f3ab19be5f8f8a34d23f02ecdc9e7138e3905c6d7198fc35a824a596"));
var adminProcessWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3f2fee175d013f0d2007a14e8f8ac29248fc21a3b6c3c2f2d0a1fce3b4614d7c"));
//#endregion
export { adminSetUserEarningsFn as a, getMyPaymentProfileFn as c, adminSetEarningsAdsFn as i, requestWithdrawFn as l, adminListWithdrawRequestsFn as n, admin_earnings_ads_server_exports as o, adminProcessWithdrawFn as r, getEarningsWithdrawAdsSettings as s, adminGetEarningsAdsFn as t, saveMyPaymentProfileFn as u };

//# sourceMappingURL=admin-earnings-ads.server-couSMAzb.js.map
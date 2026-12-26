import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/verification-seo.server.ts
/**
* Account verification, onboarding intents, contact inbox, support online/offline, SEO hub.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
var getServiceVerificationRuleFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("fa148ac5daee26a0f375eb9235b2acf4f6ea7bbcaac37daa275f6c6c9559d589"));
var getMyVerificationStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4264b0e5b06940b4011f2cd3699a5f991a71cd30200e6101499acb689ff7065c"));
var requestEmailVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("40b5949e30f80c36c3e955317675a4fde7b74743792899ac51b0aefbdf3c5d9f"));
var confirmEmailVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("588e00ae2cbea602da4932c75013c9db1db1095ee5b29406daba1934b4d8d757"));
var adminSetUserVerifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("14b8a37dd81a8de8b83edc5fbd7524fca4f4a2502dbd1820d30b570a9f97e0f1"));
var canAccessServiceFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b6873ffb6d1316d625486def4d6809630e30b93aa46a98bd73fa2546b1f3e182"));
var listOnboardingIntents = async () => {
	try {
		return { intents: await q(`select * from onboarding_intents where enabled = true order by sort_order`) };
	} catch {
		return { intents: [] };
	}
};
var saveOnboardingIntent = async (userId, data) => {
	if (!userId) throw new Error("Sign in required");
	const intent = await q1(`select * from onboarding_intents where key = $1`, [data.intentKey]);
	await q(`update profiles set onboarding_intent = $2, onboarding_done = true,
      account_type = coalesce($3, account_type)
     where user_id = $1 or id = $1`, [
		userId,
		data.intentKey,
		data.accountType || null
	]);
	return {
		ok: true,
		href: intent?.href || "/",
		label: intent?.label || data.intentKey,
		featureKey: intent?.feature_key || ""
	};
};
var getSupportStatusFn = createServerFn({ method: "GET" }).handler(createSsrRpc("fab1d9430f964dda7a35b4d8d8a498eff00935a63d17fddd983c355195c5dbb2"));
var submitContactMessageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("1427d06a6d971420d07582c328c45d8630467384c27dfa5d9e759c7dd2caa944"));
var adminListContactMessagesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("8a1a6582b977fdb57f41f48131956b36a591352e6326ddafcf306e5a77824cc5"));
var adminReplyContactFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("82ba039376a0797b3097b17f458234d4b7ae71759d9efcb55b3891955c2962c4"));
var adminSetSupportOnlineFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a63fdbfc93b16a86d0b08066a0d37cdbdf2c3d13e2b77e28e1e41f3c17fa09d6"));
var getSeoHubFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e446b0ba98e583c4e9d142a710718e97528b72911d2afa1c430537348f4ecf30"));
var adminSaveSeoSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a486112830240082ce248a0935d46959b61e347e27f9fe0999460164cb27852f"));
var adminSaveSeoPageOverrideFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7e81454d41801dc7000e01d5ebf09c7652ebd70b3336117e8e58964f23dd8dc6"));
var pingSitemapFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("9ac963aefb23805f3b05bc07286017fb8133498f8b74657897ed475d5d4d7020"));
var adminLogCrawlIssueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("35d5af5ec1f08f45911c35c2af42b34930aa03fd016c022d275a0eef215e9381"));
var adminSaveBacklinkNoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("716a1c00d3e2248ef69a006ddc3190cdd455c2cf6355f14479f14ac87b9e7b45"));
var adminSetVerificationRuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6f3a992ccd353a8ca4113793a954f4bd7e4edfe1ec31734f58aeb77d407e98bc"));
//#endregion
export { adminListContactMessagesFn, adminLogCrawlIssueFn, adminReplyContactFn, adminSaveBacklinkNoteFn, adminSaveSeoPageOverrideFn, adminSaveSeoSettingsFn, adminSetSupportOnlineFn, adminSetUserVerifiedFn, adminSetVerificationRuleFn, canAccessServiceFn, confirmEmailVerificationFn, getMyVerificationStatusFn, getSeoHubFn, getServiceVerificationRuleFn, getSupportStatusFn, listOnboardingIntents, listOnboardingIntents as listOnboardingIntentsFn, pingSitemapFn, requestEmailVerificationFn, saveOnboardingIntent, saveOnboardingIntent as saveOnboardingIntentFn, submitContactMessageFn };

//# sourceMappingURL=verification-seo.server-BLeYF45W.js.map
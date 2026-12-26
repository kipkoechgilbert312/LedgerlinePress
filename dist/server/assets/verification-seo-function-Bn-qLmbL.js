import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/verification-seo-function.ts?tss-serverfn-split
var load = () => import("./verification-seo.server-B7ccVhcI.js");
var getServiceVerificationRuleFn_createServerFn_handler = createServerRpc({
	id: "1d76a734e74e68a7af3a0a48e94cd424b787770ef6999f530e366098caf86d05",
	name: "getServiceVerificationRuleFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => getServiceVerificationRuleFn.__executeServer(opts));
var getServiceVerificationRuleFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getServiceVerificationRuleFn_createServerFn_handler, async ({ data }) => (await load()).getServiceVerificationRuleFn({ data }));
var getMyVerificationStatusFn_createServerFn_handler = createServerRpc({
	id: "b69c222bfb3e5e429af2515cc42f19688e167884ac514210e1a1958798e8a3bc",
	name: "getMyVerificationStatusFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => getMyVerificationStatusFn.__executeServer(opts));
var getMyVerificationStatusFn = createServerFn({ method: "GET" }).handler(getMyVerificationStatusFn_createServerFn_handler, async () => (await load()).getMyVerificationStatusFn());
var requestEmailVerificationFn_createServerFn_handler = createServerRpc({
	id: "ccc9321ad1c684287c0a96d93c05c045b46359f41057f0c43e87db2748a4d736",
	name: "requestEmailVerificationFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => requestEmailVerificationFn.__executeServer(opts));
var requestEmailVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(requestEmailVerificationFn_createServerFn_handler, async ({ data }) => (await load()).requestEmailVerificationFn({ data }));
var confirmEmailVerificationFn_createServerFn_handler = createServerRpc({
	id: "ebed2409c2f343b931e8f5f86f918c5a4d19b9f51f0f37f9b40ca79161f4a886",
	name: "confirmEmailVerificationFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => confirmEmailVerificationFn.__executeServer(opts));
var confirmEmailVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(confirmEmailVerificationFn_createServerFn_handler, async ({ data }) => (await load()).confirmEmailVerificationFn({ data }));
var adminSetUserVerifiedFn_createServerFn_handler = createServerRpc({
	id: "1da84659f09501d98fa4e89812afbe0848046f9c78bfea3afdffc6355e5ab60c",
	name: "adminSetUserVerifiedFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminSetUserVerifiedFn.__executeServer(opts));
var adminSetUserVerifiedFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetUserVerifiedFn_createServerFn_handler, async ({ data }) => (await load()).adminSetUserVerifiedFn({ data }));
var canAccessServiceFn_createServerFn_handler = createServerRpc({
	id: "7373566b951f4ce4c3d179a143a8fb2f01695fefa2c8135666ec5c317cfd0784",
	name: "canAccessServiceFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => canAccessServiceFn.__executeServer(opts));
var canAccessServiceFn = createServerFn({ method: "GET" }).validator((d) => d).handler(canAccessServiceFn_createServerFn_handler, async ({ data }) => (await load()).canAccessServiceFn({ data }));
var listOnboardingIntentsFn_createServerFn_handler = createServerRpc({
	id: "86c2029927bb49ff2e9930a375875cab7ecd1a12853195acb3a07dc656f484ed",
	name: "listOnboardingIntentsFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => listOnboardingIntentsFn.__executeServer(opts));
var listOnboardingIntentsFn = createServerFn({ method: "GET" }).handler(listOnboardingIntentsFn_createServerFn_handler, async () => (await load()).listOnboardingIntents());
var saveOnboardingIntentFn_createServerFn_handler = createServerRpc({
	id: "669cfc12da7467154a174042ef2c3f856a63967d3b49923f142222661bb373c7",
	name: "saveOnboardingIntentFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => saveOnboardingIntentFn.__executeServer(opts));
var saveOnboardingIntentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveOnboardingIntentFn_createServerFn_handler, async ({ data, context }) => (await load()).saveOnboardingIntent(context.userId, data));
var getSupportStatusFn_createServerFn_handler = createServerRpc({
	id: "0733f558d6ed88f950857befa07945d59d768e40df2db5b74109875f9ac90e3b",
	name: "getSupportStatusFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => getSupportStatusFn.__executeServer(opts));
var getSupportStatusFn = createServerFn({ method: "GET" }).handler(getSupportStatusFn_createServerFn_handler, async () => (await load()).getSupportStatusFn());
var submitContactMessageFn_createServerFn_handler = createServerRpc({
	id: "cdd5b880dab17396f1f2ca3c1dc1c892a92f89fa44f2eee887a2e04988fe1da3",
	name: "submitContactMessageFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => submitContactMessageFn.__executeServer(opts));
var submitContactMessageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitContactMessageFn_createServerFn_handler, async ({ data }) => (await load()).submitContactMessageFn({ data }));
var adminListContactMessagesFn_createServerFn_handler = createServerRpc({
	id: "cd7be7a13f1dcf74cd45d6e9ffa500ce0a20a74cad7de2cdfb614ca731293fea",
	name: "adminListContactMessagesFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminListContactMessagesFn.__executeServer(opts));
var adminListContactMessagesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(adminListContactMessagesFn_createServerFn_handler, async ({ data }) => (await load()).adminListContactMessagesFn({ data }));
var adminReplyContactFn_createServerFn_handler = createServerRpc({
	id: "b03551d609776c60cb47ba6274f7a00fc66fb4ecc36d21a39b661ea27717f4d2",
	name: "adminReplyContactFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminReplyContactFn.__executeServer(opts));
var adminReplyContactFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminReplyContactFn_createServerFn_handler, async ({ data }) => (await load()).adminReplyContactFn({ data }));
var adminSetSupportOnlineFn_createServerFn_handler = createServerRpc({
	id: "86012279fbddffa13f882fc1338783272a596a27c624496aa60c3632058aa325",
	name: "adminSetSupportOnlineFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminSetSupportOnlineFn.__executeServer(opts));
var adminSetSupportOnlineFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetSupportOnlineFn_createServerFn_handler, async ({ data }) => (await load()).adminSetSupportOnlineFn({ data }));
var getSeoHubFn_createServerFn_handler = createServerRpc({
	id: "e245ec1be40006b781b7e81be44a2d550c4c6ad429b04ef53657314e61f9be63",
	name: "getSeoHubFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => getSeoHubFn.__executeServer(opts));
var getSeoHubFn = createServerFn({ method: "GET" }).handler(getSeoHubFn_createServerFn_handler, async () => (await load()).getSeoHubFn());
var adminSaveSeoSettingsFn_createServerFn_handler = createServerRpc({
	id: "7c9e09eda3700774639dbecdf65ffd8ab3e1ebd37b2350a3794a63257debcdfd",
	name: "adminSaveSeoSettingsFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminSaveSeoSettingsFn.__executeServer(opts));
var adminSaveSeoSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveSeoSettingsFn_createServerFn_handler, async ({ data }) => (await load()).adminSaveSeoSettingsFn({ data }));
var adminSaveSeoPageOverrideFn_createServerFn_handler = createServerRpc({
	id: "113c112be839a5f51c3d760d8b7f4f991b4c335ca90d3805f6f7867194313bca",
	name: "adminSaveSeoPageOverrideFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminSaveSeoPageOverrideFn.__executeServer(opts));
var adminSaveSeoPageOverrideFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveSeoPageOverrideFn_createServerFn_handler, async ({ data }) => (await load()).adminSaveSeoPageOverrideFn({ data }));
var pingSitemapFn_createServerFn_handler = createServerRpc({
	id: "f049ced30e06048db677b856081b2ab43a901bad08a3d8fbbaaa37cf919b9ebd",
	name: "pingSitemapFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => pingSitemapFn.__executeServer(opts));
var pingSitemapFn = createServerFn({ method: "POST" }).handler(pingSitemapFn_createServerFn_handler, async () => (await load()).pingSitemapFn());
var adminLogCrawlIssueFn_createServerFn_handler = createServerRpc({
	id: "8573eb14385c3895565db0ea2fd42cdf4b3ff7389c8969103e3ad2ee8283fc94",
	name: "adminLogCrawlIssueFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminLogCrawlIssueFn.__executeServer(opts));
var adminLogCrawlIssueFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminLogCrawlIssueFn_createServerFn_handler, async ({ data }) => (await load()).adminLogCrawlIssueFn({ data }));
var adminSaveBacklinkNoteFn_createServerFn_handler = createServerRpc({
	id: "eff25e5ee1bc398698cf538c7a44a288c48306513345af3536bcc54c7e1d10bf",
	name: "adminSaveBacklinkNoteFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminSaveBacklinkNoteFn.__executeServer(opts));
var adminSaveBacklinkNoteFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveBacklinkNoteFn_createServerFn_handler, async ({ data }) => (await load()).adminSaveBacklinkNoteFn({ data }));
var adminSetVerificationRuleFn_createServerFn_handler = createServerRpc({
	id: "e18062c7a14cdbb7df5997d3bb87290dc17d4c2c11e40f28ae4abbd312f3f2a9",
	name: "adminSetVerificationRuleFn",
	filename: "src/lib/news/verification-seo-function.ts"
}, (opts) => adminSetVerificationRuleFn.__executeServer(opts));
var adminSetVerificationRuleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetVerificationRuleFn_createServerFn_handler, async ({ data }) => (await load()).adminSetVerificationRuleFn({ data }));
//#endregion
export { adminListContactMessagesFn_createServerFn_handler, adminLogCrawlIssueFn_createServerFn_handler, adminReplyContactFn_createServerFn_handler, adminSaveBacklinkNoteFn_createServerFn_handler, adminSaveSeoPageOverrideFn_createServerFn_handler, adminSaveSeoSettingsFn_createServerFn_handler, adminSetSupportOnlineFn_createServerFn_handler, adminSetUserVerifiedFn_createServerFn_handler, adminSetVerificationRuleFn_createServerFn_handler, canAccessServiceFn_createServerFn_handler, confirmEmailVerificationFn_createServerFn_handler, getMyVerificationStatusFn_createServerFn_handler, getSeoHubFn_createServerFn_handler, getServiceVerificationRuleFn_createServerFn_handler, getSupportStatusFn_createServerFn_handler, listOnboardingIntentsFn_createServerFn_handler, pingSitemapFn_createServerFn_handler, requestEmailVerificationFn_createServerFn_handler, saveOnboardingIntentFn_createServerFn_handler, submitContactMessageFn_createServerFn_handler };

//# sourceMappingURL=verification-seo-function-Bn-qLmbL.js.map
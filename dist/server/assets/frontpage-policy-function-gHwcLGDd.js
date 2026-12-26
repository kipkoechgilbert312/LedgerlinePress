import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/frontpage-policy-function.ts?tss-serverfn-split
var server = () => import("./frontpage-policy.server-CJxJpd5t.js");
var getHomeRotationSettingsFn_createServerFn_handler = createServerRpc({
	id: "8f2c17c99f667dbaf68c7048549322139db0420808e8405a8d9e7db7241f3f34",
	name: "getHomeRotationSettingsFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => getHomeRotationSettingsFn.__executeServer(opts));
var getHomeRotationSettingsFn = createServerFn({ method: "GET" }).handler(getHomeRotationSettingsFn_createServerFn_handler, async () => (await server()).getHomeRotationSettings());
var getAdminLaneWeightsFn_createServerFn_handler = createServerRpc({
	id: "0b5cba204677bc49836314df1d37ee69e2a01725451da28ec4cdedcd30ebaa67",
	name: "getAdminLaneWeightsFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => getAdminLaneWeightsFn.__executeServer(opts));
var getAdminLaneWeightsFn = createServerFn({ method: "GET" }).handler(getAdminLaneWeightsFn_createServerFn_handler, async () => (await server()).getAdminLaneWeights());
var listHomeServiceRailFn_createServerFn_handler = createServerRpc({
	id: "c03acbad54a29573e1b58bc230f2d87c293cbd0bc25fc3bcc62915291f3db62d",
	name: "listHomeServiceRailFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => listHomeServiceRailFn.__executeServer(opts));
var listHomeServiceRailFn = createServerFn({ method: "GET" }).handler(listHomeServiceRailFn_createServerFn_handler, async () => (await server()).listHomeServiceRail());
var resolvePageAdFn_createServerFn_handler = createServerRpc({
	id: "24bb605e3cc5a732180a19027435fa7751aa12afea9f88bcbdcabc01f74205b1",
	name: "resolvePageAdFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => resolvePageAdFn.__executeServer(opts));
var resolvePageAdFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(resolvePageAdFn_createServerFn_handler, async ({ data }) => {
	const key = data.pageKey || data.placement || "home";
	return {
		enabled: await (await server()).resolvePageAdsEnabled(key),
		pageKey: key
	};
});
var adminListPageAdPoliciesFn_createServerFn_handler = createServerRpc({
	id: "f9479d5fb75c18d7ed504703e34651f0a8af6e70d449c69ed34c73071a43702f",
	name: "adminListPageAdPoliciesFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => adminListPageAdPoliciesFn.__executeServer(opts));
var adminListPageAdPoliciesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListPageAdPoliciesFn_createServerFn_handler, async () => (await server()).adminListPageAdPolicies());
var adminSetPageAdPolicyFn_createServerFn_handler = createServerRpc({
	id: "5a11f312c8c4e990c752e7f608df481cc1d3aa527f9536358740dc319588b3f6",
	name: "adminSetPageAdPolicyFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => adminSetPageAdPolicyFn.__executeServer(opts));
var adminSetPageAdPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetPageAdPolicyFn_createServerFn_handler, async ({ data }) => (await server()).adminSetPageAdPolicy(data.pageKey, data.adsEnabled, data.label));
var adminSetLaneWeightFn_createServerFn_handler = createServerRpc({
	id: "26ddcba524d3edc94ee35899eac09d55a16e5b64b0611f2daec15a83e71bb154",
	name: "adminSetLaneWeightFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => adminSetLaneWeightFn.__executeServer(opts));
var adminSetLaneWeightFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetLaneWeightFn_createServerFn_handler, async ({ data }) => (await server()).adminSetLaneWeight(data.lane, data.weight, data.active !== false));
var adminSaveRotationSettingsFn_createServerFn_handler = createServerRpc({
	id: "3c8acaa853e95af0b5a3afcf5d6158c3625a8f990e7e7acc7913f37c6dc67aa1",
	name: "adminSaveRotationSettingsFn",
	filename: "src/lib/news/frontpage-policy-function.ts"
}, (opts) => adminSaveRotationSettingsFn.__executeServer(opts));
var adminSaveRotationSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveRotationSettingsFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveRotationSettings(data));
//#endregion
export { adminListPageAdPoliciesFn_createServerFn_handler, adminSaveRotationSettingsFn_createServerFn_handler, adminSetLaneWeightFn_createServerFn_handler, adminSetPageAdPolicyFn_createServerFn_handler, getAdminLaneWeightsFn_createServerFn_handler, getHomeRotationSettingsFn_createServerFn_handler, listHomeServiceRailFn_createServerFn_handler, resolvePageAdFn_createServerFn_handler };

//# sourceMappingURL=frontpage-policy-function-gHwcLGDd.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/daily-revenue-function.ts?tss-serverfn-split
var listDailyRevenueSettingsFn_createServerFn_handler = createServerRpc({
	id: "0e3c6b6e4fd3c800a19e3cf5df4696eed8752905cbe1cdb7e66335533413f94b",
	name: "listDailyRevenueSettingsFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => listDailyRevenueSettingsFn.__executeServer(opts));
var listDailyRevenueSettingsFn = createServerFn({ method: "GET" }).handler(listDailyRevenueSettingsFn_createServerFn_handler, async () => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).listDailyRevenueSettingsFn();
});
var subscribeNewsAlertsFn_createServerFn_handler = createServerRpc({
	id: "ff28c57b10c531b6d6734a445c6f8b16ba69d36164b7be64905e6bfc6d253396",
	name: "subscribeNewsAlertsFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => subscribeNewsAlertsFn.__executeServer(opts));
var subscribeNewsAlertsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(subscribeNewsAlertsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).subscribeNewsAlertsFn({ data });
});
var purchaseJobseekerBoostFn_createServerFn_handler = createServerRpc({
	id: "c9a0398f52654bf29f73aef2d4b7239ce4dee414a86f5b97e93374ad9c29a5a4",
	name: "purchaseJobseekerBoostFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => purchaseJobseekerBoostFn.__executeServer(opts));
var purchaseJobseekerBoostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(purchaseJobseekerBoostFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).purchaseJobseekerBoostFn({ data });
});
var createPromotedPostFn_createServerFn_handler = createServerRpc({
	id: "f9e32fab124501e2802390c928d8ff10a0ac44885931f544058343e86e3b9834",
	name: "createPromotedPostFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => createPromotedPostFn.__executeServer(opts));
var createPromotedPostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createPromotedPostFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).createPromotedPostFn({ data });
});
var getTodayQuizFn_createServerFn_handler = createServerRpc({
	id: "d906453c5ed0ed1627bd594948a4c48572b5ebffe18294fcbc6d65a0ee632537",
	name: "getTodayQuizFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => getTodayQuizFn.__executeServer(opts));
var getTodayQuizFn = createServerFn({ method: "GET" }).handler(getTodayQuizFn_createServerFn_handler, async () => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).getTodayQuizFn();
});
var enterDailyQuizFn_createServerFn_handler = createServerRpc({
	id: "aa0bcfdd1efc094083cea062cc922c8521354e8d240fcf99ca20a8fc3122bc11",
	name: "enterDailyQuizFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => enterDailyQuizFn.__executeServer(opts));
var enterDailyQuizFn = createServerFn({ method: "POST" }).validator((data) => data).handler(enterDailyQuizFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).enterDailyQuizFn({ data });
});
var submitLeadFn_createServerFn_handler = createServerRpc({
	id: "0a2a63376be3c4d037fbf4e8b07891a0670eaec238e4b3d725f28f55df0f7930",
	name: "submitLeadFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => submitLeadFn.__executeServer(opts));
var submitLeadFn = createServerFn({ method: "POST" }).validator((data) => data).handler(submitLeadFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).submitLeadFn({ data });
});
var adminSetDailyRevenueSettingFn_createServerFn_handler = createServerRpc({
	id: "bcd2b8aed862610e2e0e084988260ea6c3f54d4dbbf47a447ae71fc746dfd501",
	name: "adminSetDailyRevenueSettingFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => adminSetDailyRevenueSettingFn.__executeServer(opts));
var adminSetDailyRevenueSettingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSetDailyRevenueSettingFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).adminSetDailyRevenueSettingFn({ data });
});
var adminListDailyRevenueOrdersFn_createServerFn_handler = createServerRpc({
	id: "09f5b4ea51533a162f0aa284d14e43b93e7d2a773417ec6d074b88abef69bc1b",
	name: "adminListDailyRevenueOrdersFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => adminListDailyRevenueOrdersFn.__executeServer(opts));
var adminListDailyRevenueOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListDailyRevenueOrdersFn_createServerFn_handler, async () => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).adminListDailyRevenueOrdersFn();
});
var adminSaveDailyQuizFn_createServerFn_handler = createServerRpc({
	id: "a8b5a376aa987cd3eb0246c8eb2d7cd51878fb5513aa5e52fb0680e7e5c1d423",
	name: "adminSaveDailyQuizFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => adminSaveDailyQuizFn.__executeServer(opts));
var adminSaveDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSaveDailyQuizFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).adminSaveDailyQuizFn({ data });
});
var adminSettleDailyQuizFn_createServerFn_handler = createServerRpc({
	id: "e884400b8a699a065d1edf0cb04baf1298169ed8824b1e67da982ecbdaec5d3f",
	name: "adminSettleDailyQuizFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => adminSettleDailyQuizFn.__executeServer(opts));
var adminSettleDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSettleDailyQuizFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).adminSettleDailyQuizFn({ data });
});
var bumpClassifiedFn_createServerFn_handler = createServerRpc({
	id: "e419525937722d3ec59ecca6c7e05b25f40834e4968330bc2f72fff13c52dde7",
	name: "bumpClassifiedFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => bumpClassifiedFn.__executeServer(opts));
var bumpClassifiedFn = createServerFn({ method: "POST" }).validator((data) => data).handler(bumpClassifiedFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).bumpClassifiedFn({ data });
});
var listLivePromotedPostsFn_createServerFn_handler = createServerRpc({
	id: "9e815403785064aeb3c6f669bf62814656d43ab3b69503bcfd67aff1599f12e6",
	name: "listLivePromotedPostsFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => listLivePromotedPostsFn.__executeServer(opts));
var listLivePromotedPostsFn = createServerFn({ method: "GET" }).handler(listLivePromotedPostsFn_createServerFn_handler, async () => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).listLivePromotedPostsFn();
});
var buyLeadCreditsFn_createServerFn_handler = createServerRpc({
	id: "4c5da69565415b48c1aa6b64e055d627f030331d6ac685a54f1f0ec75b42b929",
	name: "buyLeadCreditsFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => buyLeadCreditsFn.__executeServer(opts));
var buyLeadCreditsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(buyLeadCreditsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).buyLeadCreditsFn({ data });
});
var purchaseLivePinFn_createServerFn_handler = createServerRpc({
	id: "050b29390e4196e666cf3acb482dbb97b255b6100d98b078aa7232a600f4db28",
	name: "purchaseLivePinFn",
	filename: "src/lib/news/daily-revenue-function.ts"
}, (opts) => purchaseLivePinFn.__executeServer(opts));
var purchaseLivePinFn = createServerFn({ method: "POST" }).validator((data) => data).handler(purchaseLivePinFn_createServerFn_handler, async ({ data }) => {
	return (await import("./daily-revenue.server-CW5sK5XY.js")).purchaseLivePinFn({ data });
});
//#endregion
export { adminListDailyRevenueOrdersFn_createServerFn_handler, adminSaveDailyQuizFn_createServerFn_handler, adminSetDailyRevenueSettingFn_createServerFn_handler, adminSettleDailyQuizFn_createServerFn_handler, bumpClassifiedFn_createServerFn_handler, buyLeadCreditsFn_createServerFn_handler, createPromotedPostFn_createServerFn_handler, enterDailyQuizFn_createServerFn_handler, getTodayQuizFn_createServerFn_handler, listDailyRevenueSettingsFn_createServerFn_handler, listLivePromotedPostsFn_createServerFn_handler, purchaseJobseekerBoostFn_createServerFn_handler, purchaseLivePinFn_createServerFn_handler, submitLeadFn_createServerFn_handler, subscribeNewsAlertsFn_createServerFn_handler };

//# sourceMappingURL=daily-revenue-function-DCkEW6Q-.js.map
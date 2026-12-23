import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--JoMuPOz.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
//#region src/lib/news/daily-revenue-function.ts
var listDailyRevenueSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0e3c6b6e4fd3c800a19e3cf5df4696eed8752905cbe1cdb7e66335533413f94b"));
var subscribeNewsAlertsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("ff28c57b10c531b6d6734a445c6f8b16ba69d36164b7be64905e6bfc6d253396"));
var purchaseJobseekerBoostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("c9a0398f52654bf29f73aef2d4b7239ce4dee414a86f5b97e93374ad9c29a5a4"));
var createPromotedPostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("f9e32fab124501e2802390c928d8ff10a0ac44885931f544058343e86e3b9834"));
var getTodayQuizFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d906453c5ed0ed1627bd594948a4c48572b5ebffe18294fcbc6d65a0ee632537"));
var enterDailyQuizFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("aa0bcfdd1efc094083cea062cc922c8521354e8d240fcf99ca20a8fc3122bc11"));
var submitLeadFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("0a2a63376be3c4d037fbf4e8b07891a0670eaec238e4b3d725f28f55df0f7930"));
var adminSetDailyRevenueSettingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("bcd2b8aed862610e2e0e084988260ea6c3f54d4dbbf47a447ae71fc746dfd501"));
var adminListDailyRevenueOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("09f5b4ea51533a162f0aa284d14e43b93e7d2a773417ec6d074b88abef69bc1b"));
var adminSaveDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("a8b5a376aa987cd3eb0246c8eb2d7cd51878fb5513aa5e52fb0680e7e5c1d423"));
var adminSettleDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("e884400b8a699a065d1edf0cb04baf1298169ed8824b1e67da982ecbdaec5d3f"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("e419525937722d3ec59ecca6c7e05b25f40834e4968330bc2f72fff13c52dde7"));
createServerFn({ method: "GET" }).handler(createSsrRpc("9e815403785064aeb3c6f669bf62814656d43ab3b69503bcfd67aff1599f12e6"));
var buyLeadCreditsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("4c5da69565415b48c1aa6b64e055d627f030331d6ac685a54f1f0ec75b42b929"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("050b29390e4196e666cf3acb482dbb97b255b6100d98b078aa7232a600f4db28"));
//#endregion
export { buyLeadCreditsFn as a, getTodayQuizFn as c, submitLeadFn as d, subscribeNewsAlertsFn as f, adminSettleDailyQuizFn as i, listDailyRevenueSettingsFn as l, adminSaveDailyQuizFn as n, createPromotedPostFn as o, adminSetDailyRevenueSettingFn as r, enterDailyQuizFn as s, adminListDailyRevenueOrdersFn as t, purchaseJobseekerBoostFn as u };

//# sourceMappingURL=daily-revenue-function-ByEoX6TI.js.map
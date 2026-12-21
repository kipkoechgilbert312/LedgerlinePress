import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/phase2-completion-function.ts
var phase2_completion_function_exports = /* @__PURE__ */ __exportAll({
	adminFetchPartnerFeedFn: () => adminFetchPartnerFeedFn,
	adminListFeatureRegistryFn: () => adminListFeatureRegistryFn,
	adminListPartnerFeedsFn: () => adminListPartnerFeedsFn,
	adminReorderNavFn: () => adminReorderNavFn,
	adminSaveAlertProviderFn: () => adminSaveAlertProviderFn,
	adminSaveFeatureRegistryFn: () => adminSaveFeatureRegistryFn,
	adminSaveFeatureTermsFn: () => adminSaveFeatureTermsFn,
	adminSavePartnerFeedFn: () => adminSavePartnerFeedFn,
	adminSetFeaturePaymentFn: () => adminSetFeaturePaymentFn,
	buyEventTicketsFn: () => buyEventTicketsFn,
	getLeadFormPublicFn: () => getLeadFormPublicFn,
	listEventsFn: () => listEventsFn,
	processAlertQueueFn: () => processAlertQueueFn,
	processEmailOutboxFn: () => processEmailOutboxFn,
	runAutoRenewFn: () => runAutoRenewFn,
	startPremiumCheckoutFn: () => startPremiumCheckoutFn,
	subscribeSavedSearchFn: () => subscribeSavedSearchFn
});
var listEventsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("1dcfe1e2eb288b627c339e83e58d65dbdddb9579785b72cbf071cd4f9d995083"));
var buyEventTicketsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("fd635adbcdeabbe4a1e2f45daddfef4f5b89fd09d8977be56351b1a63fe03f20"));
var startPremiumCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("1daf90329d4c93f1cc3b285473ba5ec30dfe0db2adecc8d0dff968eef4f0849e"));
var getLeadFormPublicFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("b505a4fb96e87eadad28a486bfda292d18995f5e945a7675a56c7d6bc08a4b4b"));
var subscribeSavedSearchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("451a8b370402e028dd1fc2cfb5aae3cc346b459aec2a20490c10277a0f7a359b"));
var adminListFeatureRegistryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d6f8e4887e63924777d61d2f38c108be3f95ade9ba40d4e9870a98e22c098b1a"));
var adminSaveFeatureRegistryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("4ad60b585fe89df69a472a9c3712e90a1a68a613951403104c8c9b755496b4af"));
var adminReorderNavFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("4d91019ff2cb1ce43bd67673a4f1959ecf1558341d56216cb06f97521d7de25e"));
var adminSaveFeatureTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("e0826375d84fc1fcbd84c73fe3ed3a22a71160f6b9b7d57f49fe565bd1862556"));
var adminSetFeaturePaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("e5e394f0e6c1c5228f897c380908664211c30a66c5a621f26b965e37a906531f"));
var adminSaveAlertProviderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("26b2b99d91dc0baec236c2270583595071509f32b3c26530d8599b7b6be1d14b"));
var adminListPartnerFeedsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("78b801576056ae039587a8d395a7984b09d95ee387f9b46d4a9404808021e725"));
var adminSavePartnerFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("73e82d35dd1e4fc91a3bcff0b6dd0ef85aea2546de4ca3c56d78bdeb3fc08e0e"));
var adminFetchPartnerFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("8643d3824f022fff9b8ae7b9e02c65d7bb4b56035794507ed6851e7f0e21d111"));
var processAlertQueueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("3da3abcebdd40f60875a674ab8d60bf17587fc08e92dc054195785a4a86db8c1"));
var processEmailOutboxFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("34ad20a8bb291b5eb6c360acffa94dc6e74e790e58797f44745f4845acf36e19"));
var runAutoRenewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("c855bb45444592af8705deda421447969375c1832a57a8b6a721d595b467f372"));
//#endregion
export { adminSaveAlertProviderFn as a, adminSavePartnerFeedFn as c, phase2_completion_function_exports as d, processAlertQueueFn as f, subscribeSavedSearchFn as g, startPremiumCheckoutFn as h, adminReorderNavFn as i, adminSetFeaturePaymentFn as l, runAutoRenewFn as m, adminListFeatureRegistryFn as n, adminSaveFeatureRegistryFn as o, processEmailOutboxFn as p, adminListPartnerFeedsFn as r, adminSaveFeatureTermsFn as s, adminFetchPartnerFeedFn as t, getLeadFormPublicFn as u };

//# sourceMappingURL=phase2-completion-function-CsLgjihR.js.map
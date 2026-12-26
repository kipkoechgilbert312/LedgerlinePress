import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/phase2-completion-function.ts?tss-serverfn-split
var server = () => import("./phase2-completion.server-CwBoconL.js");
var listEventsFn_createServerFn_handler = createServerRpc({
	id: "1dcfe1e2eb288b627c339e83e58d65dbdddb9579785b72cbf071cd4f9d995083",
	name: "listEventsFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => listEventsFn.__executeServer(opts));
var listEventsFn = createServerFn({ method: "GET" }).handler(listEventsFn_createServerFn_handler, async () => (await server()).listEventsFn());
var buyEventTicketsFn_createServerFn_handler = createServerRpc({
	id: "fd635adbcdeabbe4a1e2f45daddfef4f5b89fd09d8977be56351b1a63fe03f20",
	name: "buyEventTicketsFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => buyEventTicketsFn.__executeServer(opts));
var buyEventTicketsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(buyEventTicketsFn_createServerFn_handler, async ({ data }) => (await server()).buyEventTicketsFn({ data }));
var startPremiumCheckoutFn_createServerFn_handler = createServerRpc({
	id: "1daf90329d4c93f1cc3b285473ba5ec30dfe0db2adecc8d0dff968eef4f0849e",
	name: "startPremiumCheckoutFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => startPremiumCheckoutFn.__executeServer(opts));
var startPremiumCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startPremiumCheckoutFn_createServerFn_handler, async ({ data }) => (await server()).startPremiumCheckoutFn({ data }));
var getLeadFormPublicFn_createServerFn_handler = createServerRpc({
	id: "b505a4fb96e87eadad28a486bfda292d18995f5e945a7675a56c7d6bc08a4b4b",
	name: "getLeadFormPublicFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => getLeadFormPublicFn.__executeServer(opts));
var getLeadFormPublicFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getLeadFormPublicFn_createServerFn_handler, async ({ data }) => (await server()).getLeadFormPublicFn({ data }));
var subscribeSavedSearchFn_createServerFn_handler = createServerRpc({
	id: "451a8b370402e028dd1fc2cfb5aae3cc346b459aec2a20490c10277a0f7a359b",
	name: "subscribeSavedSearchFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => subscribeSavedSearchFn.__executeServer(opts));
var subscribeSavedSearchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(subscribeSavedSearchFn_createServerFn_handler, async ({ data }) => (await server()).subscribeSavedSearchFn({ data }));
var adminListFeatureRegistryFn_createServerFn_handler = createServerRpc({
	id: "d6f8e4887e63924777d61d2f38c108be3f95ade9ba40d4e9870a98e22c098b1a",
	name: "adminListFeatureRegistryFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminListFeatureRegistryFn.__executeServer(opts));
var adminListFeatureRegistryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListFeatureRegistryFn_createServerFn_handler, async () => (await server()).adminListFeatureRegistryFn());
var adminSaveFeatureRegistryFn_createServerFn_handler = createServerRpc({
	id: "4ad60b585fe89df69a472a9c3712e90a1a68a613951403104c8c9b755496b4af",
	name: "adminSaveFeatureRegistryFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminSaveFeatureRegistryFn.__executeServer(opts));
var adminSaveFeatureRegistryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSaveFeatureRegistryFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveFeatureRegistryFn({ data }));
var adminReorderNavFn_createServerFn_handler = createServerRpc({
	id: "4d91019ff2cb1ce43bd67673a4f1959ecf1558341d56216cb06f97521d7de25e",
	name: "adminReorderNavFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminReorderNavFn.__executeServer(opts));
var adminReorderNavFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminReorderNavFn_createServerFn_handler, async ({ data }) => (await server()).adminReorderNavFn({ data }));
var adminSaveFeatureTermsFn_createServerFn_handler = createServerRpc({
	id: "e0826375d84fc1fcbd84c73fe3ed3a22a71160f6b9b7d57f49fe565bd1862556",
	name: "adminSaveFeatureTermsFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminSaveFeatureTermsFn.__executeServer(opts));
var adminSaveFeatureTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSaveFeatureTermsFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveFeatureTermsFn({ data }));
var adminSetFeaturePaymentFn_createServerFn_handler = createServerRpc({
	id: "e5e394f0e6c1c5228f897c380908664211c30a66c5a621f26b965e37a906531f",
	name: "adminSetFeaturePaymentFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminSetFeaturePaymentFn.__executeServer(opts));
var adminSetFeaturePaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSetFeaturePaymentFn_createServerFn_handler, async ({ data }) => (await server()).adminSetFeaturePaymentFn({ data }));
var adminSaveAlertProviderFn_createServerFn_handler = createServerRpc({
	id: "26b2b99d91dc0baec236c2270583595071509f32b3c26530d8599b7b6be1d14b",
	name: "adminSaveAlertProviderFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminSaveAlertProviderFn.__executeServer(opts));
var adminSaveAlertProviderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSaveAlertProviderFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveAlertProviderFn({ data }));
var adminListPartnerFeedsFn_createServerFn_handler = createServerRpc({
	id: "78b801576056ae039587a8d395a7984b09d95ee387f9b46d4a9404808021e725",
	name: "adminListPartnerFeedsFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminListPartnerFeedsFn.__executeServer(opts));
var adminListPartnerFeedsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListPartnerFeedsFn_createServerFn_handler, async () => (await server()).adminListPartnerFeedsFn());
var adminSavePartnerFeedFn_createServerFn_handler = createServerRpc({
	id: "73e82d35dd1e4fc91a3bcff0b6dd0ef85aea2546de4ca3c56d78bdeb3fc08e0e",
	name: "adminSavePartnerFeedFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminSavePartnerFeedFn.__executeServer(opts));
var adminSavePartnerFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSavePartnerFeedFn_createServerFn_handler, async ({ data }) => (await server()).adminSavePartnerFeedFn({ data }));
var adminFetchPartnerFeedFn_createServerFn_handler = createServerRpc({
	id: "8643d3824f022fff9b8ae7b9e02c65d7bb4b56035794507ed6851e7f0e21d111",
	name: "adminFetchPartnerFeedFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => adminFetchPartnerFeedFn.__executeServer(opts));
var adminFetchPartnerFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminFetchPartnerFeedFn_createServerFn_handler, async ({ data }) => (await server()).adminFetchPartnerFeedFn({ data }));
var processAlertQueueFn_createServerFn_handler = createServerRpc({
	id: "3da3abcebdd40f60875a674ab8d60bf17587fc08e92dc054195785a4a86db8c1",
	name: "processAlertQueueFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => processAlertQueueFn.__executeServer(opts));
var processAlertQueueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(processAlertQueueFn_createServerFn_handler, async () => (await server()).processAlertQueueFn());
var processEmailOutboxFn_createServerFn_handler = createServerRpc({
	id: "34ad20a8bb291b5eb6c360acffa94dc6e74e790e58797f44745f4845acf36e19",
	name: "processEmailOutboxFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => processEmailOutboxFn.__executeServer(opts));
var processEmailOutboxFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(processEmailOutboxFn_createServerFn_handler, async () => (await server()).processEmailOutboxFn());
var runAutoRenewFn_createServerFn_handler = createServerRpc({
	id: "c855bb45444592af8705deda421447969375c1832a57a8b6a721d595b467f372",
	name: "runAutoRenewFn",
	filename: "src/lib/news/phase2-completion-function.ts"
}, (opts) => runAutoRenewFn.__executeServer(opts));
var runAutoRenewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(runAutoRenewFn_createServerFn_handler, async () => (await server()).runAutoRenewFn());
//#endregion
export { adminFetchPartnerFeedFn_createServerFn_handler, adminListFeatureRegistryFn_createServerFn_handler, adminListPartnerFeedsFn_createServerFn_handler, adminReorderNavFn_createServerFn_handler, adminSaveAlertProviderFn_createServerFn_handler, adminSaveFeatureRegistryFn_createServerFn_handler, adminSaveFeatureTermsFn_createServerFn_handler, adminSavePartnerFeedFn_createServerFn_handler, adminSetFeaturePaymentFn_createServerFn_handler, buyEventTicketsFn_createServerFn_handler, getLeadFormPublicFn_createServerFn_handler, listEventsFn_createServerFn_handler, processAlertQueueFn_createServerFn_handler, processEmailOutboxFn_createServerFn_handler, runAutoRenewFn_createServerFn_handler, startPremiumCheckoutFn_createServerFn_handler, subscribeSavedSearchFn_createServerFn_handler };

//# sourceMappingURL=phase2-completion-function-4MIAV2p6.js.map
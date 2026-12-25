import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/revenue-features-function.ts?tss-serverfn-split
var getFeatureRegistryFn_createServerFn_handler = createServerRpc({
	id: "aa4b7df02d61c2741d8b13ff07433d61f1475e81aac33c8a6dfb2190a089293d",
	name: "getFeatureRegistryFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getFeatureRegistryFn.__executeServer(opts));
var getFeatureRegistryFn = createServerFn({ method: "GET" }).handler(getFeatureRegistryFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getFeatureRegistryFn();
});
var getNavLinksFn_createServerFn_handler = createServerRpc({
	id: "ec3f6c9dd5cc9a474d9ff9aca6da432824cd27276bfcda766c2e8d862ec964e4",
	name: "getNavLinksFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getNavLinksFn.__executeServer(opts));
var getNavLinksFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getNavLinksFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getNavLinksFn({ data });
});
var getFeatureTermsFn_createServerFn_handler = createServerRpc({
	id: "120e3a1a5d85beeee945493386c58756264dc9134415496a7692b3911f99e477",
	name: "getFeatureTermsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getFeatureTermsFn.__executeServer(opts));
var getFeatureTermsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getFeatureTermsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getFeatureTerms(data);
});
var getAllFeatureTermsFn_createServerFn_handler = createServerRpc({
	id: "ad4772004c116c0b68d2130a13f252f6bcc6e167fae26e3d081c63771001d179",
	name: "getAllFeatureTermsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getAllFeatureTermsFn.__executeServer(opts));
var getAllFeatureTermsFn = createServerFn({ method: "GET" }).handler(getAllFeatureTermsFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getAllFeatureTerms();
});
var getFeaturePaymentMethodsFn_createServerFn_handler = createServerRpc({
	id: "97caa2b700f3d537040febcc81fe7d9c8725e09a76cd3941c22add5fed10a904",
	name: "getFeaturePaymentMethodsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getFeaturePaymentMethodsFn.__executeServer(opts));
var getFeaturePaymentMethodsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getFeaturePaymentMethodsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getFeaturePaymentMethodsFn({ data });
});
var getHomepageWidgetsFn_createServerFn_handler = createServerRpc({
	id: "a0c10c18ece59e673aa53612125355439b6542027764cc91cfabd8f981c217cc",
	name: "getHomepageWidgetsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getHomepageWidgetsFn.__executeServer(opts));
var getHomepageWidgetsFn = createServerFn({ method: "GET" }).handler(getHomepageWidgetsFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getHomepageWidgetsFn();
});
var getArticleRecommendationsFn_createServerFn_handler = createServerRpc({
	id: "b59f6b0e5c3ac9ddc6bff7098c19bc2d28d1148d4645866d14282836a843c904",
	name: "getArticleRecommendationsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getArticleRecommendationsFn.__executeServer(opts));
var getArticleRecommendationsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getArticleRecommendationsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getArticleRecommendationsFn({ data });
});
var listClassifiedsFn_createServerFn_handler = createServerRpc({
	id: "b4e26ae4de42c63afeb7b90100d3200c757cfc9e2401f3fb6f1a6c72a8261c6f",
	name: "listClassifiedsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => listClassifiedsFn.__executeServer(opts));
var listClassifiedsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listClassifiedsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).listClassifiedsFn({ data });
});
var getClassifiedFn_createServerFn_handler = createServerRpc({
	id: "4ffc0e669734728a20a3fb4ee0d2cf82df12474e729f2b101566980ec27cc2f9",
	name: "getClassifiedFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getClassifiedFn.__executeServer(opts));
var getClassifiedFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getClassifiedFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getClassifiedFn({ data });
});
var createClassifiedFn_createServerFn_handler = createServerRpc({
	id: "4a1f5b03b40e17dca49eae234eccada48741cefaf868d062dde8af6ef9adb855",
	name: "createClassifiedFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => createClassifiedFn.__executeServer(opts));
var createClassifiedFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createClassifiedFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).createClassifiedFn({ data });
});
var listCoursesFn_createServerFn_handler = createServerRpc({
	id: "5741177e5615dfd31adfaf6919b0fc6ff86829d2c3a817a5342537bad5b236be",
	name: "listCoursesFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => listCoursesFn.__executeServer(opts));
var listCoursesFn = createServerFn({ method: "GET" }).handler(listCoursesFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).listCoursesFn();
});
var getCourseFn_createServerFn_handler = createServerRpc({
	id: "d6ff2d10d69e0cfbb5bb396c455ae6d9a5a3cd439510f4cbd80fd3dc5ca837b6",
	name: "getCourseFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getCourseFn.__executeServer(opts));
var getCourseFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCourseFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getCourseFn({ data });
});
var listDirectoryFn_createServerFn_handler = createServerRpc({
	id: "cdb34949bb599f2d224dc141ad2f777c9d12772f73c93c20723650689e7abc03",
	name: "listDirectoryFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => listDirectoryFn.__executeServer(opts));
var listDirectoryFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listDirectoryFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).listDirectoryFn({ data });
});
var submitDirectoryFn_createServerFn_handler = createServerRpc({
	id: "2ad842fe3450779b73322fa7adfc43d96d4c8e335bb085b8e7ad0a14f0e94eda",
	name: "submitDirectoryFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => submitDirectoryFn.__executeServer(opts));
var submitDirectoryFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitDirectoryFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).submitDirectoryFn({ data });
});
var listNewsletterPlansFn_createServerFn_handler = createServerRpc({
	id: "98122748f2a376265ed5963ac96ac46384d511eceb47832f3da64614f09b913b",
	name: "listNewsletterPlansFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => listNewsletterPlansFn.__executeServer(opts));
var listNewsletterPlansFn = createServerFn({ method: "GET" }).handler(listNewsletterPlansFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).listNewsletterPlansFn();
});
var listLeadFormsFn_createServerFn_handler = createServerRpc({
	id: "29ee0449d278c65c9c052a651087419fb69e301ba6140f71c286663862f101c4",
	name: "listLeadFormsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => listLeadFormsFn.__executeServer(opts));
var listLeadFormsFn = createServerFn({ method: "GET" }).handler(listLeadFormsFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).listLeadFormsFn();
});
var submitLeadFn_createServerFn_handler = createServerRpc({
	id: "df0279fdb7ac4d57c497a2ab6fc5ae7ce94b0e10d3282ebf126c21c7d741884c",
	name: "submitLeadFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => submitLeadFn.__executeServer(opts));
var submitLeadFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitLeadFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).submitLeadFn({ data });
});
var submitSpaceRequestFn_createServerFn_handler = createServerRpc({
	id: "5c33202d37dccc2240a4f9d3e4f08234a28778e79201d4f32309b9510f1241dc",
	name: "submitSpaceRequestFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => submitSpaceRequestFn.__executeServer(opts));
var submitSpaceRequestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitSpaceRequestFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).submitSpaceRequestFn({ data });
});
var getAuthorVerifyBoostSettingsFn_createServerFn_handler = createServerRpc({
	id: "d010eea024854a6034d63a99fac30e9dc9eee7834f6979c8b9adddfc3f537bc2",
	name: "getAuthorVerifyBoostSettingsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => getAuthorVerifyBoostSettingsFn.__executeServer(opts));
var getAuthorVerifyBoostSettingsFn = createServerFn({ method: "GET" }).handler(getAuthorVerifyBoostSettingsFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).getAuthorVerifyBoostSettingsFn();
});
var requestAuthorVerifyBoostFn_createServerFn_handler = createServerRpc({
	id: "d59b68e28ae4ae883b0c6c381e062d071443283127e94feeec47e692e5570ce0",
	name: "requestAuthorVerifyBoostFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => requestAuthorVerifyBoostFn.__executeServer(opts));
var requestAuthorVerifyBoostFn = createServerFn({ method: "POST" }).validator((d) => d).handler(requestAuthorVerifyBoostFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).requestAuthorVerifyBoostFn({ data });
});
var tagUsersInPostFn_createServerFn_handler = createServerRpc({
	id: "f6b3f74655083ca18adb91663105abeadd37f12bfe81a6915dd4962c532b61e8",
	name: "tagUsersInPostFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => tagUsersInPostFn.__executeServer(opts));
var tagUsersInPostFn = createServerFn({ method: "POST" }).validator((d) => d).handler(tagUsersInPostFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).tagUsersInPostFn({ data });
});
var adminListFeaturesFn_createServerFn_handler = createServerRpc({
	id: "247dffabe79c4d1d1050986d0c23c23f81fff211dc6b3391f826c55205c69723",
	name: "adminListFeaturesFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminListFeaturesFn.__executeServer(opts));
var adminListFeaturesFn = createServerFn({ method: "GET" }).handler(adminListFeaturesFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminListFeaturesFn();
});
var adminSaveFeatureFn_createServerFn_handler = createServerRpc({
	id: "eaf69bcd22a7ee6c82f7be65461780f383ae4cc61354338ae6c251e016a8297c",
	name: "adminSaveFeatureFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminSaveFeatureFn.__executeServer(opts));
var adminSaveFeatureFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveFeatureFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminSaveFeatureFn({ data });
});
var adminSaveNavLinkFn_createServerFn_handler = createServerRpc({
	id: "91c6a93471d6ef5549d5ca14dcfb8f680dcf6a88e3fa25bde8528952ede1d65f",
	name: "adminSaveNavLinkFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminSaveNavLinkFn.__executeServer(opts));
var adminSaveNavLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveNavLinkFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminSaveNavLinkFn({ data });
});
var adminSaveFeatureTermsFn_createServerFn_handler = createServerRpc({
	id: "c598272830ad142c8cf12a78bcca78a1e6eb4b65b5f2a0a2da563786aefc5a11",
	name: "adminSaveFeatureTermsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminSaveFeatureTermsFn.__executeServer(opts));
var adminSaveFeatureTermsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveFeatureTermsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminSaveFeatureTermsFn({ data });
});
var adminSetFeaturePaymentFn_createServerFn_handler = createServerRpc({
	id: "a28b78f4de09f1dbbc4d34df7a5d2603575545f795c9cd96819c375b69066f63",
	name: "adminSetFeaturePaymentFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminSetFeaturePaymentFn.__executeServer(opts));
var adminSetFeaturePaymentFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetFeaturePaymentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminSetFeaturePaymentFn({ data });
});
var adminListSpaceRequestsFn_createServerFn_handler = createServerRpc({
	id: "f0bfd7807ee8533d13ca833a051d3021b9945af7927487aea6ab6b8b65eedae5",
	name: "adminListSpaceRequestsFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminListSpaceRequestsFn.__executeServer(opts));
var adminListSpaceRequestsFn = createServerFn({ method: "GET" }).handler(adminListSpaceRequestsFn_createServerFn_handler, async () => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminListSpaceRequestsFn();
});
var adminUpdateSpaceRequestFn_createServerFn_handler = createServerRpc({
	id: "318be532a7d2f16902c7ba4a32cefc7b3be7fd950a7f5c13d0d0c16535ca809d",
	name: "adminUpdateSpaceRequestFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminUpdateSpaceRequestFn.__executeServer(opts));
var adminUpdateSpaceRequestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminUpdateSpaceRequestFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminUpdateSpaceRequestFn({ data });
});
var adminModerateClassifiedFn_createServerFn_handler = createServerRpc({
	id: "cda5a30e22e07410324e0d478d875a9f734847925580424b251869565940247b",
	name: "adminModerateClassifiedFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminModerateClassifiedFn.__executeServer(opts));
var adminModerateClassifiedFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminModerateClassifiedFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminModerateClassifiedFn({ data });
});
var adminSaveCourseFn_createServerFn_handler = createServerRpc({
	id: "d0951855e205a2865a9118e11f5d0a633875d0bffe5e3ad995713a9d1e15749c",
	name: "adminSaveCourseFn",
	filename: "src/lib/news/revenue-features-function.ts"
}, (opts) => adminSaveCourseFn.__executeServer(opts));
var adminSaveCourseFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveCourseFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revenue-features.server-0zhD2FN5.js")).adminSaveCourseFn({ data });
});
//#endregion
export { adminListFeaturesFn_createServerFn_handler, adminListSpaceRequestsFn_createServerFn_handler, adminModerateClassifiedFn_createServerFn_handler, adminSaveCourseFn_createServerFn_handler, adminSaveFeatureFn_createServerFn_handler, adminSaveFeatureTermsFn_createServerFn_handler, adminSaveNavLinkFn_createServerFn_handler, adminSetFeaturePaymentFn_createServerFn_handler, adminUpdateSpaceRequestFn_createServerFn_handler, createClassifiedFn_createServerFn_handler, getAllFeatureTermsFn_createServerFn_handler, getArticleRecommendationsFn_createServerFn_handler, getAuthorVerifyBoostSettingsFn_createServerFn_handler, getClassifiedFn_createServerFn_handler, getCourseFn_createServerFn_handler, getFeaturePaymentMethodsFn_createServerFn_handler, getFeatureRegistryFn_createServerFn_handler, getFeatureTermsFn_createServerFn_handler, getHomepageWidgetsFn_createServerFn_handler, getNavLinksFn_createServerFn_handler, listClassifiedsFn_createServerFn_handler, listCoursesFn_createServerFn_handler, listDirectoryFn_createServerFn_handler, listLeadFormsFn_createServerFn_handler, listNewsletterPlansFn_createServerFn_handler, requestAuthorVerifyBoostFn_createServerFn_handler, submitDirectoryFn_createServerFn_handler, submitLeadFn_createServerFn_handler, submitSpaceRequestFn_createServerFn_handler, tagUsersInPostFn_createServerFn_handler };

//# sourceMappingURL=revenue-features-function-BJDUsHQG.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/product-sync-function.ts?tss-serverfn-split
var listProductSourcesFn_createServerFn_handler = createServerRpc({
	id: "3001364643da450e1a82589c5179250ad9353b08221a4ee339addba11d8edea8",
	name: "listProductSourcesFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => listProductSourcesFn.__executeServer(opts));
var listProductSourcesFn = createServerFn({ method: "GET" }).handler(listProductSourcesFn_createServerFn_handler, async () => {
	return (await import("./product-sync.server-DrLrtWNf.js")).listProductSourcesFn();
});
var connectProductSourceFn_createServerFn_handler = createServerRpc({
	id: "bdb36d7f50405a66408987a837ca417f2ddeb7fe863eabe113f734b37665158f",
	name: "connectProductSourceFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => connectProductSourceFn.__executeServer(opts));
var connectProductSourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(connectProductSourceFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).connectProductSourceFn({ data });
});
var disconnectProductSourceFn_createServerFn_handler = createServerRpc({
	id: "5a594ecbd4a35199e38ad3ca4e4bad9bf82af6a50dea759106c95f48dbbef1a7",
	name: "disconnectProductSourceFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => disconnectProductSourceFn.__executeServer(opts));
var disconnectProductSourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(disconnectProductSourceFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).disconnectProductSourceFn({ data });
});
var createManualProductFn_createServerFn_handler = createServerRpc({
	id: "fef0232b0449b3d40f4cf822835e41d0500c750ee0cc39cf0ec160c16020fb88",
	name: "createManualProductFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => createManualProductFn.__executeServer(opts));
var createManualProductFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createManualProductFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).createManualProductFn({ data });
});
var importCsvProductsFn_createServerFn_handler = createServerRpc({
	id: "2d485f4259e5e8642816f7d0f4d83c7fa79a40f1463fc32902326bfc6236b682",
	name: "importCsvProductsFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => importCsvProductsFn.__executeServer(opts));
var importCsvProductsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(importCsvProductsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).importCsvProductsFn({ data });
});
var syncXmlFeedFn_createServerFn_handler = createServerRpc({
	id: "f3203ec2861ad51e288b76715cd295ad4b3ccf8f5b4f94f75086f712f2ce874f",
	name: "syncXmlFeedFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => syncXmlFeedFn.__executeServer(opts));
var syncXmlFeedFn = createServerFn({ method: "POST" }).validator((d) => d).handler(syncXmlFeedFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).syncXmlFeedFn({ data });
});
var syncStoreSourceFn_createServerFn_handler = createServerRpc({
	id: "3be195aca110dad8d907f42565149d0e2bbaacb61aca3de960d70eb86ccea568",
	name: "syncStoreSourceFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => syncStoreSourceFn.__executeServer(opts));
var syncStoreSourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(syncStoreSourceFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).syncStoreSourceFn({ data });
});
var listProductsFn_createServerFn_handler = createServerRpc({
	id: "e36170c0a8d5ab9bd5dfca042852a256b30049923fda3c4a87e9c290c3f665eb",
	name: "listProductsFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => listProductsFn.__executeServer(opts));
var listProductsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listProductsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).listProductsFn({ data });
});
var recommendProductsForArticleFn_createServerFn_handler = createServerRpc({
	id: "0e1c033868a39c69d3f9adc2b79347c3dce89cd244586315c26a30eb3a52a969",
	name: "recommendProductsForArticleFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => recommendProductsForArticleFn.__executeServer(opts));
var recommendProductsForArticleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recommendProductsForArticleFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).recommendProductsForArticleFn({ data });
});
var setArticleProductLinkFn_createServerFn_handler = createServerRpc({
	id: "3dad49d3e5543ba97a62d40b13e70bdc34d6528cecfdb4bde2555822aec58de4",
	name: "setArticleProductLinkFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => setArticleProductLinkFn.__executeServer(opts));
var setArticleProductLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(setArticleProductLinkFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).setArticleProductLinkFn({ data });
});
var listArticleProductLinksFn_createServerFn_handler = createServerRpc({
	id: "ef0bee269f7c6063eb55e3a1656d2b677601ee9face962cc12ef444a3f2aa4f4",
	name: "listArticleProductLinksFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => listArticleProductLinksFn.__executeServer(opts));
var listArticleProductLinksFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listArticleProductLinksFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).listArticleProductLinksFn({ data });
});
var removeArticleProductLinkFn_createServerFn_handler = createServerRpc({
	id: "b425b4e682bc23ce04181badc7112c2dbb0d734024e890eddfb32b433cbfe71a",
	name: "removeArticleProductLinkFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => removeArticleProductLinkFn.__executeServer(opts));
var removeArticleProductLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(removeArticleProductLinkFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).removeArticleProductLinkFn({ data });
});
var applyAutoProductRecommendationsFn_createServerFn_handler = createServerRpc({
	id: "a92d4d196d5cf8056ce7f71258d494aa2491a97613be06721637ed03c811affa",
	name: "applyAutoProductRecommendationsFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => applyAutoProductRecommendationsFn.__executeServer(opts));
var applyAutoProductRecommendationsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(applyAutoProductRecommendationsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).applyAutoProductRecommendationsFn({ data });
});
var trackProductClickFn_createServerFn_handler = createServerRpc({
	id: "cf8ed48bcc38f77f342f81446232bb683d85137060eb571ed6f8e165cfc0ffed",
	name: "trackProductClickFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => trackProductClickFn.__executeServer(opts));
var trackProductClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackProductClickFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).trackProductClickFn({ data });
});
var trackProductImpressionFn_createServerFn_handler = createServerRpc({
	id: "64d46c3d4dc9a79829b741bdecc3cc66cbbc3a78a2c348b31823b3b2253da037",
	name: "trackProductImpressionFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => trackProductImpressionFn.__executeServer(opts));
var trackProductImpressionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackProductImpressionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).trackProductImpressionFn({ data });
});
var productAnalyticsFn_createServerFn_handler = createServerRpc({
	id: "7b25afeff9151279c04c3924d56a1e5c51d6226de36a82a5de794f734e64c2eb",
	name: "productAnalyticsFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => productAnalyticsFn.__executeServer(opts));
var productAnalyticsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(productAnalyticsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).productAnalyticsFn({ data });
});
var listSyncRunsFn_createServerFn_handler = createServerRpc({
	id: "5ed42c4dee1132d63bd4679b462adaed1ce6cfa66299a0580a10bca8ddbbcce7",
	name: "listSyncRunsFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => listSyncRunsFn.__executeServer(opts));
var listSyncRunsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listSyncRunsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).listSyncRunsFn({ data });
});
var listProductSyncPlansFn_createServerFn_handler = createServerRpc({
	id: "3c29c70de0b7227c1ea47d81b3bdbdaf7f786634bcb637eab399d38ebffc7a24",
	name: "listProductSyncPlansFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => listProductSyncPlansFn.__executeServer(opts));
var listProductSyncPlansFn = createServerFn({ method: "GET" }).handler(listProductSyncPlansFn_createServerFn_handler, async () => {
	return (await import("./product-sync.server-DrLrtWNf.js")).listProductSyncPlansFn();
});
var myProductSyncBillingFn_createServerFn_handler = createServerRpc({
	id: "fe259277870e3e7290561cf75a45e4056857ecbdc8e23984208dfe4014de1139",
	name: "myProductSyncBillingFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => myProductSyncBillingFn.__executeServer(opts));
var myProductSyncBillingFn = createServerFn({ method: "GET" }).handler(myProductSyncBillingFn_createServerFn_handler, async () => {
	return (await import("./product-sync.server-DrLrtWNf.js")).myProductSyncBillingFn();
});
var subscribeProductSyncPlanFn_createServerFn_handler = createServerRpc({
	id: "ac382947bf1ac53fbd44294ab3d1bd570b27a56d59432d65f12004cebae942e7",
	name: "subscribeProductSyncPlanFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => subscribeProductSyncPlanFn.__executeServer(opts));
var subscribeProductSyncPlanFn = createServerFn({ method: "POST" }).validator((d) => d).handler(subscribeProductSyncPlanFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).subscribeProductSyncPlanFn({ data });
});
var buyProductPlacementFn_createServerFn_handler = createServerRpc({
	id: "88a617e92bea98df208328d63b1e172991e3a9ee38ffc9fc1c5471e5f0c6ba87",
	name: "buyProductPlacementFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => buyProductPlacementFn.__executeServer(opts));
var buyProductPlacementFn = createServerFn({ method: "POST" }).validator((d) => d).handler(buyProductPlacementFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).buyProductPlacementFn({ data });
});
var adminSetProductSyncSettingsFn_createServerFn_handler = createServerRpc({
	id: "208213d626068f6b0db3c1a084444f38ffaf0253ae2dc040cf303b154ff31de1",
	name: "adminSetProductSyncSettingsFn",
	filename: "src/lib/news/product-sync-function.ts"
}, (opts) => adminSetProductSyncSettingsFn.__executeServer(opts));
var adminSetProductSyncSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetProductSyncSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./product-sync.server-DrLrtWNf.js")).adminSetProductSyncSettingsFn({ data });
});
//#endregion
export { adminSetProductSyncSettingsFn_createServerFn_handler, applyAutoProductRecommendationsFn_createServerFn_handler, buyProductPlacementFn_createServerFn_handler, connectProductSourceFn_createServerFn_handler, createManualProductFn_createServerFn_handler, disconnectProductSourceFn_createServerFn_handler, importCsvProductsFn_createServerFn_handler, listArticleProductLinksFn_createServerFn_handler, listProductSourcesFn_createServerFn_handler, listProductSyncPlansFn_createServerFn_handler, listProductsFn_createServerFn_handler, listSyncRunsFn_createServerFn_handler, myProductSyncBillingFn_createServerFn_handler, productAnalyticsFn_createServerFn_handler, recommendProductsForArticleFn_createServerFn_handler, removeArticleProductLinkFn_createServerFn_handler, setArticleProductLinkFn_createServerFn_handler, subscribeProductSyncPlanFn_createServerFn_handler, syncStoreSourceFn_createServerFn_handler, syncXmlFeedFn_createServerFn_handler, trackProductClickFn_createServerFn_handler, trackProductImpressionFn_createServerFn_handler };

//# sourceMappingURL=product-sync-function-BN5AxtY_.js.map
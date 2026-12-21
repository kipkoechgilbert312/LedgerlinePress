import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
//#region src/lib/news/product-sync-function.ts
var listProductSourcesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3001364643da450e1a82589c5179250ad9353b08221a4ee339addba11d8edea8"));
var connectProductSourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("bdb36d7f50405a66408987a837ca417f2ddeb7fe863eabe113f734b37665158f"));
var disconnectProductSourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5a594ecbd4a35199e38ad3ca4e4bad9bf82af6a50dea759106c95f48dbbef1a7"));
var createManualProductFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("fef0232b0449b3d40f4cf822835e41d0500c750ee0cc39cf0ec160c16020fb88"));
var importCsvProductsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("2d485f4259e5e8642816f7d0f4d83c7fa79a40f1463fc32902326bfc6236b682"));
var syncXmlFeedFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("f3203ec2861ad51e288b76715cd295ad4b3ccf8f5b4f94f75086f712f2ce874f"));
var syncStoreSourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("3be195aca110dad8d907f42565149d0e2bbaacb61aca3de960d70eb86ccea568"));
var listProductsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("e36170c0a8d5ab9bd5dfca042852a256b30049923fda3c4a87e9c290c3f665eb"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("0e1c033868a39c69d3f9adc2b79347c3dce89cd244586315c26a30eb3a52a969"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("3dad49d3e5543ba97a62d40b13e70bdc34d6528cecfdb4bde2555822aec58de4"));
var listArticleProductLinksFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("ef0bee269f7c6063eb55e3a1656d2b677601ee9face962cc12ef444a3f2aa4f4"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b425b4e682bc23ce04181badc7112c2dbb0d734024e890eddfb32b433cbfe71a"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("a92d4d196d5cf8056ce7f71258d494aa2491a97613be06721637ed03c811affa"));
var trackProductClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("cf8ed48bcc38f77f342f81446232bb683d85137060eb571ed6f8e165cfc0ffed"));
var trackProductImpressionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("64d46c3d4dc9a79829b741bdecc3cc66cbbc3a78a2c348b31823b3b2253da037"));
var productAnalyticsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("7b25afeff9151279c04c3924d56a1e5c51d6226de36a82a5de794f734e64c2eb"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("5ed42c4dee1132d63bd4679b462adaed1ce6cfa66299a0580a10bca8ddbbcce7"));
var listProductSyncPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3c29c70de0b7227c1ea47d81b3bdbdaf7f786634bcb637eab399d38ebffc7a24"));
var myProductSyncBillingFn = createServerFn({ method: "GET" }).handler(createSsrRpc("fe259277870e3e7290561cf75a45e4056857ecbdc8e23984208dfe4014de1139"));
var subscribeProductSyncPlanFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ac382947bf1ac53fbd44294ab3d1bd570b27a56d59432d65f12004cebae942e7"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("88a617e92bea98df208328d63b1e172991e3a9ee38ffc9fc1c5471e5f0c6ba87"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("208213d626068f6b0db3c1a084444f38ffaf0253ae2dc040cf303b154ff31de1"));
//#endregion
export { listArticleProductLinksFn as a, listProductsFn as c, subscribeProductSyncPlanFn as d, syncStoreSourceFn as f, trackProductImpressionFn as h, importCsvProductsFn as i, myProductSyncBillingFn as l, trackProductClickFn as m, createManualProductFn as n, listProductSourcesFn as o, syncXmlFeedFn as p, disconnectProductSourceFn as r, listProductSyncPlansFn as s, connectProductSourceFn as t, productAnalyticsFn as u };

//# sourceMappingURL=product-sync-function-Ch96HO6A.js.map
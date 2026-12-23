import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/product-sync.server.ts
/**
* Product-to-Article Linking & Automatic Product Sync
* Sources: Shopify · WooCommerce · XML feed · Manual/CSV
*/
var listProductSourcesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6276cebeb526a4134580df6b4c46789642e6a4975e7af5074a64ea3b074d2e6f"));
var connectProductSourceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f0d154da0064a50b5b2067b566420581a445597c60bb9308562e7c87cf64bcbc"));
var disconnectProductSourceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a438649464a5916695fe4d7ba8c1571ca4918886cc3373b675f4443b7acb8151"));
var createManualProductFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("38bf1014740656a770b9d26ccc547840d9fe2e1a2cd86a074ba9e3891e537731"));
var importCsvProductsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("990985aeb4282831bd4f53198993ff5321b95d6e4c1d19644ee6c4923aa2fc38"));
var syncXmlFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("816522dd51a77a69776681a0bbf4f4400407d53df3a704ed6e355444fe89e8d1"));
var syncStoreSourceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c45330c86922c13237d0a0866a831e8543a78d995a86905a28540928a54331f6"));
var listProductsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("855435c52403f5e9cc1c7fb634c232e58c5cab6224a2f9c1c6b4ad9f07783cc4"));
var recommendProductsForArticleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e85f70729f64e8a2385f9956088757cba7bf383e48d741bbec55daf9e44c491d"));
var setArticleProductLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f2fc1059c8f3ce37fcf5414ff71bdb080a579032da629e13b7144bf82323415a"));
var listArticleProductLinksFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("b1aafff55ab5afcbae5ad18d821c8f61fffa09fd4e2ca071410f72373724e196"));
var removeArticleProductLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("076fd3bd0c4feaa1186c68b29f898ded627abc143b3c0920822b0c6a4e432767"));
/** Apply auto recommendations as suggested placements (editor approves) */
var applyAutoProductRecommendationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8f1f06582f657f8f16f2a546a8d54b1e73179256230bfcab9b3952ee44b47fc7"));
var trackProductClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("6dac554f4cf637d3b7c0fb679f872fec4d924d92930a206676b1fd5591917ee6"));
var trackProductImpressionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ed9a222d01e99ef9bc903f2900d307b1a52394d1c92d78dfe0cd3bdd6b8af13a"));
var productAnalyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("98f628c2b8e4b9f5bbe6d547e6e733d93195ebec048a8812958b9ec0559ab7a5"));
var listSyncRunsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("029a64a844afdf3a8a722b201a3bfb0fda5ffbc4f649fcd7250f091bfbc8c038"));
var listProductSyncPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("15534b8a6be5e3abb527350e0893659c34f8dd264179fb0313a93526dfdb3927"));
var myProductSyncBillingFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4b2361ea90b4557586bd5ee87bfd283cd2688a7a81de6caadd62875adde44033"));
var subscribeProductSyncPlanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5ba416213e8bb77de6171f9f596e1c2fd604ce608acda0d11b395db68cfeab74"));
/** Pay per article placement when over plan limit or as sponsored slot */
var buyProductPlacementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("da2cbfa6af3ec36bbf448f862a09dff518d6a842c4b280902d97f0babf453b85"));
var adminSetProductSyncSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ca167beec3a0eb384f82d379795a83c6ff5e96e7f19512c9f936f7616bdba2b2"));
//#endregion
export { adminSetProductSyncSettingsFn, applyAutoProductRecommendationsFn, buyProductPlacementFn, connectProductSourceFn, createManualProductFn, disconnectProductSourceFn, importCsvProductsFn, listArticleProductLinksFn, listProductSourcesFn, listProductSyncPlansFn, listProductsFn, listSyncRunsFn, myProductSyncBillingFn, productAnalyticsFn, recommendProductsForArticleFn, removeArticleProductLinkFn, setArticleProductLinkFn, subscribeProductSyncPlanFn, syncStoreSourceFn, syncXmlFeedFn, trackProductClickFn, trackProductImpressionFn };

//# sourceMappingURL=product-sync.server-BSifumkW.js.map
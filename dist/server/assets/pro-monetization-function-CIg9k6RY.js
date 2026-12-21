import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/pro-monetization-function.ts
var listInvoicePlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("56b12cb80914f6a73cf2b505c1e2e0d59fdfe7a2bf96e5523302e9a53c22b821"));
var subscribeInvoicePlanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d904d0c8c87ef85d6accd56861d3089fd804458a7b504208c65e83a345734147"));
var createFreelancerInvoiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e1bcf9ffc1a4740ab67b26b311204ddda37d592fda601bd5480c6e42f09ca813"));
var myInvoicesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b798a562d6b71f202ec626227274fddca67e1798f4bffdb939fe8fba0cf7b8dd"));
var sendArticleTipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("56f8175d926afc00f8e605ffb64bae69be80873d097b50f664d8ab412b98ec37"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bb14a54740a4f2eb82f18e2b193a5f182f1e984f582b265be63c227c9d93cf0f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("25f08fdbe924412a1a9bbb831037c373d873654643e5b5e82106801320233c40"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e69694bbdfc9acc48617c9979fabb1d0ade183d051ddae9d2daa55ac57de7846"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("77eca3b188da9edc3601a9377758bb9aed320afd6a4f78a5ccb4a69170a4d0c4"));
var listVirtualGoodsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("8f617d7e02640c340261b1044233ffdf26747e74203f8c51ffcfe099392a3c86"));
var buyVirtualGoodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a8a29f9e401212b3550dc943964722aa95422d6fc1b9894a6614d04ed4729692"));
var myInventoryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("cc4caafbf50d521c593658807028cf98f6a88292e1e6b33d7456d653d515549d"));
var equipVirtualGoodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cbe3bdc6b12f2111fcd01205679eb1b98e56c129794534d1c87fb8e7074a9fdb"));
var setGroupPricingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f5b78e64936769b3969820b73164848790b3b02fc010a8c4e0f1c8a3c22a28d0"));
var joinPaidGroupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3c1f9c93e482e29a1470f419436c0842642f442eea4cc7f50bbc7ad371de4639"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("403dd2a708f9875985029afd35398facc26f200e1bd0f005b32cd32ef5ca2428"));
//#endregion
export { listInvoicePlansFn as a, myInvoicesFn as c, subscribeInvoicePlanFn as d, joinPaidGroupFn as i, sendArticleTipFn as l, createFreelancerInvoiceFn as n, listVirtualGoodsFn as o, equipVirtualGoodFn as r, myInventoryFn as s, buyVirtualGoodFn as t, setGroupPricingFn as u };

//# sourceMappingURL=pro-monetization-function-CIg9k6RY.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/pro-monetization-function.ts?tss-serverfn-split
var server = () => import("./pro-monetization.server-BO4fybRL.js");
var listInvoicePlansFn_createServerFn_handler = createServerRpc({
	id: "56b12cb80914f6a73cf2b505c1e2e0d59fdfe7a2bf96e5523302e9a53c22b821",
	name: "listInvoicePlansFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => listInvoicePlansFn.__executeServer(opts));
var listInvoicePlansFn = createServerFn({ method: "GET" }).handler(listInvoicePlansFn_createServerFn_handler, async () => (await server()).listInvoicePlansFn());
var subscribeInvoicePlanFn_createServerFn_handler = createServerRpc({
	id: "d904d0c8c87ef85d6accd56861d3089fd804458a7b504208c65e83a345734147",
	name: "subscribeInvoicePlanFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => subscribeInvoicePlanFn.__executeServer(opts));
var subscribeInvoicePlanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(subscribeInvoicePlanFn_createServerFn_handler, async ({ data }) => (await server()).subscribeInvoicePlanFn({ data }));
var createFreelancerInvoiceFn_createServerFn_handler = createServerRpc({
	id: "e1bcf9ffc1a4740ab67b26b311204ddda37d592fda601bd5480c6e42f09ca813",
	name: "createFreelancerInvoiceFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => createFreelancerInvoiceFn.__executeServer(opts));
var createFreelancerInvoiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createFreelancerInvoiceFn_createServerFn_handler, async ({ data }) => (await server()).createFreelancerInvoiceFn({ data }));
var myInvoicesFn_createServerFn_handler = createServerRpc({
	id: "b798a562d6b71f202ec626227274fddca67e1798f4bffdb939fe8fba0cf7b8dd",
	name: "myInvoicesFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => myInvoicesFn.__executeServer(opts));
var myInvoicesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myInvoicesFn_createServerFn_handler, async () => (await server()).myInvoicesFn());
var sendArticleTipFn_createServerFn_handler = createServerRpc({
	id: "56f8175d926afc00f8e605ffb64bae69be80873d097b50f664d8ab412b98ec37",
	name: "sendArticleTipFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => sendArticleTipFn.__executeServer(opts));
var sendArticleTipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(sendArticleTipFn_createServerFn_handler, async ({ data }) => (await server()).sendArticleTipFn({ data }));
var confirmArticleTipFn_createServerFn_handler = createServerRpc({
	id: "bb14a54740a4f2eb82f18e2b193a5f182f1e984f582b265be63c227c9d93cf0f",
	name: "confirmArticleTipFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => confirmArticleTipFn.__executeServer(opts));
var confirmArticleTipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(confirmArticleTipFn_createServerFn_handler, async ({ data }) => (await server()).confirmArticleTipFn({ data }));
var setPaidDmSettingsFn_createServerFn_handler = createServerRpc({
	id: "25f08fdbe924412a1a9bbb831037c373d873654643e5b5e82106801320233c40",
	name: "setPaidDmSettingsFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => setPaidDmSettingsFn.__executeServer(opts));
var setPaidDmSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setPaidDmSettingsFn_createServerFn_handler, async ({ data }) => (await server()).setPaidDmSettingsFn({ data }));
var unlockPaidDmFn_createServerFn_handler = createServerRpc({
	id: "e69694bbdfc9acc48617c9979fabb1d0ade183d051ddae9d2daa55ac57de7846",
	name: "unlockPaidDmFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => unlockPaidDmFn.__executeServer(opts));
var unlockPaidDmFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(unlockPaidDmFn_createServerFn_handler, async ({ data }) => (await server()).unlockPaidDmFn({ data }));
var canMessageUserFn_createServerFn_handler = createServerRpc({
	id: "77eca3b188da9edc3601a9377758bb9aed320afd6a4f78a5ccb4a69170a4d0c4",
	name: "canMessageUserFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => canMessageUserFn.__executeServer(opts));
var canMessageUserFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(canMessageUserFn_createServerFn_handler, async ({ data }) => (await server()).canMessageUserFn({ data }));
var listVirtualGoodsFn_createServerFn_handler = createServerRpc({
	id: "8f617d7e02640c340261b1044233ffdf26747e74203f8c51ffcfe099392a3c86",
	name: "listVirtualGoodsFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => listVirtualGoodsFn.__executeServer(opts));
var listVirtualGoodsFn = createServerFn({ method: "GET" }).handler(listVirtualGoodsFn_createServerFn_handler, async () => (await server()).listVirtualGoodsFn());
var buyVirtualGoodFn_createServerFn_handler = createServerRpc({
	id: "a8a29f9e401212b3550dc943964722aa95422d6fc1b9894a6614d04ed4729692",
	name: "buyVirtualGoodFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => buyVirtualGoodFn.__executeServer(opts));
var buyVirtualGoodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(buyVirtualGoodFn_createServerFn_handler, async ({ data }) => (await server()).buyVirtualGoodFn({ data }));
var myInventoryFn_createServerFn_handler = createServerRpc({
	id: "cc4caafbf50d521c593658807028cf98f6a88292e1e6b33d7456d653d515549d",
	name: "myInventoryFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => myInventoryFn.__executeServer(opts));
var myInventoryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myInventoryFn_createServerFn_handler, async () => (await server()).myInventoryFn());
var equipVirtualGoodFn_createServerFn_handler = createServerRpc({
	id: "cbe3bdc6b12f2111fcd01205679eb1b98e56c129794534d1c87fb8e7074a9fdb",
	name: "equipVirtualGoodFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => equipVirtualGoodFn.__executeServer(opts));
var equipVirtualGoodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(equipVirtualGoodFn_createServerFn_handler, async ({ data }) => (await server()).equipVirtualGoodFn({ data }));
var setGroupPricingFn_createServerFn_handler = createServerRpc({
	id: "f5b78e64936769b3969820b73164848790b3b02fc010a8c4e0f1c8a3c22a28d0",
	name: "setGroupPricingFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => setGroupPricingFn.__executeServer(opts));
var setGroupPricingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setGroupPricingFn_createServerFn_handler, async ({ data }) => (await server()).setGroupPricingFn({ data }));
var joinPaidGroupFn_createServerFn_handler = createServerRpc({
	id: "3c1f9c93e482e29a1470f419436c0842642f442eea4cc7f50bbc7ad371de4639",
	name: "joinPaidGroupFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => joinPaidGroupFn.__executeServer(opts));
var joinPaidGroupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(joinPaidGroupFn_createServerFn_handler, async ({ data }) => (await server()).joinPaidGroupFn({ data }));
var adminSetMarketplaceFeeFn_createServerFn_handler = createServerRpc({
	id: "403dd2a708f9875985029afd35398facc26f200e1bd0f005b32cd32ef5ca2428",
	name: "adminSetMarketplaceFeeFn",
	filename: "src/lib/news/pro-monetization-function.ts"
}, (opts) => adminSetMarketplaceFeeFn.__executeServer(opts));
var adminSetMarketplaceFeeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetMarketplaceFeeFn_createServerFn_handler, async ({ data }) => (await server()).adminSetMarketplaceFeeFn({ data }));
//#endregion
export { adminSetMarketplaceFeeFn_createServerFn_handler, buyVirtualGoodFn_createServerFn_handler, canMessageUserFn_createServerFn_handler, confirmArticleTipFn_createServerFn_handler, createFreelancerInvoiceFn_createServerFn_handler, equipVirtualGoodFn_createServerFn_handler, joinPaidGroupFn_createServerFn_handler, listInvoicePlansFn_createServerFn_handler, listVirtualGoodsFn_createServerFn_handler, myInventoryFn_createServerFn_handler, myInvoicesFn_createServerFn_handler, sendArticleTipFn_createServerFn_handler, setGroupPricingFn_createServerFn_handler, setPaidDmSettingsFn_createServerFn_handler, subscribeInvoicePlanFn_createServerFn_handler, unlockPaidDmFn_createServerFn_handler };

//# sourceMappingURL=pro-monetization-function-DYWqbAK3.js.map
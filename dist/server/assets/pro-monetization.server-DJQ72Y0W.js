import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/pro-monetization.server.ts
/**
* Invoice tool, article tips, paid DMs, virtual shop, paid groups.
*/
var listInvoicePlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3f5b1ac9981b797eb185f93873fe9313adc0faa354ec3ed517931bd79a301471"));
var subscribeInvoicePlanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f2bd3ac4e31e8fe33c30dc3d1ef7b0a74f349a4de69ea3aa378a090679970b59"));
var createFreelancerInvoiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4c0f5fa93a8385070908fa398a5e71942d6041842629392c1990afa2fcd2efba"));
var myInvoicesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9b0cdefeb09aefeb29b2651855efeeb1243ef61a6c6d46cafc8819a5c07f7735"));
var sendArticleTipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("847b1dcaa8cc00d23aa1676b6f9d6a9377f44785406b1bc0ba831145987da3bd"));
var confirmArticleTipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("26e815f61799de1eb9f97e20d6453ac2dc4f8bc28f0544346bf74a2c46217f41"));
var setPaidDmSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bb40d6f074fd312f56732d493898a22760e525a63261ae88c36234d527fdb858"));
var unlockPaidDmFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4d2508802871b80c0d1e427aa266ab20729bc3a561313fc09c3bfa5125973103"));
var canMessageUserFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6de86c58c4376d6ddbe41eb471a39a427f44ed760ceff8573823a91b444b0ec6"));
var listVirtualGoodsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("9aba6a7a06b15199a101e988f73ce2f69c357990d2a81d164fdaf5108a9195e0"));
var buyVirtualGoodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5b88159397bf8d8711cb6dcbbd909dd75d39da9ed4192ab137ca09b8f330fc92"));
var myInventoryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("adaf8f37e191f5a0eac73da261e951c612a4da9bfeca7c2d1781d257b65386ac"));
var equipVirtualGoodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8a5ba8d602e0ecf0bd91ae5dad6845a6310175f646450dc3f4e5ea9890957075"));
var setGroupPricingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c9ad4a1cff58453409c2e90969a967900eabd4702d1136e6aff575877ad13138"));
var joinPaidGroupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("394e6684e90f8a621ea00613b0f18d9fcb01425b246588d09665651cce32bd48"));
var adminSetMarketplaceFeeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("562bd604c697bef9e17f698c462e1104783453b1bf59934e8e41ab3bc203ecdd"));
//#endregion
export { adminSetMarketplaceFeeFn, buyVirtualGoodFn, canMessageUserFn, confirmArticleTipFn, createFreelancerInvoiceFn, equipVirtualGoodFn, joinPaidGroupFn, listInvoicePlansFn, listVirtualGoodsFn, myInventoryFn, myInvoicesFn, sendArticleTipFn, setGroupPricingFn, setPaidDmSettingsFn, subscribeInvoicePlanFn, unlockPaidDmFn };

//# sourceMappingURL=pro-monetization.server-DJQ72Y0W.js.map
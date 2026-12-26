import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
//#region src/lib/news/minishop-complete-function.ts
var buyerAcknowledgeFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("00f18084d6b2bd2bb1543ab2bb6d731670ca9d841c6754af579e521634fb53e8"));
var sellerMiniShopDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("033543ece5413c89b99ce245d8e6b0b513fa706be9bf3dabbc05f787718752e3"));
createServerFn({ method: "GET" }).handler(createSsrRpc("411873e6e1155b40c8d924612f8c29484ae3c59a242f59af5a8945b3677e3141"));
var sellerSaveProductFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("d0b455c013925c804229db793639f8b847e0ff971453031c288baf3cdcf15ff6"));
var submitSellerVerificationFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("59ca6b69740f21674190fb569323918170eac5672f77349de2c5e93f8d89f70d"));
var saveSellerPayoutFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("b7e746b2bbd2817a572cdb1ed9174ca8484e60a6e8654d80378925e85bfb0392"));
var sellerSetTrackingFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("fcfe284434d3903dd80172ac3c075650e43ed4d47d311f78b8e6ca5b96872d52"));
//#endregion
export { sellerSetTrackingFn as a, sellerSaveProductFn as i, saveSellerPayoutFn as n, submitSellerVerificationFn as o, sellerMiniShopDashboardFn as r, buyerAcknowledgeFn as t };

//# sourceMappingURL=minishop-complete-function-DIiOauou.js.map
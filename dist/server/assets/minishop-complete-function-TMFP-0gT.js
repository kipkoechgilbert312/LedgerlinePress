import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/minishop-complete-function.ts?tss-serverfn-split
var server = () => import("./minishop-complete.server-z_CDQ4dN.js");
var buyerAcknowledgeFn_createServerFn_handler = createServerRpc({
	id: "00f18084d6b2bd2bb1543ab2bb6d731670ca9d841c6754af579e521634fb53e8",
	name: "buyerAcknowledgeFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => buyerAcknowledgeFn.__executeServer(opts));
var buyerAcknowledgeFn = createServerFn({ method: "POST" }).validator((data) => data).handler(buyerAcknowledgeFn_createServerFn_handler, async ({ data }) => (await server()).buyerAcknowledgeFn({ data }));
var sellerMiniShopDashboardFn_createServerFn_handler = createServerRpc({
	id: "033543ece5413c89b99ce245d8e6b0b513fa706be9bf3dabbc05f787718752e3",
	name: "sellerMiniShopDashboardFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => sellerMiniShopDashboardFn.__executeServer(opts));
var sellerMiniShopDashboardFn = createServerFn({ method: "GET" }).handler(sellerMiniShopDashboardFn_createServerFn_handler, async () => (await server()).sellerMiniShopDashboardFn());
var getMiniShopTermsFn_createServerFn_handler = createServerRpc({
	id: "411873e6e1155b40c8d924612f8c29484ae3c59a242f59af5a8945b3677e3141",
	name: "getMiniShopTermsFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => getMiniShopTermsFn.__executeServer(opts));
var getMiniShopTermsFn = createServerFn({ method: "GET" }).handler(getMiniShopTermsFn_createServerFn_handler, async () => (await server()).getMiniShopTermsFn());
var sellerSaveProductFn_createServerFn_handler = createServerRpc({
	id: "d0b455c013925c804229db793639f8b847e0ff971453031c288baf3cdcf15ff6",
	name: "sellerSaveProductFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => sellerSaveProductFn.__executeServer(opts));
var sellerSaveProductFn = createServerFn({ method: "POST" }).validator((data) => data).handler(sellerSaveProductFn_createServerFn_handler, async ({ data }) => (await server()).sellerSaveProductFn({ data }));
var submitSellerVerificationFn_createServerFn_handler = createServerRpc({
	id: "59ca6b69740f21674190fb569323918170eac5672f77349de2c5e93f8d89f70d",
	name: "submitSellerVerificationFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => submitSellerVerificationFn.__executeServer(opts));
var submitSellerVerificationFn = createServerFn({ method: "POST" }).validator((data) => data).handler(submitSellerVerificationFn_createServerFn_handler, async ({ data }) => (await server()).submitSellerVerificationFn({ data }));
var saveSellerPayoutFn_createServerFn_handler = createServerRpc({
	id: "b7e746b2bbd2817a572cdb1ed9174ca8484e60a6e8654d80378925e85bfb0392",
	name: "saveSellerPayoutFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => saveSellerPayoutFn.__executeServer(opts));
var saveSellerPayoutFn = createServerFn({ method: "POST" }).validator((data) => data).handler(saveSellerPayoutFn_createServerFn_handler, async ({ data }) => (await server()).saveSellerPayoutFn({ data }));
var sellerSetTrackingFn_createServerFn_handler = createServerRpc({
	id: "fcfe284434d3903dd80172ac3c075650e43ed4d47d311f78b8e6ca5b96872d52",
	name: "sellerSetTrackingFn",
	filename: "src/lib/news/minishop-complete-function.ts"
}, (opts) => sellerSetTrackingFn.__executeServer(opts));
var sellerSetTrackingFn = createServerFn({ method: "POST" }).validator((data) => data).handler(sellerSetTrackingFn_createServerFn_handler, async ({ data }) => (await server()).sellerSetTrackingFn({ data }));
//#endregion
export { buyerAcknowledgeFn_createServerFn_handler, getMiniShopTermsFn_createServerFn_handler, saveSellerPayoutFn_createServerFn_handler, sellerMiniShopDashboardFn_createServerFn_handler, sellerSaveProductFn_createServerFn_handler, sellerSetTrackingFn_createServerFn_handler, submitSellerVerificationFn_createServerFn_handler };

//# sourceMappingURL=minishop-complete-function-TMFP-0gT.js.map
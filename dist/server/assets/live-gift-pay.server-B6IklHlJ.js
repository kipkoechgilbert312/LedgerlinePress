import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/live-gift-pay.server.ts
/**
* TikTok-style LIVE gifts with payment prompt:
* select gift → choose pay method (points / wallet / M-Pesa) → confirm → deliver.
*/
/** Deliver gift after payment confirmed */
var listLiveGiftsCatalogRichFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7ef696593ed4e43f3bbbb38b22aaca7595fbf515053259ea6b48a248648f5c30"));
/**
* Start gift checkout — returns order + payment options.
* Does not deliver until pay confirmed (except points/wallet which settle immediately).
*/
var startLiveGiftCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9a1c1be50c979c00fcb5b7d98f2f8ad2eed74bdda9059b41e0dff53f0b8210d6"));
/** Confirm gift after external payment (M-Pesa callback or admin) */
var confirmLiveGiftOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("928c2063a713481937bae630e09377ecc4445f5f37b175b753653df0285700d8"));
var getLiveGiftOrderStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("69fecdf84aee5bff043d9ca0bf7f30d427c7bb457ca3ad9e1bd58959a2c0e168"));
//#endregion
export { confirmLiveGiftOrderFn, getLiveGiftOrderStatusFn, listLiveGiftsCatalogRichFn, startLiveGiftCheckoutFn };

//# sourceMappingURL=live-gift-pay.server-B6IklHlJ.js.map
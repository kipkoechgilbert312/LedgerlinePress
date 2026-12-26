import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/minishop-complete.server.ts
/**
* Mini-shop escrow: verification, seller dashboard analytics, products,
* LedgerlinePress collects payment → fee → seller payout details,
* delivery tracking, buyer ack, invoices.
*/
var getMiniShopTermsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0562e43ea0e17dd7224d94c4faf4475f6499878dde0db6ad74a0b50cfb7f91dc"));
var adminSaveMiniShopComplianceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("115c7dae908cf86867d819686a33f029a63396dbdf8754962f9641dd23c89a28"));
var submitSellerVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b6402e123f48ca9123a2bde27acc884fac5b62d1d182efbf8be25a87c0b9c4a"));
var adminReviewSellerVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2c9d9d838e7d7cb8eb9aedd9ff311e0cfbeeb84968e17766c303872f18fe2c80"));
var saveSellerPayoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6da6d88647326240e7b3c8bf8f27efc3cb0707fd72841031aa5174d98ea43239"));
var sellerSaveProductFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4e8e3d9b2beae02563a4595e2b9be1e61f982b64554cfa703e7ab515dbcacb7b"));
var trackProductEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("1e08e7aeefdef06cf8e96fc544e4a01b7b9f9a75edfcc0711da10ed2fe505865"));
var createMarketOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fc60e2c1ff85cb57f42759f1e8b73f755583f8cd70730243600390170a4cbe1a"));
/** Called after STK/payment success — funds held by LedgerlinePress */
var fulfillMarketOrderPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b3990ab44ca1043fde4734a38970ef7b34c0890480fdac1022963a940b86a5f5"));
var sellerSetTrackingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("72e247e9e49b665ad1a4f38fe97099735ac7fcbb6d7bdd6dae1378752fbcc50a"));
var buyerAcknowledgeFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d3226942826c1532d2e3fa11cd630cfc4d983e00c17d059434ab8a98cf67791a"));
var sellerMiniShopDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ad8fcc6a48d75782782e90d9a38208d96a271aa9da861186cf1f45d938f1685e"));
var buyerOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e622338d2a8e3c106e66293597a44ec4bfa027baff9a2a5f19e90458bf1af792"));
var banSellerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fe159b8669f3d2d792a22c6d662d7bc0c25dfd3ac98009c68551e2902ee0b5ec"));
//#endregion
export { adminReviewSellerVerificationFn, adminSaveMiniShopComplianceFn, banSellerFn, buyerAcknowledgeFn, buyerOrdersFn, createMarketOrderFn, fulfillMarketOrderPaymentFn, getMiniShopTermsFn, saveSellerPayoutFn, sellerMiniShopDashboardFn, sellerSaveProductFn, sellerSetTrackingFn, submitSellerVerificationFn, trackProductEventFn };

//# sourceMappingURL=minishop-complete.server-B-W77P8g.js.map
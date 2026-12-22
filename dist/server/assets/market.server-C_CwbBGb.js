import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/market.server.ts
/**
* Mini-marketplace: verified shops, listing plans, product sales (split payout),
* local deals/coupons with placement fees + redemption cut.
*/
var marketSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3fe9725a2a2413a9d5af2386516c4a19fe527396b8e69089a91b32d605cfbdcb"));
var listMarketCategoriesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c59198f41444abcd7b170a3e6aef9d94b38c6f7b239022f1b9568c068e886048"));
var listMarketListingsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("78f6b704078e7e059a50df824a0dbc5f925284e073a4e7e9a2fe4167dd487890"));
var getMarketListingFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("1514ee4f494ceec89724b730fef119a1b5966e9d9136f58077755a829061cde2"));
var submitMarketVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("809d6b1795eb239851a54a90e43ae3dfcb88c5c6c4977b07a816ac702d2d0457"));
/** Seller pay fields are for LedgerlinePress to credit the seller — never shown as public pay-to for buyers unless the account is a LedgerlinePress partner. */
var updateSellerProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a2419fd159e4bdfffc6ac8b49315f76261836a18a9f6d1d2c5d807e4d0c6a08f"));
var listSellerPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("cb722c74f5f8781d70fa010e565faf16d3c4cfcadc6a2a12b83b085ce04a1f5f"));
var subscribeSellerPlanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a42f1145d8ad693fd0464a4e8f338a5e50d63b8d7e338f43b76dc342af918d31"));
var createMarketListingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f531279f1421e2de0f28d46a6c5cc686d66604ff93de59cd3567162d07e2fecd"));
/** Buyer purchases listing — platform fee, net credited to seller wallet */
var buyMarketListingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f5494b09b3b03f41f074db658b05482ad08118a658d40324bba5fb06503f7dea"));
var myMarketDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("345cd9824448e5d7d52389d2c6029377a5a33e5ae65cfe9fcf577caa8512a072"));
var listDealPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6982a91da4c3c88eab3f0541a199d83eac5470e5ce8dbc786d7f222f5212a238"));
var listMarketDealsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("89f051e8850217046c218aecc51d29de77c8713b5c99096713ac5256991fa995"));
var createMarketDealFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1d1d9de4e57cc4a74c7ff5bbfa291c056ca171a4e491e36e25d0a45f276cafeb"));
var redeemMarketDealFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b4af23d9cf3d848405409921b4f9dcac46f9132408ce32dfa30039472d4fb348"));
var adminReviewMarketVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b442127ae7e3ced786d4d6cfcf75805785ea8b566d01df6c424efcc8bcb8d541"));
var adminSetMarketSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4aec062fb71c840b1465e34369148133f399ca6c50064db91896ac298a0c787e"));
//#endregion
export { adminReviewMarketVerificationFn, adminSetMarketSettingsFn, buyMarketListingFn, createMarketDealFn, createMarketListingFn, getMarketListingFn, listDealPackagesFn, listMarketCategoriesFn, listMarketDealsFn, listMarketListingsFn, listSellerPlansFn, marketSettingsFn, myMarketDashboardFn, redeemMarketDealFn, submitMarketVerificationFn, subscribeSellerPlanFn, updateSellerProfileFn };

//# sourceMappingURL=market.server-C_CwbBGb.js.map
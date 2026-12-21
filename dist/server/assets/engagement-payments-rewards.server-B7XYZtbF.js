import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { adminListMigrationsFn, adminRunOneMigrationFn, adminRunPendingMigrationsFn } from "./admin-migrations.server-ArJEOMEt.js";
//#region src/lib/news/engagement-payments-rewards.server.ts
/**
* Sitewide ads policy, presence, exit-intent / keep-reading,
* return-visitor goodies, activity rewards, referral hooks,
* payment method rotation (Bybit, Cashia, …), bulk verify-and-approve,
* payout detail validation, admin migration listing.
*/
var getAdPolicyFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f95cdf8ba6cd1a1ffcdd351afe85a9a40fcacd07f34348054ac66912824b5c69"));
var adminSaveAdPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("031dea279b7d9e4c90f291e03d00cd1819cad6b67e21be01ddcc523ea24f99b6"));
var heartbeatPresenceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("7256d0ccd40bc126a0b7cd06a3756ac60fb2e03a0f198e765a9bf689096ce255"));
var liveVisitorCountFn = createServerFn({ method: "GET" }).handler(createSsrRpc("cce71333d10741c1724def5aea959869df235749f4c3be53344f51b877964456"));
var getEngagementOfferFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("f488973ff6c835b6e66d004e07947ceacf6d22748ee49cbf45049ea61f9db833"));
var claimReturnVisitFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3724230bc02af4662a344fcbb4cdf66389e8aa521d716d487ace7a5dd59b7707"));
var listActivityRewardRulesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("da35118a3bcc09d11d7905b5ddcaba855c68ff8104b6787b7ec4322e87040d05"));
var adminSaveActivityRuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("716924ea36954f4d5a2576d6fa860359a2f8367d6c2a97768829fe4df5ba0863"));
var creditActivityFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d129b8a0689682f08f86d40b3f6a2deded87d92357360e18e88b183d60861634"));
var listPaymentMethodsPublicFn = createServerFn({ method: "GET" }).handler(createSsrRpc("01cd3bc5f1cf721cd5c15689b299f696c25a7a925f83f852615a4a357aa02b48"));
var adminSavePaymentMethodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9a727a7b78abd304ead54a05a8653d8ea765f99d4961f9d0297c39f992a56755"));
/** Record a detected payment with a unique external reference (webhook or matched bank/PayPal/crypto id). */
var recordDetectedPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9558885a0898e4f70a081eb9cd3f4818cf8c5a1df940d0605ea45e6a067e10e3"));
/**
* Bulk-approve only payments that are DETECTED (have external_ref evidence),
* not guesses. Optionally auto-fulfill linked orders.
*/
var bulkApproveDetectedPaymentsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("92e55329d0317a89437338b5c362f2a881a0b40a6d6710ab9d1df372f2893b58"));
var listDetectedPaymentsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("abbfc8066fc07207d417dc62c06ff5fd123ab1fc1b6c7655fb664ece0d122223"));
var validateAndSavePayoutDetailsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cdd06922b38ac55cd2653372557b4f809a6f69af2d381ae7e61cc53ec36a3e05"));
var requestAutoWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("2f24433a8eaaae935b645978ba387ab35cdaec4d05785bfee2db89e7bbc24e96"));
/** @deprecated use admin dashboard run — kept for log-only calls */
var adminLogMigrationRunFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("95f52a50b87da1d89a20d25ac79b5c14b48b3e98eec164cd3b1095efbeb754e5"));
//#endregion
export { adminListMigrationsFn as adminListMigrationFilesFn, adminLogMigrationRunFn, adminRunOneMigrationFn, adminRunPendingMigrationsFn, adminSaveActivityRuleFn, adminSaveAdPolicyFn, adminSavePaymentMethodFn, bulkApproveDetectedPaymentsFn, claimReturnVisitFn, creditActivityFn, getAdPolicyFn, getEngagementOfferFn, heartbeatPresenceFn, listActivityRewardRulesFn, listDetectedPaymentsFn, listPaymentMethodsPublicFn, liveVisitorCountFn, recordDetectedPaymentFn, requestAutoWithdrawFn, validateAndSavePayoutDetailsFn };

//# sourceMappingURL=engagement-payments-rewards.server-B7XYZtbF.js.map
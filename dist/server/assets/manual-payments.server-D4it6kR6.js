import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/manual-payments.server.ts
var withdrawalPolicyFn = createServerFn({ method: "GET" }).handler(createSsrRpc("2fe84e0fee87c4868d9457438172a0114cf145fb8a4208eb1a658bb2ea9d29f9"));
var listManualPaymentMethodsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("37c062eb7b4b3e07fe08737c62aebd35d06142994e3d914453e6a6723a1092d0"));
var submitManualPaymentProofFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("be55028009663a57354c7ff9e901658a12dacabe4c65488cbe6fc84a1ad4b50f"));
var adminSaveManualPaymentMethodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f339faf877dfcdd8a86f669c205eaed00df160ff42541938c4d5f92a8e37b911"));
var adminSetWithdrawalPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fd00350ee9754b27119d9357a89bd72a6191474d569c438cd35a5c21eb8eee3b"));
var adminReviewManualProofFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b48db1c6a6011508b164ccd2354d7014e63f6536b832cc2b4e33e1b34cf423dc"));
//#endregion
export { adminReviewManualProofFn, adminSaveManualPaymentMethodFn, adminSetWithdrawalPolicyFn, listManualPaymentMethodsFn, submitManualPaymentProofFn, withdrawalPolicyFn };

//# sourceMappingURL=manual-payments.server-D4it6kR6.js.map
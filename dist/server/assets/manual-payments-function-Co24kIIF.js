import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
//#region src/lib/news/manual-payments-function.ts
var withdrawalPolicyFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c1ed722c4c40e53399eadf927f54cc56cfdb88039c913d9737f4421410718ff0"));
var listManualPaymentMethodsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("34c1fe2c46ac8c9f155ac30783f637f88c648eadde7fdeefe9e9756413eb3ba5"));
var submitManualPaymentProofFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("02547ad0444c7a0c8daf318d759e0b789b2ff5a5e06b81ec1c5976fce15e8bdf"));
var adminSaveManualPaymentMethodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2eaf913d990601a55875aa61d271342b1e4d30dc7a26a2f84f8176ceeffc8815"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6628e63eac20db17fde72e60c0bfff7fb4a6e4c75da7d6183e6659409afc3b61"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1ea74c98d6780b1e98c594eb009ba449dcff550363fd900281a848836322a3ea"));
//#endregion
export { withdrawalPolicyFn as i, listManualPaymentMethodsFn as n, submitManualPaymentProofFn as r, adminSaveManualPaymentMethodFn as t };

//# sourceMappingURL=manual-payments-function-Co24kIIF.js.map
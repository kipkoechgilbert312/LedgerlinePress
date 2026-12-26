import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/manual-payments-function.ts?tss-serverfn-split
var withdrawalPolicyFn_createServerFn_handler = createServerRpc({
	id: "c1ed722c4c40e53399eadf927f54cc56cfdb88039c913d9737f4421410718ff0",
	name: "withdrawalPolicyFn",
	filename: "src/lib/news/manual-payments-function.ts"
}, (opts) => withdrawalPolicyFn.__executeServer(opts));
var withdrawalPolicyFn = createServerFn({ method: "GET" }).handler(withdrawalPolicyFn_createServerFn_handler, async ({ context }) => {
	return (await import("./manual-payments.server-4YAkmxGV.js")).withdrawalPolicyFn({ context });
});
var listManualPaymentMethodsFn_createServerFn_handler = createServerRpc({
	id: "34c1fe2c46ac8c9f155ac30783f637f88c648eadde7fdeefe9e9756413eb3ba5",
	name: "listManualPaymentMethodsFn",
	filename: "src/lib/news/manual-payments-function.ts"
}, (opts) => listManualPaymentMethodsFn.__executeServer(opts));
var listManualPaymentMethodsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listManualPaymentMethodsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./manual-payments.server-4YAkmxGV.js")).listManualPaymentMethodsFn({
		data,
		context
	});
});
var submitManualPaymentProofFn_createServerFn_handler = createServerRpc({
	id: "02547ad0444c7a0c8daf318d759e0b789b2ff5a5e06b81ec1c5976fce15e8bdf",
	name: "submitManualPaymentProofFn",
	filename: "src/lib/news/manual-payments-function.ts"
}, (opts) => submitManualPaymentProofFn.__executeServer(opts));
var submitManualPaymentProofFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(submitManualPaymentProofFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./manual-payments.server-4YAkmxGV.js")).submitManualPaymentProofFn({
		data,
		context
	});
});
var adminSaveManualPaymentMethodFn_createServerFn_handler = createServerRpc({
	id: "2eaf913d990601a55875aa61d271342b1e4d30dc7a26a2f84f8176ceeffc8815",
	name: "adminSaveManualPaymentMethodFn",
	filename: "src/lib/news/manual-payments-function.ts"
}, (opts) => adminSaveManualPaymentMethodFn.__executeServer(opts));
var adminSaveManualPaymentMethodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveManualPaymentMethodFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./manual-payments.server-4YAkmxGV.js")).adminSaveManualPaymentMethodFn({
		data,
		context
	});
});
var adminSetWithdrawalPolicyFn_createServerFn_handler = createServerRpc({
	id: "6628e63eac20db17fde72e60c0bfff7fb4a6e4c75da7d6183e6659409afc3b61",
	name: "adminSetWithdrawalPolicyFn",
	filename: "src/lib/news/manual-payments-function.ts"
}, (opts) => adminSetWithdrawalPolicyFn.__executeServer(opts));
var adminSetWithdrawalPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetWithdrawalPolicyFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./manual-payments.server-4YAkmxGV.js")).adminSetWithdrawalPolicyFn({
		data,
		context
	});
});
var adminReviewManualProofFn_createServerFn_handler = createServerRpc({
	id: "1ea74c98d6780b1e98c594eb009ba449dcff550363fd900281a848836322a3ea",
	name: "adminReviewManualProofFn",
	filename: "src/lib/news/manual-payments-function.ts"
}, (opts) => adminReviewManualProofFn.__executeServer(opts));
var adminReviewManualProofFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminReviewManualProofFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./manual-payments.server-4YAkmxGV.js")).adminReviewManualProofFn({
		data,
		context
	});
});
//#endregion
export { adminReviewManualProofFn_createServerFn_handler, adminSaveManualPaymentMethodFn_createServerFn_handler, adminSetWithdrawalPolicyFn_createServerFn_handler, listManualPaymentMethodsFn_createServerFn_handler, submitManualPaymentProofFn_createServerFn_handler, withdrawalPolicyFn_createServerFn_handler };

//# sourceMappingURL=manual-payments-function-Chp6sLjb.js.map
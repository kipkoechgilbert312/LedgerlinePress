import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/platform-fee-tax-function.ts?tss-serverfn-split
var adminGetFeeTaxPolicyFn_createServerFn_handler = createServerRpc({
	id: "0e2808e592ebd8258394d0af5b2b3c2653cf6c6b855f516144bb795166f92440",
	name: "adminGetFeeTaxPolicyFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminGetFeeTaxPolicyFn.__executeServer(opts));
var adminGetFeeTaxPolicyFn = createServerFn({ method: "GET" }).handler(adminGetFeeTaxPolicyFn_createServerFn_handler, async () => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminGetFeeTaxPolicyFn();
});
var adminSetFeeTaxPolicyFn_createServerFn_handler = createServerRpc({
	id: "cb087a0f5c49d582d6891e0072e0edc05b38a11ff04a5b56449e5b4c2bbcda47",
	name: "adminSetFeeTaxPolicyFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminSetFeeTaxPolicyFn.__executeServer(opts));
var adminSetFeeTaxPolicyFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSetFeeTaxPolicyFn_createServerFn_handler, async ({ data }) => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminSetFeeTaxPolicyFn({ data });
});
var adminPlatformRevenueSummaryFn_createServerFn_handler = createServerRpc({
	id: "11c1bfff33fecb88c7ed487c3e6f9e93e2b401bf0a0da423d0f6d53b29e45ecf",
	name: "adminPlatformRevenueSummaryFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminPlatformRevenueSummaryFn.__executeServer(opts));
var adminPlatformRevenueSummaryFn = createServerFn({ method: "GET" }).handler(adminPlatformRevenueSummaryFn_createServerFn_handler, async () => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminPlatformRevenueSummaryFn();
});
var adminListPlatformDestinationsFn_createServerFn_handler = createServerRpc({
	id: "b3bc9c1d783d37f5e4ecd7e87b0587b0d7e37e74452f959074b7a33f5e2c34d9",
	name: "adminListPlatformDestinationsFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminListPlatformDestinationsFn.__executeServer(opts));
var adminListPlatformDestinationsFn = createServerFn({ method: "GET" }).handler(adminListPlatformDestinationsFn_createServerFn_handler, async () => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminListPlatformDestinationsFn();
});
var adminSavePlatformDestinationFn_createServerFn_handler = createServerRpc({
	id: "8bb5ed123474bbcf8dc78b10351dd020280b96bb67dbe931096dc688f6211eb7",
	name: "adminSavePlatformDestinationFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminSavePlatformDestinationFn.__executeServer(opts));
var adminSavePlatformDestinationFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSavePlatformDestinationFn_createServerFn_handler, async ({ data }) => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminSavePlatformDestinationFn({ data });
});
var adminSetPlatformDepositSettingsFn_createServerFn_handler = createServerRpc({
	id: "0f7c17c93168b32ddb0a87b9dad5438319c40484bdb021d83975596733daad39",
	name: "adminSetPlatformDepositSettingsFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminSetPlatformDepositSettingsFn.__executeServer(opts));
var adminSetPlatformDepositSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSetPlatformDepositSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminSetPlatformDepositSettingsFn({ data });
});
var adminWithdrawPlatformRevenueFn_createServerFn_handler = createServerRpc({
	id: "16b48544beeadf22a0f4a4d63e868366c5d0c9e9f4d42d886dcd0e949902d236",
	name: "adminWithdrawPlatformRevenueFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminWithdrawPlatformRevenueFn.__executeServer(opts));
var adminWithdrawPlatformRevenueFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminWithdrawPlatformRevenueFn_createServerFn_handler, async ({ data }) => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminWithdrawPlatformRevenueFn({ data });
});
var adminListPlatformWithdrawalsFn_createServerFn_handler = createServerRpc({
	id: "a206c4c3047cf2f9a4efb7fe8f8392ea191deca643b44c50c305648d998096a6",
	name: "adminListPlatformWithdrawalsFn",
	filename: "src/lib/news/platform-fee-tax-function.ts"
}, (opts) => adminListPlatformWithdrawalsFn.__executeServer(opts));
var adminListPlatformWithdrawalsFn = createServerFn({ method: "GET" }).handler(adminListPlatformWithdrawalsFn_createServerFn_handler, async () => {
	return (await import("./platform-fee-tax.server-BU220z0v.js").then((n) => n.f)).adminListPlatformWithdrawalsFn();
});
//#endregion
export { adminGetFeeTaxPolicyFn_createServerFn_handler, adminListPlatformDestinationsFn_createServerFn_handler, adminListPlatformWithdrawalsFn_createServerFn_handler, adminPlatformRevenueSummaryFn_createServerFn_handler, adminSavePlatformDestinationFn_createServerFn_handler, adminSetFeeTaxPolicyFn_createServerFn_handler, adminSetPlatformDepositSettingsFn_createServerFn_handler, adminWithdrawPlatformRevenueFn_createServerFn_handler };

//# sourceMappingURL=platform-fee-tax-function-BuHF6H6q.js.map
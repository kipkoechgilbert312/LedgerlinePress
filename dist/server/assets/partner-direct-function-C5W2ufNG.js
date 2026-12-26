import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/partner-direct-function.ts?tss-serverfn-split
var getPartnerTermsFn_createServerFn_handler = createServerRpc({
	id: "621a63f31bef9c4f0f75d5870c8c2be219924523bb496babcc856b51a39b6b82",
	name: "getPartnerTermsFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => getPartnerTermsFn.__executeServer(opts));
var getPartnerTermsFn = createServerFn({ method: "GET" }).handler(getPartnerTermsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).getPartnerTermsFn({ context });
});
var getBuyerCautionFn_createServerFn_handler = createServerRpc({
	id: "ac280d22874ed36d2049a2424ed0dcc2b168258a4669824c2e24ba2208f11526",
	name: "getBuyerCautionFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => getBuyerCautionFn.__executeServer(opts));
var getBuyerCautionFn = createServerFn({ method: "GET" }).handler(getBuyerCautionFn_createServerFn_handler, async ({ context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).getBuyerCautionFn({ context });
});
var submitPartnerAgreementFn_createServerFn_handler = createServerRpc({
	id: "086dc6551e8d08872afa968edd660d7e2053e28f8ed5ff209179e2d9bf5ef0ff",
	name: "submitPartnerAgreementFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => submitPartnerAgreementFn.__executeServer(opts));
var submitPartnerAgreementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(submitPartnerAgreementFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).submitPartnerAgreementFn({
		data,
		context
	});
});
var startPartnerDirectSubFn_createServerFn_handler = createServerRpc({
	id: "1cf2adf2e98b2f6f5a4c236ef57236866cad8cbff0a32735f16423d22902e797",
	name: "startPartnerDirectSubFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => startPartnerDirectSubFn.__executeServer(opts));
var startPartnerDirectSubFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(startPartnerDirectSubFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).startPartnerDirectSubFn({
		data,
		context
	});
});
var savePublicPayDetailsFn_createServerFn_handler = createServerRpc({
	id: "991cec44b36dfaea327d382e18568f7b7a162a444b84da96bb2e3d83dd6f91dd",
	name: "savePublicPayDetailsFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => savePublicPayDetailsFn.__executeServer(opts));
var savePublicPayDetailsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(savePublicPayDetailsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).savePublicPayDetailsFn({
		data,
		context
	});
});
var adminReviewPartnerAgreementFn_createServerFn_handler = createServerRpc({
	id: "9d4107c39e26c796eaf6b623df6a0c3ebb7952e950799bb5cb6530bf1a85ee89",
	name: "adminReviewPartnerAgreementFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => adminReviewPartnerAgreementFn.__executeServer(opts));
var adminReviewPartnerAgreementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminReviewPartnerAgreementFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).adminReviewPartnerAgreementFn({
		data,
		context
	});
});
var listPendingPartnerAgreementsFn_createServerFn_handler = createServerRpc({
	id: "3b1e6beeacc8669104c02eb9629928b2f86e3f7e6fd5da7b42734c7f5fafc5fd",
	name: "listPendingPartnerAgreementsFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => listPendingPartnerAgreementsFn.__executeServer(opts));
var listPendingPartnerAgreementsFn = createServerFn({ method: "GET" }).handler(listPendingPartnerAgreementsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).listPendingPartnerAgreementsFn({ context });
});
var adminPlatformWalletFn_createServerFn_handler = createServerRpc({
	id: "bc4246df641a5ecc6c7bf4a2d34a81e8779214a5b24a31a54f40291c2ec62331",
	name: "adminPlatformWalletFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => adminPlatformWalletFn.__executeServer(opts));
var adminPlatformWalletFn = createServerFn({ method: "GET" }).handler(adminPlatformWalletFn_createServerFn_handler, async ({ context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).adminPlatformWalletFn({ context });
});
var adminWithdrawPlatformFundsFn_createServerFn_handler = createServerRpc({
	id: "2ddb2d4dca5529c524402d7d155ddc919b69c2bdd62f0f4d1da8ea9f6f8bba58",
	name: "adminWithdrawPlatformFundsFn",
	filename: "src/lib/news/partner-direct-function.ts"
}, (opts) => adminWithdrawPlatformFundsFn.__executeServer(opts));
var adminWithdrawPlatformFundsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminWithdrawPlatformFundsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./partner-direct.server-BnD9TyHJ.js")).adminWithdrawPlatformFundsFn({
		data,
		context
	});
});
//#endregion
export { adminPlatformWalletFn_createServerFn_handler, adminReviewPartnerAgreementFn_createServerFn_handler, adminWithdrawPlatformFundsFn_createServerFn_handler, getBuyerCautionFn_createServerFn_handler, getPartnerTermsFn_createServerFn_handler, listPendingPartnerAgreementsFn_createServerFn_handler, savePublicPayDetailsFn_createServerFn_handler, startPartnerDirectSubFn_createServerFn_handler, submitPartnerAgreementFn_createServerFn_handler };

//# sourceMappingURL=partner-direct-function-C5W2ufNG.js.map
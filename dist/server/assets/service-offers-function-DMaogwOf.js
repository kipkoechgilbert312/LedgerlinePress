import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/service-offers-function.ts?tss-serverfn-split
var adminListServiceOffersFn_createServerFn_handler = createServerRpc({
	id: "9e500f5185e3a0c8a1a8e4861c5e368630d0aca93852a45738803f71d474ad42",
	name: "adminListServiceOffersFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminListServiceOffersFn.__executeServer(opts));
var adminListServiceOffersFn = createServerFn({ method: "GET" }).handler(adminListServiceOffersFn_createServerFn_handler, async ({ context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminListServiceOffersFn({ context });
});
var adminUpsertCatalogPriceFn_createServerFn_handler = createServerRpc({
	id: "d94096eac6a4b9d49cd3e9ab6eb67396e416238847efd51f6e107f19c1bb0011",
	name: "adminUpsertCatalogPriceFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminUpsertCatalogPriceFn.__executeServer(opts));
var adminUpsertCatalogPriceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminUpsertCatalogPriceFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminUpsertCatalogPriceFn({
		data,
		context
	});
});
var adminSaveDiscountFn_createServerFn_handler = createServerRpc({
	id: "092b597058c24f4e2814a23eb98690fe0822f8a84dac49cbdac79ebff9533fb5",
	name: "adminSaveDiscountFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminSaveDiscountFn.__executeServer(opts));
var adminSaveDiscountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveDiscountFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminSaveDiscountFn({
		data,
		context
	});
});
var adminSaveCouponFn_createServerFn_handler = createServerRpc({
	id: "d4d3efc65d996e1317a22e20638cd11224807d6853836ccb0916a93f75e32b57",
	name: "adminSaveCouponFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminSaveCouponFn.__executeServer(opts));
var adminSaveCouponFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveCouponFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminSaveCouponFn({
		data,
		context
	});
});
var adminSaveTrialFn_createServerFn_handler = createServerRpc({
	id: "35f868d025c7704415b885c555c050cd9e7847e75b661a1af464450472599e03",
	name: "adminSaveTrialFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminSaveTrialFn.__executeServer(opts));
var adminSaveTrialFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveTrialFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminSaveTrialFn({
		data,
		context
	});
});
var adminSaveFreeGrantFn_createServerFn_handler = createServerRpc({
	id: "357ceec2fcfc1f7cd032583ea3a3f9dc575eb3ef979ae819939f445987df1818",
	name: "adminSaveFreeGrantFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminSaveFreeGrantFn.__executeServer(opts));
var adminSaveFreeGrantFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveFreeGrantFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminSaveFreeGrantFn({
		data,
		context
	});
});
var adminDeactivateOfferFn_createServerFn_handler = createServerRpc({
	id: "7f3dca99cc905eda82d4933e1280e1f357474d11b31526d1bf1720253235f9ed",
	name: "adminDeactivateOfferFn",
	filename: "src/lib/news/service-offers-function.ts"
}, (opts) => adminDeactivateOfferFn.__executeServer(opts));
var adminDeactivateOfferFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminDeactivateOfferFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./service-offers.server-DQkmIsse.js")).adminDeactivateOfferFn({
		data,
		context
	});
});
//#endregion
export { adminDeactivateOfferFn_createServerFn_handler, adminListServiceOffersFn_createServerFn_handler, adminSaveCouponFn_createServerFn_handler, adminSaveDiscountFn_createServerFn_handler, adminSaveFreeGrantFn_createServerFn_handler, adminSaveTrialFn_createServerFn_handler, adminUpsertCatalogPriceFn_createServerFn_handler };

//# sourceMappingURL=service-offers-function-DMaogwOf.js.map
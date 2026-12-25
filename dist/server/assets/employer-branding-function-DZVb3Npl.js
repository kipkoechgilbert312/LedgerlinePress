import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/employer-branding-function.ts?tss-serverfn-split
var listFeaturedEmployersFn_createServerFn_handler = createServerRpc({
	id: "07ade6545dc8478d3c02ebe133519246cb662e7bf559a0718dcbb9ef6088f5d1",
	name: "listFeaturedEmployersFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => listFeaturedEmployersFn.__executeServer(opts));
var listFeaturedEmployersFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listFeaturedEmployersFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).listFeaturedEmployersFn({
		data,
		context
	});
});
var listBrandingPacksFn_createServerFn_handler = createServerRpc({
	id: "3f385c7539e7e0188e055bb7262a85968f0475b4e0723040433c227c40a97021",
	name: "listBrandingPacksFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => listBrandingPacksFn.__executeServer(opts));
var listBrandingPacksFn = createServerFn({ method: "GET" }).handler(listBrandingPacksFn_createServerFn_handler, async ({ context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).listBrandingPacksFn({ context });
});
var myEmployerBrandingFn_createServerFn_handler = createServerRpc({
	id: "1105a1e3c8dc72ef0c2d27a22f35599b104db8cddeff2b90a56bc134d169f07b",
	name: "myEmployerBrandingFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => myEmployerBrandingFn.__executeServer(opts));
var myEmployerBrandingFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myEmployerBrandingFn_createServerFn_handler, async ({ context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).myEmployerBrandingFn({ context });
});
var updateCompanyBrandingFn_createServerFn_handler = createServerRpc({
	id: "c4ee432a53e74d61fe45e86621d0fee0d91ed62cc3417303f82b01c9573d3c27",
	name: "updateCompanyBrandingFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => updateCompanyBrandingFn.__executeServer(opts));
var updateCompanyBrandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(updateCompanyBrandingFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).updateCompanyBrandingFn({
		data,
		context
	});
});
var purchaseBrandingPackFn_createServerFn_handler = createServerRpc({
	id: "fd99c8d8299e4515de488cee00dbadbb08fb79cb0e03046f3e65e2ef6634ec32",
	name: "purchaseBrandingPackFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => purchaseBrandingPackFn.__executeServer(opts));
var purchaseBrandingPackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(purchaseBrandingPackFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).purchaseBrandingPackFn({
		data,
		context
	});
});
var confirmBrandingPaymentFn_createServerFn_handler = createServerRpc({
	id: "a16f54dc72a7b94476c7d59089f67ef2a8612aa05f5ec370303bf26c67210979",
	name: "confirmBrandingPaymentFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => confirmBrandingPaymentFn.__executeServer(opts));
var confirmBrandingPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(confirmBrandingPaymentFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).confirmBrandingPaymentFn({
		data,
		context
	});
});
var adminMarkBrandingPaidFn_createServerFn_handler = createServerRpc({
	id: "625b8c1e5c2b710878a283aabbf208f1c8b48c859cf821144395d7ef6e6c9e0b",
	name: "adminMarkBrandingPaidFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => adminMarkBrandingPaidFn.__executeServer(opts));
var adminMarkBrandingPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminMarkBrandingPaidFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).adminMarkBrandingPaidFn({
		data,
		context
	});
});
var adminSetBrandingEnabledFn_createServerFn_handler = createServerRpc({
	id: "79d2754b09a433307e8d1a6607c197e462a7a24da016fbb1a0677ec83f6987fd",
	name: "adminSetBrandingEnabledFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => adminSetBrandingEnabledFn.__executeServer(opts));
var adminSetBrandingEnabledFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetBrandingEnabledFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).adminSetBrandingEnabledFn({
		data,
		context
	});
});
var adminUpsertBrandingPackFn_createServerFn_handler = createServerRpc({
	id: "e32aa433e9e9f3a500fe07949603c7e35fd7ee5bb0b3391ca6f8aa06fa4cd3ef",
	name: "adminUpsertBrandingPackFn",
	filename: "src/lib/news/employer-branding-function.ts"
}, (opts) => adminUpsertBrandingPackFn.__executeServer(opts));
var adminUpsertBrandingPackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminUpsertBrandingPackFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./employer-branding.server-NmMYp73X.js")).adminUpsertBrandingPackFn({
		data,
		context
	});
});
//#endregion
export { adminMarkBrandingPaidFn_createServerFn_handler, adminSetBrandingEnabledFn_createServerFn_handler, adminUpsertBrandingPackFn_createServerFn_handler, confirmBrandingPaymentFn_createServerFn_handler, listBrandingPacksFn_createServerFn_handler, listFeaturedEmployersFn_createServerFn_handler, myEmployerBrandingFn_createServerFn_handler, purchaseBrandingPackFn_createServerFn_handler, updateCompanyBrandingFn_createServerFn_handler };

//# sourceMappingURL=employer-branding-function-DZVb3Npl.js.map
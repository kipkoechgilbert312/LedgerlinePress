import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/platform-core-function.ts?tss-serverfn-split
var server = () => import("./platform-core.server-Bp7ham5p.js");
var listPlatformServicesFn_createServerFn_handler = createServerRpc({
	id: "888ca0a031c91fd8d7725fdcc758ef6c5e00289604fc88d4e69ad21981e412cb",
	name: "listPlatformServicesFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => listPlatformServicesFn.__executeServer(opts));
var listPlatformServicesFn = createServerFn({ method: "GET" }).handler(listPlatformServicesFn_createServerFn_handler, async () => {
	try {
		return await (await server()).listPlatformServices(true);
	} catch {
		return { services: [] };
	}
});
var listHomepageModulesFn_createServerFn_handler = createServerRpc({
	id: "2d0d99b1f7a86e5bf9d66d750566fbc99a1f46b7353092e1045920bb1a268933",
	name: "listHomepageModulesFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => listHomepageModulesFn.__executeServer(opts));
var listHomepageModulesFn = createServerFn({ method: "GET" }).handler(listHomepageModulesFn_createServerFn_handler, async () => {
	try {
		return await (await server()).listHomepageModules(true);
	} catch {
		return { modules: [] };
	}
});
var listEarningsProgrammesFn_createServerFn_handler = createServerRpc({
	id: "883f2ff023e5c40541dfa80ce379e3eabded64743220d2e15f4f53285f164951",
	name: "listEarningsProgrammesFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => listEarningsProgrammesFn.__executeServer(opts));
var listEarningsProgrammesFn = createServerFn({ method: "GET" }).handler(listEarningsProgrammesFn_createServerFn_handler, async () => {
	try {
		return await (await server()).listEarningsProgrammes(true);
	} catch {
		return { programmes: [] };
	}
});
var getMyWalletFn_createServerFn_handler = createServerRpc({
	id: "44243a8bd14c846436a2c5a4d3f5502dd7ac41d3d730be292ef8e679a13f22ed",
	name: "getMyWalletFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => getMyWalletFn.__executeServer(opts));
var getMyWalletFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMyWalletFn_createServerFn_handler, async ({ context }) => (await server()).getMyWallet(context));
var adminListPlatformCoreFn_createServerFn_handler = createServerRpc({
	id: "2a0d3cf0d04c47e6e6e5d4f99aefe42b0e354368f97a0ff869011317adf9a137",
	name: "adminListPlatformCoreFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => adminListPlatformCoreFn.__executeServer(opts));
var adminListPlatformCoreFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListPlatformCoreFn_createServerFn_handler, async ({ context }) => (await server()).adminListPlatformCore(context));
var adminSaveServiceFn_createServerFn_handler = createServerRpc({
	id: "cbc192ec84546b2ec6e273e4313175516f566948cb54329b98031332f34e497b",
	name: "adminSaveServiceFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => adminSaveServiceFn.__executeServer(opts));
var adminSaveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveServiceFn_createServerFn_handler, async ({ data, context }) => (await server()).adminSaveService(context, data));
var adminSaveHomepageModuleFn_createServerFn_handler = createServerRpc({
	id: "fa548c53f14c63398d9f54d29ab79c2add821cc44b4f8c2e635a7d7b17ee1f0f",
	name: "adminSaveHomepageModuleFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => adminSaveHomepageModuleFn.__executeServer(opts));
var adminSaveHomepageModuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveHomepageModuleFn_createServerFn_handler, async ({ data, context }) => (await server()).adminSaveHomepageModule(context, data));
var adminSaveEarningsProgrammeFn_createServerFn_handler = createServerRpc({
	id: "f4d5457abcf43856d80b45b93754583068eb71ed39049dca93c59b908137a837",
	name: "adminSaveEarningsProgrammeFn",
	filename: "src/lib/news/platform-core-function.ts"
}, (opts) => adminSaveEarningsProgrammeFn.__executeServer(opts));
var adminSaveEarningsProgrammeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveEarningsProgrammeFn_createServerFn_handler, async ({ data, context }) => (await server()).adminSaveEarningsProgramme(context, data));
//#endregion
export { adminListPlatformCoreFn_createServerFn_handler, adminSaveEarningsProgrammeFn_createServerFn_handler, adminSaveHomepageModuleFn_createServerFn_handler, adminSaveServiceFn_createServerFn_handler, getMyWalletFn_createServerFn_handler, listEarningsProgrammesFn_createServerFn_handler, listHomepageModulesFn_createServerFn_handler, listPlatformServicesFn_createServerFn_handler };

//# sourceMappingURL=platform-core-function-C4ykpWO2.js.map
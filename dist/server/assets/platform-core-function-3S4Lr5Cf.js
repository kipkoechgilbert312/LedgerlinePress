import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DwxJvq-W.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
createServerFn({ method: "GET" }).handler(createSsrRpc("888ca0a031c91fd8d7725fdcc758ef6c5e00289604fc88d4e69ad21981e412cb"));
createServerFn({ method: "GET" }).handler(createSsrRpc("2d0d99b1f7a86e5bf9d66d750566fbc99a1f46b7353092e1045920bb1a268933"));
var listEarningsProgrammesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("883f2ff023e5c40541dfa80ce379e3eabded64743220d2e15f4f53285f164951"));
var getMyWalletFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("44243a8bd14c846436a2c5a4d3f5502dd7ac41d3d730be292ef8e679a13f22ed"));
var adminListPlatformCoreFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("2a0d3cf0d04c47e6e6e5d4f99aefe42b0e354368f97a0ff869011317adf9a137"));
var adminSaveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cbc192ec84546b2ec6e273e4313175516f566948cb54329b98031332f34e497b"));
var adminSaveHomepageModuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fa548c53f14c63398d9f54d29ab79c2add821cc44b4f8c2e635a7d7b17ee1f0f"));
var adminSaveEarningsProgrammeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f4d5457abcf43856d80b45b93754583068eb71ed39049dca93c59b908137a837"));
//#endregion
export { getMyWalletFn as a, adminSaveServiceFn as i, adminSaveEarningsProgrammeFn as n, listEarningsProgrammesFn as o, adminSaveHomepageModuleFn as r, adminListPlatformCoreFn as t };

//# sourceMappingURL=platform-core-function-3S4Lr5Cf.js.map
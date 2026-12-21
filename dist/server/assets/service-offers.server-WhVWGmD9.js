import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("241023f1fb05ecfc57ad55ba4f115bf3bcf9a795c948bbad72335fd03ac8f0bb"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ce949565d223832e5e4d96e5421dc3a1cd90830741348df276ba9d0d8e0385ec"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ba4dfef8ced873076e6ac541cd490f248c2780c8421ddb19194ac186c7dd75c5"));
var adminListServiceOffersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6b968dc272ccc42150b1f8475285dce44ec5cb940e704642d592b24102d9d2ac"));
var adminUpsertCatalogPriceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f19df5ea98ad61b8358815f7a22958d9b77ffd73eb66b68ccc1ac6224b26eee6"));
var adminSaveDiscountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("27ba57e635156f85a7efc85c181e76c196be77a3a604e7b6ea9f5b3633c6be59"));
var adminSaveCouponFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("786b54c7451263b308a6f420efecac254260d8e7858a4f6b0a03b037e73cdd32"));
var adminSaveTrialFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e7fdcf4f424b14b1b5deefc15f46db07e99e256576d96be13e09c6c4086d9d9b"));
var adminSaveFreeGrantFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a9e55e52fe1d2c25784563f8ed9be9bdb879a3d747eecd2bb1ccbf86902502c7"));
var adminDeactivateOfferFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0235b3e07ce4a0d1184193ae354d5eaf2f5685f7d7a42c6232407c4e259edc73"));
//#endregion
export { adminDeactivateOfferFn, adminListServiceOffersFn, adminSaveCouponFn, adminSaveDiscountFn, adminSaveFreeGrantFn, adminSaveTrialFn, adminUpsertCatalogPriceFn };

//# sourceMappingURL=service-offers.server-WhVWGmD9.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/recipe-admin-function.ts
var listRecipeCategoriesFn = createServerFn({ method: "POST" }).validator((d) => d || {}).handler(createSsrRpc("639f656355a212affad626759c5f898cc197ecea72dfbd888ac00a66bcf5eda7"));
var adminSaveRecipeCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7371e6c788a30564ad696ba7d1dfd9e2a20d6f1742f15ef0cc464bd7a684789a"));
var adminDeleteRecipeCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3d77006036658318d8ec0fd16ff298601ec15ea92dc54693f053c7b9b1088af4"));
var adminListPendingRecipesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("18166ede363d1cf694d479a044b568c5c554d27e57863c829c6e3d37b20ab699"));
var adminListPublishedRecipesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a9cf526a8d5f70815916fac7e6e71d571e2b9986339aa879bd13c060860f870d"));
var adminSetRecipeStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7796d744a70cfd1b27bed2900ba082622c4b8705fad5b9328b265c9911f2958c"));
var adminUpdateRecipeMetaFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("eb75a357056eb02b63330ebe8431d39c67ffc9212fcc6bfff87bc112062b8f4d"));
//#endregion
export { adminSetRecipeStatusFn as a, adminSaveRecipeCategoryFn as i, adminListPendingRecipesFn as n, adminUpdateRecipeMetaFn as o, adminListPublishedRecipesFn as r, listRecipeCategoriesFn as s, adminDeleteRecipeCategoryFn as t };

//# sourceMappingURL=recipe-admin-function-C9aeDWdC.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
//#region src/lib/news/recipes-function.ts
var getRecipeHubSectionsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("4ed2d7e52ed615289258ba1980ac7ae1716b2a8b85de555a8a5bb77b9fedada8"));
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("74a4e2d79fae0c3637706f8f4b14cb1abd514e2073872805ebf47c5913c0a7cf"));
var getHomeRecipesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("8db9427633fb37cbb947910c9274aacc3c917f862160af78b03f1e38ff3b4875"));
//#endregion
export { getRecipeHubSectionsFn as n, getHomeRecipesFn as t };

//# sourceMappingURL=recipes-function-DCvzToLy.js.map
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/recipes-function.ts?tss-serverfn-split
var getRecipeHubSectionsFn_createServerFn_handler = createServerRpc({
	id: "4ed2d7e52ed615289258ba1980ac7ae1716b2a8b85de555a8a5bb77b9fedada8",
	name: "getRecipeHubSectionsFn",
	filename: "src/lib/news/recipes-function.ts"
}, (opts) => getRecipeHubSectionsFn.__executeServer(opts));
var getRecipeHubSectionsFn = createServerFn({ method: "GET" }).handler(getRecipeHubSectionsFn_createServerFn_handler, async () => {
	return (await import("./recipes.server-Bl1BoB61.js")).listRecipeSections();
});
var listRecipesFn_createServerFn_handler = createServerRpc({
	id: "74a4e2d79fae0c3637706f8f4b14cb1abd514e2073872805ebf47c5913c0a7cf",
	name: "listRecipesFn",
	filename: "src/lib/news/recipes-function.ts"
}, (opts) => listRecipesFn.__executeServer(opts));
var listRecipesFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listRecipesFn_createServerFn_handler, async ({ data }) => {
	return (await import("./recipes.server-Bl1BoB61.js")).listAllRecipes(data?.limit || 36);
});
var getHomeRecipesFn_createServerFn_handler = createServerRpc({
	id: "8db9427633fb37cbb947910c9274aacc3c917f862160af78b03f1e38ff3b4875",
	name: "getHomeRecipesFn",
	filename: "src/lib/news/recipes-function.ts"
}, (opts) => getHomeRecipesFn.__executeServer(opts));
var getHomeRecipesFn = createServerFn({ method: "GET" }).handler(getHomeRecipesFn_createServerFn_handler, async () => {
	return (await import("./recipes.server-Bl1BoB61.js")).listHomeRecipes(8);
});
//#endregion
export { getHomeRecipesFn_createServerFn_handler, getRecipeHubSectionsFn_createServerFn_handler, listRecipesFn_createServerFn_handler };

//# sourceMappingURL=recipes-function-BDeW86b6.js.map
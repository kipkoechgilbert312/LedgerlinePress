import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/recipe-admin-function.ts?tss-serverfn-split
async function requireAdmin(context) {
	const { getSql } = await import("./db-CGL59xec.js").then((n) => n.t);
	const found = await (await getSql()).query(`select role from profiles where user_id = $1 limit 1`, [context?.userId]);
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(String(found[0]?.role))) throw new Error("Admins only");
}
var listRecipeCategoriesFn_createServerFn_handler = createServerRpc({
	id: "639f656355a212affad626759c5f898cc197ecea72dfbd888ac00a66bcf5eda7",
	name: "listRecipeCategoriesFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => listRecipeCategoriesFn.__executeServer(opts));
var listRecipeCategoriesFn = createServerFn({ method: "POST" }).validator((d) => d || {}).handler(listRecipeCategoriesFn_createServerFn_handler, async ({ data }) => {
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).listRecipeCategories(!!data?.all);
});
var adminSaveRecipeCategoryFn_createServerFn_handler = createServerRpc({
	id: "7371e6c788a30564ad696ba7d1dfd9e2a20d6f1742f15ef0cc464bd7a684789a",
	name: "adminSaveRecipeCategoryFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => adminSaveRecipeCategoryFn.__executeServer(opts));
var adminSaveRecipeCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveRecipeCategoryFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).saveRecipeCategory(data);
});
var adminDeleteRecipeCategoryFn_createServerFn_handler = createServerRpc({
	id: "3d77006036658318d8ec0fd16ff298601ec15ea92dc54693f053c7b9b1088af4",
	name: "adminDeleteRecipeCategoryFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => adminDeleteRecipeCategoryFn.__executeServer(opts));
var adminDeleteRecipeCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminDeleteRecipeCategoryFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).deleteRecipeCategory(data.id);
});
var adminListPendingRecipesFn_createServerFn_handler = createServerRpc({
	id: "18166ede363d1cf694d479a044b568c5c554d27e57863c829c6e3d37b20ab699",
	name: "adminListPendingRecipesFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => adminListPendingRecipesFn.__executeServer(opts));
var adminListPendingRecipesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(adminListPendingRecipesFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context);
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).listPendingRecipes();
});
var adminListPublishedRecipesFn_createServerFn_handler = createServerRpc({
	id: "a9cf526a8d5f70815916fac7e6e71d571e2b9986339aa879bd13c060860f870d",
	name: "adminListPublishedRecipesFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => adminListPublishedRecipesFn.__executeServer(opts));
var adminListPublishedRecipesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(adminListPublishedRecipesFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context);
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).listPublishedRecipesAdmin();
});
var adminSetRecipeStatusFn_createServerFn_handler = createServerRpc({
	id: "7796d744a70cfd1b27bed2900ba082622c4b8705fad5b9328b265c9911f2958c",
	name: "adminSetRecipeStatusFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => adminSetRecipeStatusFn.__executeServer(opts));
var adminSetRecipeStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetRecipeStatusFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).setRecipeStatus(data);
});
var adminUpdateRecipeMetaFn_createServerFn_handler = createServerRpc({
	id: "eb75a357056eb02b63330ebe8431d39c67ffc9212fcc6bfff87bc112062b8f4d",
	name: "adminUpdateRecipeMetaFn",
	filename: "src/lib/news/recipe-admin-function.ts"
}, (opts) => adminUpdateRecipeMetaFn.__executeServer(opts));
var adminUpdateRecipeMetaFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminUpdateRecipeMetaFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await import("./recipe-admin.server-Clp7k3yJ.js")).updateRecipeMeta(data);
});
//#endregion
export { adminDeleteRecipeCategoryFn_createServerFn_handler, adminListPendingRecipesFn_createServerFn_handler, adminListPublishedRecipesFn_createServerFn_handler, adminSaveRecipeCategoryFn_createServerFn_handler, adminSetRecipeStatusFn_createServerFn_handler, adminUpdateRecipeMetaFn_createServerFn_handler, listRecipeCategoriesFn_createServerFn_handler };

//# sourceMappingURL=recipe-admin-function-3mAVm0u-.js.map
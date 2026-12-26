import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/hub-categories-function.ts?tss-serverfn-split
var server = () => import("./hub-categories.server-NfhFbxyy.js");
var listHubCategoriesFn_createServerFn_handler = createServerRpc({
	id: "7e57df74b6c1b02f2292d5e440ac170bc519a9de89604f25855443f1bb827524",
	name: "listHubCategoriesFn",
	filename: "src/lib/news/hub-categories-function.ts"
}, (opts) => listHubCategoriesFn.__executeServer(opts));
var listHubCategoriesFn = createServerFn({ method: "GET" }).validator((d = { hubKey: "soko" }) => d).handler(listHubCategoriesFn_createServerFn_handler, async ({ data }) => (await server()).listHubCategories(data.hubKey, Boolean(data.all)));
var adminSaveHubCategoryFn_createServerFn_handler = createServerRpc({
	id: "4f44f5506ad78e1cb8bba38e850a6ee11ec9786e01604892653663bc194ee84f",
	name: "adminSaveHubCategoryFn",
	filename: "src/lib/news/hub-categories-function.ts"
}, (opts) => adminSaveHubCategoryFn.__executeServer(opts));
var adminSaveHubCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveHubCategoryFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveHubCategory(data));
var adminDeleteHubCategoryFn_createServerFn_handler = createServerRpc({
	id: "a364ee96feb10e2bb424c0cd172c3afa4cfe1e741c4747f9028f685ce63cf39e",
	name: "adminDeleteHubCategoryFn",
	filename: "src/lib/news/hub-categories-function.ts"
}, (opts) => adminDeleteHubCategoryFn.__executeServer(opts));
var adminDeleteHubCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminDeleteHubCategoryFn_createServerFn_handler, async ({ data }) => (await server()).adminDeleteHubCategory(data.id));
var seedHubCategoriesFn_createServerFn_handler = createServerRpc({
	id: "4631c49dad785ec323e9ed3449593ce97c5b3ab6bcc2aa8534d89a920a155a40",
	name: "seedHubCategoriesFn",
	filename: "src/lib/news/hub-categories-function.ts"
}, (opts) => seedHubCategoriesFn.__executeServer(opts));
var seedHubCategoriesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(seedHubCategoriesFn_createServerFn_handler, async () => (await server()).seedHubCategories(true));
//#endregion
export { adminDeleteHubCategoryFn_createServerFn_handler, adminSaveHubCategoryFn_createServerFn_handler, listHubCategoriesFn_createServerFn_handler, seedHubCategoriesFn_createServerFn_handler };

//# sourceMappingURL=hub-categories-function-BhiT7n_n.js.map
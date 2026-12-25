import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { gt as listHubCategoriesFn, p as getHome } from "./api-functions-fJfxkxHH.js";
import { u as listDirectoryFn } from "./revenue-features-function-DtaQBaCU.js";
//#region src/routes/directory/index.tsx
var $$splitComponentImporter = () => import("./directory-CYbiMJqd.js");
var Route = createFileRoute("/directory/")({
	loader: async () => {
		const [home, data, cats] = await Promise.all([
			getHome(),
			listDirectoryFn({ data: {} }).catch(() => ({ listings: [] })),
			listHubCategoriesFn({ data: { hubKey: "directory" } }).catch(() => [])
		]);
		return {
			chrome: home.chrome,
			listings: data.listings || [],
			hubCats: Array.isArray(cats) ? cats : []
		};
	},
	head: () => ({ meta: [{ title: "BizConnect · Business directory · LedgerlinePress" }, {
		name: "description",
		content: "Browse local businesses on BizConnect."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=directory-3YqAUyIL.js.map
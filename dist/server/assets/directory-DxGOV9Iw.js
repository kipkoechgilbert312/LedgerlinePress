import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { gt as listHubCategoriesFn, p as getHome } from "./api-functions-B-o5bB8W.js";
import { u as listDirectoryFn } from "./revenue-features-function-BRz0cTnc.js";
//#region src/routes/directory/index.tsx
var $$splitComponentImporter = () => import("./directory-Dl1N6Hh9.js");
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

//# sourceMappingURL=directory-DxGOV9Iw.js.map
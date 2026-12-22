import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome, rt as listHubCategoriesFn } from "./api-functions-DNmF6Jwo.js";
import { u as listDirectoryFn } from "./revenue-features-function-B1nsgzJL.js";
//#region src/routes/directory/index.tsx
var $$splitComponentImporter = () => import("./directory-B7O_QKtq.js");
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

//# sourceMappingURL=directory-DXzb-xlU.js.map
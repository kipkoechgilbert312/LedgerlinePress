import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome, nt as listHubCategoriesFn } from "./api-functions-D9t_z3Fp.js";
import { u as listDirectoryFn } from "./revenue-features-function-BaVmGlox.js";
//#region src/routes/directory/index.tsx
var $$splitComponentImporter = () => import("./directory-BJ4uZ0wr.js");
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

//# sourceMappingURL=directory-eipJ8hcv.js.map
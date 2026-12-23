import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-Bm_HFQTF.js";
import { o as listSpaceCategoriesFn, r as featuredServicesFn, s as listSpacePlansFn } from "./spaces-function-CA7jaK53.js";
//#region src/routes/spaces/index.tsx
var $$splitComponentImporter = () => import("./spaces-u6EOq8Ye.js");
var Route = createFileRoute("/spaces/")({
	loader: async () => {
		const [home, categories, featured, plans] = await Promise.all([
			getHome(),
			listSpaceCategoriesFn(),
			featuredServicesFn({ data: 8 }),
			listSpacePlansFn()
		]);
		return {
			chrome: home.chrome,
			categories,
			featured,
			plans
		};
	},
	head: () => ({ meta: [{ title: "Find services · Ledgerline Spaces" }, {
		name: "description",
		content: "Discover services from providers. Search and browse categories."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=spaces-DXvIGUBZ.js.map
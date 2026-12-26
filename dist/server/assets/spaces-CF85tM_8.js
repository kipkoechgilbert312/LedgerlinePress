import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CuxPHAhH.js";
import { o as listSpaceCategoriesFn, r as featuredServicesFn, s as listSpacePlansFn } from "./spaces-function-DFkM1BwN.js";
//#region src/routes/spaces/index.tsx
var $$splitComponentImporter = () => import("./spaces-mVD5ytFw.js");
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

//# sourceMappingURL=spaces-CF85tM_8.js.map
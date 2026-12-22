import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
import { t as getAllFeatureTermsFn } from "./revenue-features-function-B1nsgzJL.js";
//#region src/routes/how-it-works/index.tsx
var $$splitComponentImporter = () => import("./how-it-works-Bo3JcRUf.js");
var Route = createFileRoute("/how-it-works/")({
	loader: async () => {
		const [home, all] = await Promise.all([getHome(), getAllFeatureTermsFn()]);
		return {
			chrome: home.chrome,
			terms: all.terms
		};
	},
	head: () => ({ meta: [{ title: "How it works · Ledgerline" }, {
		name: "description",
		content: "Learn how each Ledgerline feature works."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=how-it-works-DyG_ceAS.js.map
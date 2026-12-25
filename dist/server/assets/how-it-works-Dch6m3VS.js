import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
import { t as getAllFeatureTermsFn } from "./revenue-features-function-DtaQBaCU.js";
//#region src/routes/how-it-works/index.tsx
var $$splitComponentImporter = () => import("./how-it-works-f3Jx4qU7.js");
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

//# sourceMappingURL=how-it-works-Dch6m3VS.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { t as getAllFeatureTermsFn } from "./revenue-features-function-BJW6RWOK.js";
//#region src/routes/how-it-works/index.tsx
var $$splitComponentImporter = () => import("./how-it-works-1OprHwlt.js");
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

//# sourceMappingURL=how-it-works-BM1V75VQ.js.map
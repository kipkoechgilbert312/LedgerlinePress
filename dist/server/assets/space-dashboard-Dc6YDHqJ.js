import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-UQJapYoD.js";
import { c as mySpaceFn, o as listSpaceCategoriesFn } from "./spaces-function-DNs76Hhx.js";
//#region src/routes/space-dashboard/index.tsx
var $$splitComponentImporter = () => import("./space-dashboard-Bv-zZJ10.js");
var Route = createFileRoute("/space-dashboard/")({
	loader: async () => {
		const [home, mine, categories, terms] = await Promise.all([
			getHome(),
			mySpaceFn().catch(() => null),
			listSpaceCategoriesFn(),
			getFeatureTermsFn({ data: { key: "spaces" } }).catch(() => ({ terms: null }))
		]);
		return {
			chrome: home.chrome,
			mine,
			categories,
			terms: terms?.terms ?? null
		};
	},
	head: () => ({ meta: [{ title: "Space dashboard · Ledgerline" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=space-dashboard-Dc6YDHqJ.js.map
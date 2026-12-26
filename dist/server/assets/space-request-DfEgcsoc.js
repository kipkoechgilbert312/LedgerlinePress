import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-1dd7BmeV.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-4ZkRyI6_.js";
import { o as listSpaceCategoriesFn, s as listSpacePlansFn } from "./spaces-function-Dh5lAUVd.js";
//#region src/routes/space-request.tsx
var $$splitComponentImporter = () => import("./space-request-BGOF_oRF.js");
var Route = createFileRoute("/space-request")({
	validateSearch: (s) => ({ plan: typeof s.plan === "string" ? s.plan : void 0 }),
	loader: async () => {
		const [home, terms, categories, plans] = await Promise.all([
			getHome(),
			getFeatureTermsFn({ data: { key: "spaces" } }).catch(() => ({ terms: null })),
			listSpaceCategoriesFn(),
			listSpacePlansFn()
		]);
		return {
			chrome: home.chrome,
			terms: terms?.terms ?? null,
			categories,
			plans
		};
	},
	head: () => ({ meta: [{ title: "Request a service space · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=space-request-DfEgcsoc.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-BaVmGlox.js";
import { o as listSpaceCategoriesFn, s as listSpacePlansFn } from "./spaces-function-BP4UXCPR.js";
//#region src/routes/space-request.tsx
var $$splitComponentImporter = () => import("./space-request-Dqo6fJzp.js");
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

//# sourceMappingURL=space-request-SHDEbq2Z.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-o5bB8W.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-BRz0cTnc.js";
import { o as listSpaceCategoriesFn, s as listSpacePlansFn } from "./spaces-function-BaLOPses.js";
//#region src/routes/space-request.tsx
var $$splitComponentImporter = () => import("./space-request-C4Ot0Ewq.js");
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

//# sourceMappingURL=space-request-D_-XIREo.js.map
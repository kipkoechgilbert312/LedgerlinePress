import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-BJW6RWOK.js";
import { o as listSpaceCategoriesFn, s as listSpacePlansFn } from "./spaces-function-DeLdxSjR.js";
//#region src/routes/space-request.tsx
var $$splitComponentImporter = () => import("./space-request-JW9ai9sF.js");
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

//# sourceMappingURL=space-request-3LcbYyLf.js.map
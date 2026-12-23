import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-UQJapYoD.js";
import { o as listSpaceCategoriesFn, s as listSpacePlansFn } from "./spaces-function-DNs76Hhx.js";
//#region src/routes/space-request.tsx
var $$splitComponentImporter = () => import("./space-request-XOI0mCTE.js");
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

//# sourceMappingURL=space-request-3EcKpcTO.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-DE0Frazk.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-DtT4lvIv.js";
import { r as listAdPlacementsFn } from "./self-serve-ads-function-C_MUx7tO.js";
//#region src/routes/advertise.tsx
var $$splitComponentImporter = () => import("./advertise-D8SlCmBi.js");
var Route = createFileRoute("/advertise")({
	loader: async () => {
		const [home, placements, terms] = await Promise.all([
			getHome(),
			listAdPlacementsFn().catch(() => ({ placements: [] })),
			getFeatureTermsFn({ data: { key: "ads" } }).catch(() => ({ terms: null }))
		]);
		return {
			chrome: home?.chrome,
			placements: placements?.placements || [],
			terms: terms?.terms ?? null
		};
	},
	head: () => ({ meta: [{ title: "Advertise on Ledgerline · Self-serve placements" }, {
		name: "description",
		content: "Businesses buy homepage, category, sponsored article, newsletter and featured-business ads directly. Choose dates, pay, track performance."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=advertise-DufuUQEM.js.map
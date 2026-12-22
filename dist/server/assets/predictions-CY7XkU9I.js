import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-0gfHg54Q.js";
import { r as listPredictionsFn, t as getPaymentLogosFn } from "./predictions-ops-function-yXc2Khby.js";
//#region src/routes/predictions.tsx
var $$splitComponentImporter = () => import("./predictions-xmhZ9LZR.js");
var Route = createFileRoute("/predictions")({
	loader: async () => {
		const [home, data, terms, logos] = await Promise.all([
			getHome(),
			listPredictionsFn({ data: {
				placement: "football",
				limit: 40
			} }),
			getFeatureTermsFn({ data: { key: "predictions" } }).catch(() => ({ terms: null })),
			getPaymentLogosFn().catch(() => ({ logos: [] }))
		]);
		return {
			chrome: home.chrome,
			predictions: data.predictions,
			featureEnabled: data.featureEnabled,
			terms: terms?.terms ?? null,
			logos: logos.logos
		};
	},
	head: () => ({ meta: [{ title: "Football predictions · Ledgerline" }, {
		name: "description",
		content: "Match tips and premium football predictions."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=predictions-CY7XkU9I.js.map
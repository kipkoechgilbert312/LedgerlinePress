import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-Bm_HFQTF.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-B29fyYXc.js";
import { r as listPredictionsFn, t as getPaymentLogosFn } from "./predictions-ops-function-Ca509R1r.js";
//#region src/routes/predictions.tsx
var $$splitComponentImporter = () => import("./predictions-CsMoQJ1q.js");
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

//# sourceMappingURL=predictions-D37CXWIu.js.map
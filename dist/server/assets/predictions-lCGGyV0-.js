import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-DtaQBaCU.js";
import { r as listPredictionsFn, t as getPaymentLogosFn } from "./predictions-ops-function-BZ3-RmEH.js";
//#region src/routes/predictions.tsx
var $$splitComponentImporter = () => import("./predictions-CW504JY5.js");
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

//# sourceMappingURL=predictions-lCGGyV0-.js.map
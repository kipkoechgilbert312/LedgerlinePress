import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-maF99khO.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-CZxPRh4O.js";
//#region src/routes/alerts.tsx
var $$splitComponentImporter = () => import("./alerts-Bv8Ylnk0.js");
var Route = createFileRoute("/alerts")({
	loader: async () => {
		const [home, settings] = await Promise.all([getHome(), listDailyRevenueSettingsFn().catch(() => ({ settings: [] }))]);
		return {
			chrome: home.chrome,
			cfg: (settings.settings || []).find((s) => s.feature_key === "news_alerts")
		};
	},
	head: () => ({ meta: [{ title: "News alerts · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=alerts-Be13vt7A.js.map
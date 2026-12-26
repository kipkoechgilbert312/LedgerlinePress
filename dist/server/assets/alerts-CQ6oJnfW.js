import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-B0RIBVsb.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-CcvRK-NA.js";
//#region src/routes/alerts.tsx
var $$splitComponentImporter = () => import("./alerts-Cv3rdJQU.js");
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

//# sourceMappingURL=alerts-CQ6oJnfW.js.map
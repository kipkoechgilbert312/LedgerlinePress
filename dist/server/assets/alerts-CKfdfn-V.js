import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-CnQPUTZB.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-K3fKXeRz.js";
//#region src/routes/alerts.tsx
var $$splitComponentImporter = () => import("./alerts-DhBS6ZWO.js");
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

//# sourceMappingURL=alerts-CKfdfn-V.js.map
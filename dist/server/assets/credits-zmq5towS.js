import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-BKBrOC7d.js";
//#region src/routes/leads/credits.tsx
var $$splitComponentImporter = () => import("./credits-Bmsc-F0w.js");
var Route = createFileRoute("/leads/credits")({
	loader: async () => {
		const home = await getHome();
		const settings = await listDailyRevenueSettingsFn().catch(() => ({ settings: [] }));
		return {
			chrome: home.chrome,
			cfg: (settings.settings || []).find((s) => s.feature_key === "lead_credits")
		};
	},
	head: () => ({ meta: [{ title: "Lead credits · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=credits-zmq5towS.js.map
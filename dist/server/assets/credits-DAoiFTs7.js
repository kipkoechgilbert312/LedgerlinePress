import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-D-09PUY8.js";
//#region src/routes/leads/credits.tsx
var $$splitComponentImporter = () => import("./credits-BKHsNpCB.js");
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

//# sourceMappingURL=credits-DAoiFTs7.js.map
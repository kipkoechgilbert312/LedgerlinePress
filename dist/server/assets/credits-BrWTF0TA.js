import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-ByEoX6TI.js";
//#region src/routes/leads/credits.tsx
var $$splitComponentImporter = () => import("./credits-CEbQPrAj.js");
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

//# sourceMappingURL=credits-BrWTF0TA.js.map
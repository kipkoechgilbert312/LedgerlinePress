import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-o5bB8W.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-CcvRK-NA.js";
//#region src/routes/leads/credits.tsx
var $$splitComponentImporter = () => import("./credits-DEToAJ6X.js");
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

//# sourceMappingURL=credits-CeU8AKLq.js.map
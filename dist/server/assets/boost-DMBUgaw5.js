import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-BKBrOC7d.js";
//#region src/routes/jobs/boost.tsx
var $$splitComponentImporter = () => import("./boost-CMevwDYz.js");
var Route = createFileRoute("/jobs/boost")({
	loader: async () => {
		const [home, settings] = await Promise.all([getHome(), listDailyRevenueSettingsFn().catch(() => ({ settings: [] }))]);
		return {
			chrome: home.chrome,
			cfg: (settings.settings || []).find((s) => s.feature_key === "jobseeker_boost")
		};
	},
	head: () => ({ meta: [{ title: "Boost my profile · Ledgerline Jobs" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=boost-DMBUgaw5.js.map
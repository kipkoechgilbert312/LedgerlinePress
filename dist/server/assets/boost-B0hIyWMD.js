import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-_ZTSPw9m.js";
//#region src/routes/jobs/boost.tsx
var $$splitComponentImporter = () => import("./boost-vG8kf1-f.js");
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

//# sourceMappingURL=boost-B0hIyWMD.js.map
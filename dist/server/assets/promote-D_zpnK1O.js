import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-BKBrOC7d.js";
//#region src/routes/promote.tsx
var $$splitComponentImporter = () => import("./promote-IIWtjO2P.js");
var Route = createFileRoute("/promote")({
	loader: async () => {
		const [home, settings] = await Promise.all([getHome(), listDailyRevenueSettingsFn().catch(() => ({ settings: [] }))]);
		const cfg = (settings.settings || []).find((s) => s.feature_key === "promoted_post");
		return {
			chrome: home.chrome,
			cfg
		};
	},
	head: () => ({ meta: [{ title: "Promotions Desk — Creator & Business Promotions · LedgerlinePress" }, {
		name: "description",
		content: "Sponsored posts, featured campaigns, and promotional packages for creators and businesses."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=promote-D_zpnK1O.js.map
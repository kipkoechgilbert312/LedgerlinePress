import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CuxPHAhH.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-OkNXTxYO.js";
//#region src/routes/promote.tsx
var $$splitComponentImporter = () => import("./promote-B6ID78hO.js");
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

//# sourceMappingURL=promote-UvQlsS1A.js.map
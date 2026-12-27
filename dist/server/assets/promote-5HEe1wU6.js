import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-dvII7t.js";
import { l as listDailyRevenueSettingsFn } from "./daily-revenue-function-38jvoNMo.js";
//#region src/routes/promote.tsx
var $$splitComponentImporter = () => import("./promote-eixRi0zS.js");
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

//# sourceMappingURL=promote-5HEe1wU6.js.map
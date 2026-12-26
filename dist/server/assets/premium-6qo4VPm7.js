import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { R as premiumSettingsFn, p as getHome } from "./api-functions-1dd7BmeV.js";
//#region src/routes/premium.tsx
var $$splitComponentImporter = () => import("./premium-C3axKVvw.js");
var Route = createFileRoute("/premium")({
	loader: async () => {
		const home = await getHome();
		let settings = {
			enabled: true,
			dayCents: 5e3,
			weekCents: 25e3,
			monthCents: 8e4,
			annualCents: 8e5,
			currency: "KES"
		};
		try {
			settings = await premiumSettingsFn();
		} catch {}
		return {
			chrome: home.chrome,
			settings
		};
	},
	head: () => ({ meta: [{ title: "Premium · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=premium-6qo4VPm7.js.map
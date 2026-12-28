import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { R as premiumSettingsFn, p as getHome } from "./api-functions-CBM3cqiq.js";
//#region src/routes/premium.tsx
var $$splitComponentImporter = () => import("./premium-Duye8TOm.js");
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

//# sourceMappingURL=premium-X13fet0p.js.map
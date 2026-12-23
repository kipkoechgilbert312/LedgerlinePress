import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { P as premiumSettingsFn, d as getHome } from "./api-functions-Bm_HFQTF.js";
//#region src/routes/premium.tsx
var $$splitComponentImporter = () => import("./premium-kftXFuPg.js");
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

//# sourceMappingURL=premium-ChWDT9XF.js.map
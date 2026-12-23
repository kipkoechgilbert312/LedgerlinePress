import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { n as getStaffDashboardFn } from "./career-staff-function-CN7Unb0C.js";
//#region src/routes/staff/dashboard.tsx
var $$splitComponentImporter = () => import("./dashboard-M3hilw2R.js");
var Route = createFileRoute("/staff/dashboard")({
	loader: async () => {
		const home = await getHome();
		let dash = null;
		try {
			dash = await getStaffDashboardFn();
		} catch (e) {
			dash = { error: String(e?.message || e) };
		}
		return {
			chrome: home.chrome,
			dash
		};
	},
	head: () => ({ meta: [{ title: "Staff dashboard · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=dashboard-BJ1CxSMw.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-woi-5jPn.js";
import { n as getStaffDashboardFn } from "./career-staff-function-B-ww151J.js";
//#region src/routes/staff/dashboard.tsx
var $$splitComponentImporter = () => import("./dashboard-DzwO2Wum.js");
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

//# sourceMappingURL=dashboard-doWTSCtZ.js.map
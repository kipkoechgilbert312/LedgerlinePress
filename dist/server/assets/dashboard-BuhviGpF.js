import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-dvII7t.js";
import { n as getStaffDashboardFn } from "./career-staff-function-CXfp7kvx.js";
//#region src/routes/staff/dashboard.tsx
var $$splitComponentImporter = () => import("./dashboard-DNH0QSOo.js");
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

//# sourceMappingURL=dashboard-BuhviGpF.js.map
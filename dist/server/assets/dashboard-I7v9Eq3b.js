import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-C3AETgS6.js";
import { n as getStaffDashboardFn } from "./career-staff-function-BRFlwOy5.js";
//#region src/routes/staff/dashboard.tsx
var $$splitComponentImporter = () => import("./dashboard-C7Tn7OdU.js");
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

//# sourceMappingURL=dashboard-I7v9Eq3b.js.map
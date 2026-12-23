import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-C3AETgS6.js";
//#region src/routes/advertise/dashboard.tsx
var $$splitComponentImporter = () => import("./dashboard-C7cxvf9T.js");
var Route = createFileRoute("/advertise/dashboard")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "My ad campaigns · Ledgerline" }, {
		name: "description",
		content: "Track impressions, clicks and spend for your Ledgerline advertising campaigns."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=dashboard-DUsVwSpE.js.map
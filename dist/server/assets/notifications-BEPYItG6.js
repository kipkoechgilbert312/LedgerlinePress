import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-CAmKKfK4.js";
//#region src/routes/notifications.tsx
var $$splitComponentImporter = () => import("./notifications-CMBF2uM9.js");
var Route = createFileRoute("/notifications")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=notifications-BEPYItG6.js.map
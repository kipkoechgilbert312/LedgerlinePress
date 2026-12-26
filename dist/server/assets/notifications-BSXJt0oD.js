import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CuxPHAhH.js";
//#region src/routes/notifications.tsx
var $$splitComponentImporter = () => import("./notifications-B_K_yvTA.js");
var Route = createFileRoute("/notifications")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=notifications-BSXJt0oD.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
//#region src/routes/notifications.tsx
var $$splitComponentImporter = () => import("./notifications-C_4cQFSA.js");
var Route = createFileRoute("/notifications")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=notifications-oEfyZsvR.js.map
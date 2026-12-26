import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-o5bB8W.js";
//#region src/routes/notifications.tsx
var $$splitComponentImporter = () => import("./notifications-FoN6SVRg.js");
var Route = createFileRoute("/notifications")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=notifications-CxF19oHC.js.map
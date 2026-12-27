import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CqnkKTzF.js";
//#region src/routes/do-not-sell.tsx
var $$splitComponentImporter = () => import("./do-not-sell-DhTAz4mI.js");
var Route = createFileRoute("/do-not-sell")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=do-not-sell-DbolJKEU.js.map
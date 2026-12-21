import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/do-not-sell.tsx
var $$splitComponentImporter = () => import("./do-not-sell-CJjUuL4A.js");
var Route = createFileRoute("/do-not-sell")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=do-not-sell-BRowROJc.js.map
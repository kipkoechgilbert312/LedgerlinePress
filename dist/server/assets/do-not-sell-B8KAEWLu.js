import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-Bm_HFQTF.js";
//#region src/routes/do-not-sell.tsx
var $$splitComponentImporter = () => import("./do-not-sell-EqM29rks.js");
var Route = createFileRoute("/do-not-sell")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=do-not-sell-B8KAEWLu.js.map
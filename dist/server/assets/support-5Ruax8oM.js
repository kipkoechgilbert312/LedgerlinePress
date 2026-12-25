import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
//#region src/routes/support.tsx
var $$splitComponentImporter = () => import("./support-Bghhc6yw.js");
var Route = createFileRoute("/support")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Support a writer · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=support-5Ruax8oM.js.map
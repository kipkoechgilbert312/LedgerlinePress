import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/tenders/alerts.tsx
var $$splitComponentImporter = () => import("./alerts-5rU_2Hhk.js");
var Route = createFileRoute("/tenders/alerts")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Tender alerts · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=alerts-6der7ybC.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CWfW-hv-.js";
//#region src/routes/tenders/alerts.tsx
var $$splitComponentImporter = () => import("./alerts-B7lBHAma.js");
var Route = createFileRoute("/tenders/alerts")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Tender alerts · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=alerts-DPvO-MpA.js.map
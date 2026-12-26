import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-1dd7BmeV.js";
//#region src/routes/tenders/alerts.tsx
var $$splitComponentImporter = () => import("./alerts-BMD6jdZa.js");
var Route = createFileRoute("/tenders/alerts")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Tender alerts · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=alerts-CI1ClfiH.js.map
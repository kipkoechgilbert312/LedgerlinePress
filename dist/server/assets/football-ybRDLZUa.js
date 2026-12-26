import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-woi-5jPn.js";
//#region src/routes/football/index.tsx
var $$splitComponentImporter = () => import("./football-BTywvaU-.js");
var Route = createFileRoute("/football/")({
	loader: () => getHome(),
	head: () => ({ meta: [{ title: "Football · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=football-ybRDLZUa.js.map
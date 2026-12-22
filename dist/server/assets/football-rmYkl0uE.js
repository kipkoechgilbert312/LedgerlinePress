import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/football/index.tsx
var $$splitComponentImporter = () => import("./football-BAMeSepw.js");
var Route = createFileRoute("/football/")({
	loader: () => getHome(),
	head: () => ({ meta: [{ title: "Football · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=football-rmYkl0uE.js.map
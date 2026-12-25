import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
//#region src/routes/alerts/search.tsx
var $$splitComponentImporter = () => import("./search-Dm1IwN51.js");
var Route = createFileRoute("/alerts/search")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Search alerts · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=search-V5n8fgWM.js.map
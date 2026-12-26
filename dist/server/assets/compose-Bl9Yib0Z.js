import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/author/compose.tsx
var $$splitComponentImporter = () => import("./compose-Bj5u-RzU.js");
var Route = createFileRoute("/author/compose")({
	validateSearch: (search) => ({ format: search.format === "recipe" ? "recipe" : "article" }),
	head: () => ({ meta: [{ title: "Create article · Author · LedgerlinePress" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=compose-Bl9Yib0Z.js.map
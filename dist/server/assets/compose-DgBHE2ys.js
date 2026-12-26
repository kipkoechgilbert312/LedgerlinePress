import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/author/compose.tsx
var $$splitComponentImporter = () => import("./compose-PexkEHMM.js");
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

//# sourceMappingURL=compose-DgBHE2ys.js.map
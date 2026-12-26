import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/desk/compose.tsx
var $$splitComponentImporter = () => import("./compose-D67blFW_.js");
var Route = createFileRoute("/desk/compose")({
	validateSearch: (s) => ({ id: typeof s.id === "string" ? s.id : void 0 }),
	head: () => ({ meta: [{ title: "Compose · Desk · LedgerlinePress" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=compose-CH26Y3wH.js.map
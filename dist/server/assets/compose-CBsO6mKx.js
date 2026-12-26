import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/desk/compose.tsx
var $$splitComponentImporter = () => import("./compose-JHuDQq9Z.js");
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

//# sourceMappingURL=compose-CBsO6mKx.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/join.tsx
var $$splitComponentImporter = () => import("./join-iuU9Raem.js");
var Route = createFileRoute("/join")({
	validateSearch: (search) => ({
		invite: typeof search.invite === "string" ? search.invite : void 0,
		ref: typeof search.ref === "string" ? search.ref : void 0
	}),
	head: () => ({ meta: [{ title: "Join · LedgerlinePress" }, {
		name: "description",
		content: "Create an author or reader account on LedgerlinePress."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=join-GN_RiBbU.js.map
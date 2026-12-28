import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as listAllFranchisesFn } from "./franchise-COk2AcPo.js";
//#region src/routes/franchises.index.tsx
var $$splitComponentImporter = () => import("./franchises.index-CqO7QoOI.js");
var Route = createFileRoute("/franchises/")({
	loader: async () => ({ franchises: await listAllFranchisesFn().catch(() => []) }),
	head: () => ({ meta: [{ title: "All franchises · LedgerlinePress" }, {
		name: "description",
		content: "Every LedgerlinePress franchise: original series with their own perspective."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=franchises.index-BvasvkXB.js.map
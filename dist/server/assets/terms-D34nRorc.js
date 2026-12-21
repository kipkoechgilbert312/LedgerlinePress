import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/terms.tsx
var $$splitComponentImporter = () => import("./terms-DfxDxLAl.js");
var Route = createFileRoute("/terms")({
	loader: () => getPage({ data: "terms" }),
	head: ({ loaderData }) => ({ meta: [{ title: "Terms · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "Ledgerline terms."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=terms-D34nRorc.js.map
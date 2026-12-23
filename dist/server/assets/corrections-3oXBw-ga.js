import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-Bm_HFQTF.js";
//#region src/routes/corrections.tsx
var $$splitComponentImporter = () => import("./corrections-1Sr1bt9v.js");
var Route = createFileRoute("/corrections")({
	loader: () => getPage({ data: "corrections" }),
	head: ({ loaderData }) => ({ meta: [{ title: "Corrections · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "How Ledgerline corrects the record."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=corrections-3oXBw-ga.js.map
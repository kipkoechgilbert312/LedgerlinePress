import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-CFSt0ucL.js";
//#region src/routes/copyright.tsx
var $$splitComponentImporter = () => import("./copyright-N3gDlcba.js");
var Route = createFileRoute("/copyright")({
	loader: () => getPage({ data: "copyright" }),
	head: ({ loaderData }) => ({ meta: [{ title: "copyright · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "copyright."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=copyright-B-FaXJtk.js.map
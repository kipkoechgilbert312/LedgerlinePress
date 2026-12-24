import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getPage } from "./api-functions-C-4pwt1W.js";
//#region src/routes/privacy.tsx
var $$splitComponentImporter = () => import("./privacy-DWi8KORE.js");
var Route = createFileRoute("/privacy")({
	loader: () => getPage({ data: "privacy" }),
	head: ({ loaderData }) => ({ meta: [{ title: "Privacy · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "Ledgerline privacy policy."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=privacy-DDL3EsHR.js.map
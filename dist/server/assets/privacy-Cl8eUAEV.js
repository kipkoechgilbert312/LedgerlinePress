import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-woi-5jPn.js";
//#region src/routes/privacy.tsx
var $$splitComponentImporter = () => import("./privacy-JaPbPMso.js");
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

//# sourceMappingURL=privacy-Cl8eUAEV.js.map
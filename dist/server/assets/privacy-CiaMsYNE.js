import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/privacy.tsx
var $$splitComponentImporter = () => import("./privacy-C2mJ79bC.js");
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

//# sourceMappingURL=privacy-CiaMsYNE.js.map
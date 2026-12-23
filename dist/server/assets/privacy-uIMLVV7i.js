import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-xwkr_C8_.js";
//#region src/routes/privacy.tsx
var $$splitComponentImporter = () => import("./privacy-CyL9b-q3.js");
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

//# sourceMappingURL=privacy-uIMLVV7i.js.map
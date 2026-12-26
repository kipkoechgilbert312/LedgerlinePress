import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-B-o5bB8W.js";
//#region src/routes/privacy.tsx
var $$splitComponentImporter = () => import("./privacy-BAoBw6H2.js");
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

//# sourceMappingURL=privacy-DaeNOYnh.js.map
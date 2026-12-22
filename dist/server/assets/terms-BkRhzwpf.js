import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/terms.tsx
var $$splitComponentImporter = () => import("./terms-CWGpX4i-.js");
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

//# sourceMappingURL=terms-BkRhzwpf.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-woi-5jPn.js";
//#region src/routes/terms.tsx
var $$splitComponentImporter = () => import("./terms-DECLZq2X.js");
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

//# sourceMappingURL=terms-BiqSeeFz.js.map
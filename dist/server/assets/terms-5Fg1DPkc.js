import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-fJfxkxHH.js";
//#region src/routes/terms.tsx
var $$splitComponentImporter = () => import("./terms-DLi69n8V.js");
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

//# sourceMappingURL=terms-5Fg1DPkc.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-C3AETgS6.js";
//#region src/routes/guide.tsx
var $$splitComponentImporter = () => import("./guide-BYXYl_Jl.js");
var Route = createFileRoute("/guide")({
	loader: () => getPage({ data: "guide" }),
	head: ({ loaderData }) => ({ meta: [{ title: "Write for us · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "How Ledgerline pays writers."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=guide-511bRtC9.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/guide.tsx
var $$splitComponentImporter = () => import("./guide-BItM5r1-.js");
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

//# sourceMappingURL=guide-CUebg_0-.js.map
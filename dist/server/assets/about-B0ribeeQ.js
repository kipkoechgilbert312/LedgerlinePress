import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-DE0Frazk.js";
//#region src/routes/about.tsx
var $$splitComponentImporter = () => import("./about-BWzlxKfS.js");
var Route = createFileRoute("/about")({
	loader: () => getPage({ data: "about" }),
	head: ({ loaderData }) => ({ meta: [{ title: "About · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "About Ledgerline."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=about-B0ribeeQ.js.map
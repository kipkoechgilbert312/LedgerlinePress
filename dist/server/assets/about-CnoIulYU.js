import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-CAmKKfK4.js";
//#region src/routes/about.tsx
var $$splitComponentImporter = () => import("./about-De_xxEz7.js");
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

//# sourceMappingURL=about-CnoIulYU.js.map
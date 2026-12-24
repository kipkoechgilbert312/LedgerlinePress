import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getPage } from "./api-functions-C-4pwt1W.js";
//#region src/routes/ethics.tsx
var $$splitComponentImporter = () => import("./ethics-MO3wZYIj.js");
var Route = createFileRoute("/ethics")({
	loader: () => getPage({ data: "ethics" }),
	head: ({ loaderData }) => ({ meta: [{ title: "ethics · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "ethics."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=ethics-BhORZXAW.js.map
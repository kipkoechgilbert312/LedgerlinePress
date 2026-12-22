import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/ethics.tsx
var $$splitComponentImporter = () => import("./ethics-DIo3NZ1P.js");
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

//# sourceMappingURL=ethics-B4OnSpCT.js.map
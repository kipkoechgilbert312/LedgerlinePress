import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-C3AETgS6.js";
//#region src/routes/ethics.tsx
var $$splitComponentImporter = () => import("./ethics-CpxA-jeh.js");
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

//# sourceMappingURL=ethics-o1iuE64I.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-CqnkKTzF.js";
//#region src/routes/guide.tsx
var $$splitComponentImporter = () => import("./guide-Cjn3XdI6.js");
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

//# sourceMappingURL=guide-DC4uOsf4.js.map
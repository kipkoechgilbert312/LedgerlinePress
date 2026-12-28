import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-CBM3cqiq.js";
//#region src/routes/corrections.tsx
var $$splitComponentImporter = () => import("./corrections-DnBemsu9.js");
var Route = createFileRoute("/corrections")({
	loader: () => getPage({ data: "corrections" }),
	head: ({ loaderData }) => ({ meta: [{ title: "Corrections · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "How Ledgerline corrects the record."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=corrections--6UFCoNH.js.map
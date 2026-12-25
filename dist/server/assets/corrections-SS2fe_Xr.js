import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-fJfxkxHH.js";
//#region src/routes/corrections.tsx
var $$splitComponentImporter = () => import("./corrections-BM-VNkaG.js");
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

//# sourceMappingURL=corrections-SS2fe_Xr.js.map
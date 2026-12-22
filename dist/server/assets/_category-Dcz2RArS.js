import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getSection } from "./api-functions--Y-h8BAz.js";
//#region src/routes/section/$category.tsx
var $$splitComponentImporter = () => import("./_category-BNEk-RUI.js");
var Route = createFileRoute("/section/$category")({
	loader: async ({ params }) => {
		try {
			return await getSection({ data: params.category }) ?? null;
		} catch {
			return null;
		}
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.label ? `${loaderData.label} · Ledgerline` : "Section · Ledgerline" }, {
		name: "description",
		content: loaderData?.label ? `${loaderData.label} reporting from Ledgerline.` : "Section"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_category-Dcz2RArS.js.map
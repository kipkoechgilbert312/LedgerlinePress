import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { h as getSection } from "./api-functions-C-4pwt1W.js";
//#region src/routes/section/$category.tsx
var $$splitComponentImporter = () => import("./_category-DrsmQWS4.js");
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

//# sourceMappingURL=_category-Deu-pyfO.js.map
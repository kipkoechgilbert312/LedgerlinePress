import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { d as searchServicesFn, o as listSpaceCategoriesFn } from "./spaces-function-DNs76Hhx.js";
//#region src/routes/spaces/category.$slug.tsx
var $$splitComponentImporter = () => import("./category._slug-DDaE9GgM.js");
var Route = createFileRoute("/spaces/category/$slug")({
	loader: async ({ params }) => {
		const [home, categories, result] = await Promise.all([
			getHome(),
			listSpaceCategoriesFn(),
			searchServicesFn({ data: {
				category: params.slug,
				page: 1,
				limit: 30
			} })
		]);
		const cat = categories.find((c) => c.slug === params.slug);
		return {
			chrome: home.chrome,
			cat,
			children: categories.filter((c) => c.parentId === (cat?.id || "")),
			result
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.cat?.name || "Category"} · Ledgerline` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=category._slug-BIcH2f82.js.map
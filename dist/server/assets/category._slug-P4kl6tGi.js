import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getCategoryPageFn } from "./public-browse-function-C7S-1Mur.js";
//#region src/routes/category.$slug.tsx
var $$splitComponentImporter = () => import("./category._slug-DYDZdN_Z.js");
var Route = createFileRoute("/category/$slug")({
	loader: async ({ params }) => {
		try {
			return await getCategoryPageFn({ data: { slug: params.slug } });
		} catch {
			return {
				chrome: null,
				cat: {
					slug: params.slug,
					name: params.slug
				},
				stories: []
			};
		}
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.cat?.name || "Category"} · LedgerlinePress` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=category._slug-P4kl6tGi.js.map
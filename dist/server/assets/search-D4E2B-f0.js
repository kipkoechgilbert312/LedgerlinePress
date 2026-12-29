import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CFSt0ucL.js";
import { d as searchServicesFn, o as listSpaceCategoriesFn } from "./spaces-function-BfBgcP1C.js";
//#region src/routes/spaces/search.tsx
var $$splitComponentImporter = () => import("./search-BqiPXBuQ.js");
var Route = createFileRoute("/spaces/search")({
	validateSearch: (s) => ({
		q: typeof s.q === "string" ? s.q : void 0,
		category: typeof s.category === "string" ? s.category : void 0,
		page: s.page ? Number(s.page) : 1,
		sort: typeof s.sort === "string" ? s.sort : "recent"
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const [home, result, categories] = await Promise.all([
			getHome(),
			searchServicesFn({ data: {
				q: deps.q,
				category: deps.category,
				page: deps.page || 1,
				limit: 24,
				sort: deps.sort
			} }),
			listSpaceCategoriesFn()
		]);
		return {
			chrome: home.chrome,
			result,
			categories
		};
	},
	head: () => ({ meta: [{ title: "Search services · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=search-D4E2B-f0.js.map
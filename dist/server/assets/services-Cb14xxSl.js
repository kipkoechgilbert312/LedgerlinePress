import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as searchServicesFn, o as listSpaceCategoriesFn } from "./spaces-function-BP5Us5fu.js";
//#region src/routes/embed/services.tsx
var $$splitComponentImporter = () => import("./services-ckugElnr.js");
var Route = createFileRoute("/embed/services")({
	validateSearch: (s) => ({
		q: typeof s.q === "string" ? s.q : void 0,
		category: typeof s.category === "string" ? s.category : void 0,
		limit: s.limit ? Math.min(12, Math.max(1, Number(s.limit))) : 6,
		theme: typeof s.theme === "string" ? s.theme : "light"
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const [result, categories] = await Promise.all([searchServicesFn({ data: {
			q: deps.q,
			category: deps.category,
			page: 1,
			limit: deps.limit || 6,
			sort: "popular",
			source: "widget"
		} }), listSpaceCategoriesFn()]);
		return {
			result,
			categories
		};
	},
	head: () => ({ meta: [{ title: "Ledgerline services" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=services-Cb14xxSl.js.map
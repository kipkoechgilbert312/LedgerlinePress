import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { r as listPublicCategoriesPageFn } from "./public-browse-function-C7S-1Mur.js";
//#region src/routes/categories.index.tsx
var $$splitComponentImporter = () => import("./categories.index-e3BnOD1M.js");
var Route = createFileRoute("/categories/")({
	loader: async () => {
		try {
			return await listPublicCategoriesPageFn();
		} catch {
			return {
				chrome: null,
				cats: []
			};
		}
	},
	head: () => ({ meta: [{ title: "Categories · LedgerlinePress" }, {
		name: "description",
		content: "Browse LedgerlinePress sections — news, business, technology, careers, and more."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=categories.index-QObETHfd.js.map
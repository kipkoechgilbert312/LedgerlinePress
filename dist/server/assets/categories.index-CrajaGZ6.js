import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { r as listPublicCategoriesPageFn } from "./public-browse-function-C_MKbOBk.js";
//#region src/routes/categories.index.tsx
var $$splitComponentImporter = () => import("./categories.index-Bcogo-qT.js");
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

//# sourceMappingURL=categories.index-CrajaGZ6.js.map
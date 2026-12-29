import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-CtjFP5yB.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/become-author.tsx
var $$splitComponentImporter = () => import("./become-author-BE_f0ifY.js");
var Route = createFileRoute("/become-author")({
	head: ({ matches }) => pageHead("/become-author", "Become Author", "Apply to write for LedgerlinePress and share your reporting, guides and stories with readers.", matches),
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=become-author-C1SHgQB3.js.map
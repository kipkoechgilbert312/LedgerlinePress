import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { h as getSitemap } from "./api-functions-C3AETgS6.js";
//#region src/routes/sitemap.tsx
var $$splitComponentImporter = () => import("./sitemap-Bwrt6lbf.js");
var Route = createFileRoute("/sitemap")({
	loader: () => getSitemap(),
	head: () => ({ meta: [{ title: "Sitemap · Ledgerline" }, {
		name: "description",
		content: "Every public page on Ledgerline."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=sitemap-BP9xAr54.js.map
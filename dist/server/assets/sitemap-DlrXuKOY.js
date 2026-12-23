import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { h as getSitemap } from "./api-functions-xwkr_C8_.js";
//#region src/routes/sitemap.tsx
var $$splitComponentImporter = () => import("./sitemap-DY49ZZsh.js");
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

//# sourceMappingURL=sitemap-DlrXuKOY.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { _ as getSitemap } from "./api-functions-CFSt0ucL.js";
//#region src/routes/sitemap.tsx
var $$splitComponentImporter = () => import("./sitemap-CZt4s0Av.js");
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

//# sourceMappingURL=sitemap-ZXNPZz7V.js.map
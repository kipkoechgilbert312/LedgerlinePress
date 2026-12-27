import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { n as getProgrammaticPageFn } from "./seo-revenue-suite-function-C5evYUor.js";
//#region src/routes/local/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-CovsFkSL.js");
var Route = createFileRoute("/local/$slug")({
	loader: ({ params }) => getProgrammaticPageFn({ data: { slug: params.slug } }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-DYRlSE1Q.js.map
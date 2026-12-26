import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { n as getProgrammaticPageFn } from "./seo-revenue-suite-function-CfzHJ-i4.js";
//#region src/routes/local/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-Da3zdsQF.js");
var Route = createFileRoute("/local/$slug")({
	loader: ({ params }) => getProgrammaticPageFn({ data: { slug: params.slug } }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-BxRFaMVS.js.map
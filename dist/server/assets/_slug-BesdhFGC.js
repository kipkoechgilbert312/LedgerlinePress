import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { n as getProgrammaticPageFn } from "./seo-revenue-suite-function-DfXXd7t5.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/local/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-BzPRXZMI.js");
var Route = createFileRoute("/local/$slug")({
	head: ({ params, matches }) => {
		const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
		return pageHead(`/local/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
	},
	loader: ({ params }) => getProgrammaticPageFn({ data: { slug: params.slug } }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-BesdhFGC.js.map
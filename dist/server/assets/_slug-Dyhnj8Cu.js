import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/tenders/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DqCucvcC.js");
var Route = createFileRoute("/tenders/$slug")({
	head: ({ params, matches }) => {
		const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
		return pageHead(`/tenders/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-Dyhnj8Cu.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/press/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-C0roWER0.js");
var Route = createFileRoute("/press/$slug")({
	head: ({ params, matches }) => {
		const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
		return pageHead(`/press/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-C4Dvbn9B.js.map
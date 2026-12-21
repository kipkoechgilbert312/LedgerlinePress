import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { n as getTenantPublicFn } from "./tenant-function-C9oCQxkl.js";
//#region src/routes/t/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-C_yaLtiO.js");
var Route = createFileRoute("/t/$slug")({
	loader: async ({ params }) => {
		return { tenant: (await getTenantPublicFn({ data: { slug: params.slug } }).catch(() => ({ tenant: null }))).tenant };
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.tenant?.displayName || loaderData?.tenant?.name || "Organisation"} · LedgerlinePress` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-BAtZagU4.js.map
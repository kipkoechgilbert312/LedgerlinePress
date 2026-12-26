import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { n as getTenantPublicFn } from "./tenant-function-D3tZVOqS.js";
//#region src/routes/t/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-Cc4wshxT.js");
var Route = createFileRoute("/t/$slug")({
	loader: async ({ params }) => {
		return { tenant: (await getTenantPublicFn({ data: { slug: params.slug } }).catch(() => ({ tenant: null }))).tenant };
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.tenant?.displayName || loaderData?.tenant?.name || "Organisation"} · LedgerlinePress` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-BeH3ECWn.js.map
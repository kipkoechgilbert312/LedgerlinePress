import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { _t as getMePageDetailFn, p as getHome } from "./api-functions-woi-5jPn.js";
//#region src/routes/page/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DfTUeEgJ.js");
var Route = createFileRoute("/page/$slug")({
	loader: async ({ params }) => {
		const [home, page] = await Promise.all([getHome().catch(() => ({ chrome: {} })), getMePageDetailFn({ data: { slug: params.slug } }).catch(() => null)]);
		return { data: {
			chrome: home?.chrome,
			title: page?.title || params.slug,
			summary: page?.summary || "",
			body: page?.body || ""
		} };
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.data?.title || "Page"} · LedgerlinePress` }, {
		name: "description",
		content: loaderData?.data?.summary || ""
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-t1Y5Oj88.js.map
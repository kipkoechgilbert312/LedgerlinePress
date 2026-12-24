import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome, ht as getMePageDetailFn } from "./api-functions-C-4pwt1W.js";
//#region src/routes/page/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DkJMp8Q-.js");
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

//# sourceMappingURL=_slug-C4dmFA5Y.js.map
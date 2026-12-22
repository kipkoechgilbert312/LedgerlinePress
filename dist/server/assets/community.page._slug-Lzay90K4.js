import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome, ur as getPageFn } from "./api-functions--Y-h8BAz.js";
//#region src/routes/community.page.$slug.tsx
var $$splitComponentImporter = () => import("./community.page._slug-CQl2reZQ.js");
var Route = createFileRoute("/community/page/$slug")({
	loader: async ({ params }) => {
		const home = await getHome();
		const page = await getPageFn({ data: { slug: params.slug } });
		return {
			chrome: home.chrome,
			page
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=community.page._slug-Lzay90K4.js.map
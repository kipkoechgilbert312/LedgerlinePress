import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome, ur as getPageFn } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/community.page.$slug.tsx
var $$splitComponentImporter = () => import("./community.page._slug-_s0RmuqY.js");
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

//# sourceMappingURL=community.page._slug-DLTKIGB1.js.map
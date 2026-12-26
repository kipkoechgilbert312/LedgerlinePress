import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { Fr as getPageFn, p as getHome } from "./api-functions-CuxPHAhH.js";
//#region src/routes/community.page.$slug.tsx
var $$splitComponentImporter = () => import("./community.page._slug-C3chrn0J.js");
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

//# sourceMappingURL=community.page._slug-DUBAOCch.js.map
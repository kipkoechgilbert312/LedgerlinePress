import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-1dd7BmeV.js";
import { a as getGalleryFn } from "./varient-parity-BycGItx6.js";
//#region src/routes/gallery/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-Cp-BjEdP.js");
var Route = createFileRoute("/gallery/$slug")({
	loader: async ({ params }) => {
		const [gallery, home] = await Promise.all([getGalleryFn({ data: params.slug }), getHome()]);
		return {
			gallery,
			chrome: home.chrome
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-KqD_La_r.js.map
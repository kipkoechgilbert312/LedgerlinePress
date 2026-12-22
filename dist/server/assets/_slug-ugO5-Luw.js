import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
import { a as getGalleryFn } from "./varient-parity-COl2CT8m.js";
//#region src/routes/gallery/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-ClPmdy_E.js");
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

//# sourceMappingURL=_slug-ugO5-Luw.js.map
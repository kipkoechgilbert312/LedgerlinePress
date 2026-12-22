import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
import { a as getGalleryFn } from "./varient-parity-CUhQ4X5H.js";
//#region src/routes/gallery/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-C-ig3cRY.js");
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

//# sourceMappingURL=_slug-dNWbE-pu.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { a as getGalleryFn } from "./varient-parity-DSv-PxeG.js";
//#region src/routes/gallery/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-Cr3zbWea.js");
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

//# sourceMappingURL=_slug-BdlGQOzo.js.map
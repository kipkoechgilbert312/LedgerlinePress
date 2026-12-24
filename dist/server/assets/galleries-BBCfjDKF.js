import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { f as listGalleriesFn } from "./varient-parity-DSv-PxeG.js";
//#region src/routes/galleries.tsx
var $$splitComponentImporter = () => import("./galleries-DjQLoBSz.js");
var Route = createFileRoute("/galleries")({
	loader: async () => {
		const [galleries, home] = await Promise.all([listGalleriesFn({ data: false }), getHome()]);
		return {
			galleries,
			chrome: home.chrome
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=galleries-BBCfjDKF.js.map
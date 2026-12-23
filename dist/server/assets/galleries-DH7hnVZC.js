import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { f as listGalleriesFn } from "./varient-parity-fPNgCUkH.js";
//#region src/routes/galleries.tsx
var $$splitComponentImporter = () => import("./galleries-lCZvyTx8.js");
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

//# sourceMappingURL=galleries-DH7hnVZC.js.map
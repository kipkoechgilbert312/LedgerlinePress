import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CXlM1jPT.js";
import { f as listGalleriesFn } from "./varient-parity-DiXDMzD-.js";
//#region src/routes/galleries.tsx
var $$splitComponentImporter = () => import("./galleries-nCiZLT1Y.js");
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

//# sourceMappingURL=galleries-BibQuh-s.js.map
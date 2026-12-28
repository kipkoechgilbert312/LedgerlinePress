import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
import { f as listGalleriesFn } from "./varient-parity-gImSt8lF.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/galleries.tsx
var $$splitComponentImporter = () => import("./galleries-s0S0cxFu.js");
var Route = createFileRoute("/galleries")({
	head: ({ matches }) => pageHead("/galleries", "Galleries", "Browse photo galleries from LedgerlinePress stories and events.", matches),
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

//# sourceMappingURL=galleries-v7fhlUwC.js.map
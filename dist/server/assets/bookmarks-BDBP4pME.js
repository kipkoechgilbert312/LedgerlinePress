import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/bookmarks.tsx
var $$splitComponentImporter = () => import("./bookmarks-De3jx_RF.js");
var Route = createFileRoute("/bookmarks")({
	loader: async () => {
		const { getHome } = await import("./api-functions-Bm_HFQTF.js").then((n) => n.r);
		const home = await getHome();
		return {
			chrome: home.chrome,
			today: home.today
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=bookmarks-BDBP4pME.js.map
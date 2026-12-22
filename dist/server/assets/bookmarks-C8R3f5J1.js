import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/bookmarks.tsx
var $$splitComponentImporter = () => import("./bookmarks-CuDka4QD.js");
var Route = createFileRoute("/bookmarks")({
	loader: async () => {
		const { getHome } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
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

//# sourceMappingURL=bookmarks-C8R3f5J1.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/bookmarks.tsx
var $$splitComponentImporter = () => import("./bookmarks-B0y8VY51.js");
var Route = createFileRoute("/bookmarks")({
	loader: async () => {
		const { getHome } = await import("./api-functions-1dd7BmeV.js").then((n) => n.r);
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

//# sourceMappingURL=bookmarks-D-sL8RnP.js.map
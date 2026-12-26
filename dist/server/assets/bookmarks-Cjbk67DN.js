import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/bookmarks.tsx
var $$splitComponentImporter = () => import("./bookmarks-CUa1waYd.js");
var Route = createFileRoute("/bookmarks")({
	loader: async () => {
		const { getHome } = await import("./api-functions-woi-5jPn.js").then((n) => n.r);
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

//# sourceMappingURL=bookmarks-Cjbk67DN.js.map
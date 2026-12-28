import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/claim.tsx
var $$splitComponentImporter = () => import("./claim-os0gN_ax.js");
var Route = createFileRoute("/claim")({
	loader: async () => {
		const { getHome } = await import("./api-functions-CBM3cqiq.js").then((n) => n.r);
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

//# sourceMappingURL=claim-DDsNuj8c.js.map
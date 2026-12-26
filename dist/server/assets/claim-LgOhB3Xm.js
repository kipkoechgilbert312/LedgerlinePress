import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/claim.tsx
var $$splitComponentImporter = () => import("./claim-z3dG6hcl.js");
var Route = createFileRoute("/claim")({
	loader: async () => {
		const { getHome } = await import("./api-functions-CuxPHAhH.js").then((n) => n.r);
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

//# sourceMappingURL=claim-LgOhB3Xm.js.map
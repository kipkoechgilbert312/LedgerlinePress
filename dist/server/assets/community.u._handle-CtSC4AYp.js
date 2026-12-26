import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { Qr as socialProfileFn, p as getHome } from "./api-functions-B-o5bB8W.js";
//#region src/routes/community.u.$handle.tsx
var $$splitComponentImporter = () => import("./community.u._handle-Dxn8hKHH.js");
var Route = createFileRoute("/community/u/$handle")({
	loader: async ({ params }) => {
		const home = await getHome();
		const profile = await socialProfileFn({ data: { handle: params.handle } });
		return {
			chrome: home.chrome,
			profile
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=community.u._handle-CtSC4AYp.js.map
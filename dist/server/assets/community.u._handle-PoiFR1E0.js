import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome, ri as socialProfileFn } from "./api-functions-CBM3cqiq.js";
//#region src/routes/community.u.$handle.tsx
var $$splitComponentImporter = () => import("./community.u._handle-CJMher9p.js");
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

//# sourceMappingURL=community.u._handle-PoiFR1E0.js.map
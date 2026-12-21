import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/community.dashboard.tsx
var $$splitComponentImporter = () => import("./community.dashboard-CzSX_JPM.js");
var Route = createFileRoute("/community/dashboard")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "Creator dashboard · Community · Ledgerline" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=community.dashboard-BolHKVgt.js.map
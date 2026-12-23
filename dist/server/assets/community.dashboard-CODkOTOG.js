import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
//#region src/routes/community.dashboard.tsx
var $$splitComponentImporter = () => import("./community.dashboard-C4Vd0oHb.js");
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

//# sourceMappingURL=community.dashboard-CODkOTOG.js.map
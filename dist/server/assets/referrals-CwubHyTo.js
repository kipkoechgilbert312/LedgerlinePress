import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-dvII7t.js";
//#region src/routes/referrals/index.tsx
var $$splitComponentImporter = () => import("./referrals-DJzx_pn0.js");
var Route = createFileRoute("/referrals/")({
	validateSearch: (s) => ({ ref: typeof s.ref === "string" ? s.ref : void 0 }),
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "Refer & earn · Ledgerline" }, {
		name: "description",
		content: "Share your link and earn when people join through you."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=referrals-CwubHyTo.js.map
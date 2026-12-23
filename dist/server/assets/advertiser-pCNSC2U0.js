import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
//#region src/routes/advertiser.tsx
var $$splitComponentImporter = () => import("./advertiser-6Zwq51k7.js");
var Route = createFileRoute("/advertiser")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "Advertiser portal · Ledgerline" }, {
		name: "description",
		content: "Self-service campaigns: create, budget and manage clearly labelled ads on Ledgerline."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=advertiser-pCNSC2U0.js.map
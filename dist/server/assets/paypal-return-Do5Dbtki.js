import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-1dd7BmeV.js";
//#region src/routes/services/paypal-return.tsx
var $$splitComponentImporter = () => import("./paypal-return-dz7_v6Fh.js");
var Route = createFileRoute("/services/paypal-return")({
	validateSearch: (s) => ({ token: typeof s.token === "string" ? s.token : "" }),
	loader: async () => {
		return { chrome: (await getPage({ data: "about" }))?.chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=paypal-return-Do5Dbtki.js.map
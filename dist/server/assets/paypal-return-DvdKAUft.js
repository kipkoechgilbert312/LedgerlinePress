import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-CAmKKfK4.js";
//#region src/routes/services/paypal-return.tsx
var $$splitComponentImporter = () => import("./paypal-return-BB_4KT30.js");
var Route = createFileRoute("/services/paypal-return")({
	validateSearch: (s) => ({ token: typeof s.token === "string" ? s.token : "" }),
	loader: async () => {
		return { chrome: (await getPage({ data: "about" }))?.chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=paypal-return-DvdKAUft.js.map
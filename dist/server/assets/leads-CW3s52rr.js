import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
//#region src/routes/leads.tsx
var $$splitComponentImporter = () => import("./leads-DJlGw9-7.js");
var Route = createFileRoute("/leads")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "Qualified leads · Ledgerline" }, {
		name: "description",
		content: "Consent-based customer enquiries for providers. Pay only for leads you accept."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=leads-CW3s52rr.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/leads.tsx
var $$splitComponentImporter = () => import("./leads-DVHgxRPm.js");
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

//# sourceMappingURL=leads-Bkm0xiha.js.map
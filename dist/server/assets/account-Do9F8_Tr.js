import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
//#region src/routes/account.tsx
var $$splitComponentImporter = () => import("./account-e_0zZFk1.js");
var Route = createFileRoute("/account")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "My account · Ledgerline" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=account-Do9F8_Tr.js.map
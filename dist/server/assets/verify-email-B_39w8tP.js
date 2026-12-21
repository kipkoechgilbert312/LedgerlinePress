import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/verify-email.tsx
var $$splitComponentImporter = () => import("./verify-email-igirZs85.js");
var Route = createFileRoute("/verify-email")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	validateSearch: (s) => ({ token: typeof s.token === "string" ? s.token : "" }),
	head: () => ({ meta: [{ title: "Verify email · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=verify-email-B_39w8tP.js.map
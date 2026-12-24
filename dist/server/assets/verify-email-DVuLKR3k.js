import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
//#region src/routes/verify-email.tsx
var $$splitComponentImporter = () => import("./verify-email-vce9LlUk.js");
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

//# sourceMappingURL=verify-email-DVuLKR3k.js.map
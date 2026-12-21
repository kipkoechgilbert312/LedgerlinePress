import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/reset-password.tsx
var $$splitComponentImporter = () => import("./reset-password-CDo70dcD.js");
var Route = createFileRoute("/reset-password")({
	validateSearch: (search) => ({ token: typeof search.token === "string" ? search.token : "" }),
	head: () => ({ meta: [{ title: "Reset password · Ledgerline" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=reset-password-CwGufI9x.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/earn.tsx
var $$splitComponentImporter = () => import("./earn-DS1m0oKI.js");
var Route = createFileRoute("/earn")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [
		{ title: "Reader Rewards · Ledgerline" },
		{
			name: "description",
			content: "Reader Rewards, sharing, and inviting friends."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=earn-C-93jKwq.js.map
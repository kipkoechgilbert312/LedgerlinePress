import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
//#region src/routes/earn.tsx
var $$splitComponentImporter = () => import("./earn-BMwpWgQi.js");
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

//# sourceMappingURL=earn-BIoE4tsw.js.map
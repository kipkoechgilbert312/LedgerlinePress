import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
//#region src/routes/community.tsx
var $$splitComponentImporter = () => import("./community-CL6sXqvV.js");
var Route = createFileRoute("/community")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "Community · Ledgerline" }, {
		name: "description",
		content: "Share photos, memes, and updates. Connect with friends."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=community-C4RTc7wK.js.map
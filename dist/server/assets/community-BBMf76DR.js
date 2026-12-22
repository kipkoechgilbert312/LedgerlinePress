import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/community.tsx
var $$splitComponentImporter = () => import("./community-BD_R08od.js");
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

//# sourceMappingURL=community-BBMf76DR.js.map
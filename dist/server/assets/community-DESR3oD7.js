import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/community.tsx
var $$splitComponentImporter = () => import("./community-C0e2we4d.js");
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

//# sourceMappingURL=community-DESR3oD7.js.map
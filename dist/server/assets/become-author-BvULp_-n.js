import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-z1msj9JY.js";
//#region src/routes/become-author.tsx
var $$splitComponentImporter = () => import("./become-author-DVw49jNv.js");
var Route = createFileRoute("/become-author")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=become-author-BvULp_-n.js.map
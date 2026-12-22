import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-TxheZpxc.js";
//#region src/routes/become-author.tsx
var $$splitComponentImporter = () => import("./become-author-DThGlzvM.js");
var Route = createFileRoute("/become-author")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=become-author-ChIvZa_M.js.map
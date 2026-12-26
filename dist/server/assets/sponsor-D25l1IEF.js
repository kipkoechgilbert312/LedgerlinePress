import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-DE0Frazk.js";
//#region src/routes/newsletter/sponsor.tsx
var $$splitComponentImporter = () => import("./sponsor-yZ67mOZi.js");
var Route = createFileRoute("/newsletter/sponsor")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Sponsor the newsletter · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=sponsor-D25l1IEF.js.map
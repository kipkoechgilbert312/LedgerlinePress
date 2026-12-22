import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/newsletter/sponsor.tsx
var $$splitComponentImporter = () => import("./sponsor-BIt37gog.js");
var Route = createFileRoute("/newsletter/sponsor")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Sponsor the newsletter · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=sponsor-CjJNdmI4.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-CAmKKfK4.js";
//#region src/routes/newsletter/sponsor.tsx
var $$splitComponentImporter = () => import("./sponsor-CcNGDUmQ.js");
var Route = createFileRoute("/newsletter/sponsor")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Sponsor the newsletter · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=sponsor-C1CbsEME.js.map
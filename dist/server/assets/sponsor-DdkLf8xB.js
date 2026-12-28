import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CXlM1jPT.js";
//#region src/routes/newsletter/sponsor.tsx
var $$splitComponentImporter = () => import("./sponsor-I0b6QQCz.js");
var Route = createFileRoute("/newsletter/sponsor")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Sponsor the newsletter · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=sponsor-DdkLf8xB.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/advertise/takeover.tsx
var $$splitComponentImporter = () => import("./takeover-DjS-D-f7.js");
var Route = createFileRoute("/advertise/takeover")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Homepage takeover · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=takeover-Bi1t8OLf.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-1dd7BmeV.js";
//#region src/routes/advertise/takeover.tsx
var $$splitComponentImporter = () => import("./takeover-BAVE0A3-.js");
var Route = createFileRoute("/advertise/takeover")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Homepage takeover · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=takeover-B_4JbgrV.js.map
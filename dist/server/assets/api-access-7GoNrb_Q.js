import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
//#region src/routes/api-access.tsx
var $$splitComponentImporter = () => import("./api-access-BZHOcOQC.js");
var Route = createFileRoute("/api-access")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "API access · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=api-access-7GoNrb_Q.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CFSt0ucL.js";
//#region src/routes/messages.tsx
var $$splitComponentImporter = () => import("./messages-DNA1JmlL.js");
var Route = createFileRoute("/messages")({
	loader: async () => {
		return { chrome: (await getHome()).chrome };
	},
	head: () => ({ meta: [{ title: "Messages · LedgerlinePress" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=messages-CXgclrWO.js.map
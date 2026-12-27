import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as listServicesFn } from "./services-CZ7_DJhF.js";
import { m as getPage } from "./api-functions-B-dvII7t.js";
//#region src/routes/services/index.tsx
var $$splitComponentImporter = () => import("./services-D2z3b0gS.js");
var Route = createFileRoute("/services/")({
	loader: async () => {
		try {
			const [services, page] = await Promise.all([listServicesFn().catch(() => []), getPage({ data: "about" }).catch(() => null)]);
			return {
				services: services || [],
				chrome: page?.chrome
			};
		} catch {
			return {
				services: [],
				chrome: void 0
			};
		}
	},
	head: () => ({ meta: [{ title: "Premium career and writing services · LedgerlinePress" }, {
		name: "description",
		content: "Professional CV revamp, CV builder, cover letters and career services, delivered by our desk."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=services-BwxLj4-s.js.map
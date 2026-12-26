import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as listServicesFn } from "./services-BDBAShu2.js";
import { m as getPage } from "./api-functions-B-o5bB8W.js";
//#region src/routes/services/index.tsx
var $$splitComponentImporter = () => import("./services-BiG5228M.js");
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

//# sourceMappingURL=services-Dtp4v-O6.js.map
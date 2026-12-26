import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as listServicesFn } from "./services-DMVxZb3J.js";
import { m as getPage } from "./api-functions-1dd7BmeV.js";
//#region src/routes/services/index.tsx
var $$splitComponentImporter = () => import("./services-DfVoVtQm.js");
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
	head: () => ({ meta: [{ title: "Premium services · Ledgerline" }, {
		name: "description",
		content: "CV builder, CV revamp, cover letters and career services."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=services-qwyFVOS2.js.map
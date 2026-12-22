import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { l as listServicesFn } from "./services-dHD0Ahn7.js";
import { f as getPage } from "./api-functions--Y-h8BAz.js";
//#region src/routes/services/index.tsx
var $$splitComponentImporter = () => import("./services-CjPCRfj9.js");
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

//# sourceMappingURL=services-DSPqqxwV.js.map
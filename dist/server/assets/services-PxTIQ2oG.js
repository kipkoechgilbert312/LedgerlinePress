import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { l as listServicesFn } from "./services-uQ5mRybE.js";
import { f as getPage } from "./api-functions-Bm_HFQTF.js";
//#region src/routes/services/index.tsx
var $$splitComponentImporter = () => import("./services-n-tT2Pkc.js");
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

//# sourceMappingURL=services-PxTIQ2oG.js.map
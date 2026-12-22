import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions--Y-h8BAz.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-0gfHg54Q.js";
import { r as listCareerPositionsFn } from "./career-staff-function-CZSGfZlQ.js";
//#region src/routes/careers/index.tsx
var $$splitComponentImporter = () => import("./careers-CwQlOUqA.js");
var Route = createFileRoute("/careers/")({
	loader: async () => {
		const [home, data, terms] = await Promise.all([
			getHome(),
			listCareerPositionsFn().catch(() => ({ positions: [] })),
			getFeatureTermsFn({ data: { key: "career" } }).catch(() => ({ terms: null }))
		]);
		return {
			chrome: home?.chrome,
			positions: data?.positions || [],
			terms: terms?.terms ?? null
		};
	},
	head: () => ({ meta: [{ title: "Careers · Ledgerline" }, {
		name: "description",
		content: "Join the Ledgerline team. Open roles and how to apply."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=careers-mDLYRsdS.js.map
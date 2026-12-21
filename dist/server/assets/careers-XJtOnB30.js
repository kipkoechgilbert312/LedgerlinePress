import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-CAmKKfK4.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-DgPlU6A3.js";
import { r as listCareerPositionsFn } from "./career-staff-function-7Pnx-dMx.js";
//#region src/routes/careers/index.tsx
var $$splitComponentImporter = () => import("./careers-kVU1w2-2.js");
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

//# sourceMappingURL=careers-XJtOnB30.js.map
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { l as listCoursesFn, s as getFeatureTermsFn } from "./revenue-features-function-BaVmGlox.js";
//#region src/routes/courses/index.tsx
var $$splitComponentImporter = () => import("./courses-BeaLhtzO.js");
var Route = createFileRoute("/courses/")({
	loader: async () => {
		try {
			const [home, data, terms] = await Promise.all([
				getHome(),
				listCoursesFn().catch(() => ({ courses: [] })),
				getFeatureTermsFn({ data: { key: "courses" } }).catch(() => ({ terms: null }))
			]);
			return {
				chrome: home.chrome,
				courses: data.courses || [],
				terms: terms?.terms
			};
		} catch {
			return {
				chrome: void 0,
				courses: [],
				terms: null
			};
		}
	},
	head: () => ({ meta: [{ title: "StudyHub — Learning & Career Resources · LedgerlinePress" }, {
		name: "description",
		content: "Short practical courses. Enroll with M-Pesa or card."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=courses-BdYKl09E.js.map
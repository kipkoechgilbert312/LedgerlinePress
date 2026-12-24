import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { l as listCoursesFn, s as getFeatureTermsFn } from "./revenue-features-function-BJW6RWOK.js";
//#region src/routes/courses/index.tsx
var $$splitComponentImporter = () => import("./courses-PdPb1MEg.js");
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

//# sourceMappingURL=courses-D2M5JFl0.js.map
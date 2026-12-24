import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { a as getExamAttemptFn } from "./course-learning-function-cV-nNqPb.js";
//#region src/routes/courses/$slug.exam.$attemptId.tsx
var $$splitComponentImporter = () => import("./_slug.exam._attemptId-p-z0rCcM.js");
var Route = createFileRoute("/courses/$slug/exam/$attemptId")({
	loader: async ({ params }) => {
		const home = await getHome();
		try {
			const data = await getExamAttemptFn({ data: { attemptId: params.attemptId } });
			return {
				chrome: home.chrome,
				...data,
				slug: params.slug,
				attemptId: params.attemptId,
				error: null
			};
		} catch (e) {
			return {
				chrome: home.chrome,
				attempt: null,
				questions: [],
				exam: null,
				slug: params.slug,
				attemptId: params.attemptId,
				error: String(e?.message || e)
			};
		}
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug.exam._attemptId-6C-V_dfs.js.map
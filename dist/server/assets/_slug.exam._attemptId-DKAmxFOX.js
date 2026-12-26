import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome, sr as getExamAttemptFn } from "./api-functions-B-o5bB8W.js";
//#region src/routes/courses/$slug.exam.$attemptId.tsx
var $$splitComponentImporter = () => import("./_slug.exam._attemptId-CFO-5PFi.js");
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

//# sourceMappingURL=_slug.exam._attemptId-DKAmxFOX.js.map
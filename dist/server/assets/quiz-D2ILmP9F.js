import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { c as getTodayQuizFn } from "./daily-revenue-function-C4A58Cb4.js";
//#region src/routes/quiz.tsx
var $$splitComponentImporter = () => import("./quiz-DSSwzqfd.js");
var Route = createFileRoute("/quiz")({
	loader: async () => {
		const [home, q] = await Promise.all([getHome(), getTodayQuizFn().catch(() => ({ quiz: null }))]);
		return {
			chrome: home.chrome,
			quiz: q.quiz
		};
	},
	head: () => ({ meta: [{ title: "Pulse — Polls, Quizzes & Opinion · LedgerlinePress" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=quiz-D2ILmP9F.js.map
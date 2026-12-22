import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
import { c as getTodayQuizFn } from "./daily-revenue-function-Dy5lkrn_.js";
//#region src/routes/quiz.tsx
var $$splitComponentImporter = () => import("./quiz-nPOAj5oW.js");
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

//# sourceMappingURL=quiz-Dgp0nPVi.js.map
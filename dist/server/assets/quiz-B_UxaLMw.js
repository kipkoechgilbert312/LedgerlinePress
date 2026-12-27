import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CWfW-hv-.js";
import { c as getTodayQuizFn } from "./daily-revenue-function-K3fKXeRz.js";
//#region src/routes/quiz.tsx
var $$splitComponentImporter = () => import("./quiz-DrW4gmbv.js");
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

//# sourceMappingURL=quiz-B_UxaLMw.js.map
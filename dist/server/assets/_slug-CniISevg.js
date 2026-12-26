import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { w as submitQuizFn } from "./varient-parity-BDXuLZPW.js";
import { t as Route } from "./_slug-BQDxCAeB.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
//#region src/components/quiz-player.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function QuizPlayer({ quiz }) {
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [result, setResult] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)("");
	async function onSubmit() {
		setBusy(true);
		setErr("");
		try {
			const voterKey = typeof window !== "undefined" ? localStorage.getItem("ll_vid") || crypto.randomUUID() : crypto.randomUUID();
			if (typeof window !== "undefined") localStorage.setItem("ll_vid", voterKey);
			const res = await submitQuizFn({ data: {
				quizId: quiz.id,
				voterKey,
				answers
			} });
			if (!res.ok) {
				setErr(res.error || "Could not submit");
				return;
			}
			setResult({
				score: res.score,
				totalQuestions: res.totalQuestions,
				result: res.result ? {
					title: res.result.title,
					description: res.result.description
				} : null
			});
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Failed");
		} finally {
			setBusy(false);
		}
	}
	if (result) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-8 rounded-xl border border-line bg-card p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-widest text-claret",
				children: "Quiz result"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 font-serif text-2xl font-semibold",
				children: result.result?.title || `Score: ${result.score} / ${result.totalQuestions}`
			}),
			result.result?.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-mute",
				children: result.result.description
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm",
				children: [
					"You got ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: result.score }),
					" of ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: result.totalQuestions }),
					" correct."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-4 rounded-lg bg-claret px-4 py-2 text-sm font-medium text-white",
				onClick: () => {
					setResult(null);
					setAnswers({});
				},
				children: "Try again"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-8 space-y-6 rounded-xl border border-line bg-card p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-widest text-claret",
					children: quiz.quizType === "personality" ? "Personality quiz" : "Trivia quiz"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-serif text-3xl font-semibold",
					children: quiz.title
				}),
				quiz.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: quiz.description
				}) : null
			] }),
			quiz.questions.map((q, qi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "rounded-lg border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
					className: "px-1 text-sm font-semibold",
					children: [
						qi + 1,
						". ",
						q.text
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 space-y-2",
					children: q.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex cursor-pointer items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: q.id,
							value: o.id,
							checked: answers[q.id] === o.id,
							onChange: () => setAnswers((a) => ({
								...a,
								[q.id]: o.id
							})),
							className: "accent-claret"
						}), o.label]
					}, o.id))
				})]
			}, q.id)),
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-red-600",
				children: err
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: busy || Object.keys(answers).length < quiz.questions.length,
				onClick: onSubmit,
				className: "rounded-lg bg-claret px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50",
				children: busy ? "Submitting…" : "See results"
			})
		]
	});
}
//#endregion
//#region src/routes/quiz/$slug.tsx?tsr-split=component
function QuizPage() {
	const { quiz, chrome } = Route.useLoaderData();
	if (!quiz || quiz.status !== "published") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-4 py-16 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Quiz not found"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/",
				className: "mt-4 inline-block text-claret underline",
				children: "Home"
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-2xl px-4 py-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizPlayer, { quiz })
		})
	});
}
//#endregion
export { QuizPage as component };

//# sourceMappingURL=_slug-CniISevg.js.map
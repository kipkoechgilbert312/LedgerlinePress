import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { f as submitExamFn } from "./course-learning-function-RUQgFptj.js";
import { t as Route } from "./_slug.exam._attemptId-DwN7qi2h.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
//#region src/routes/courses/$slug.exam.$attemptId.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExamPage() {
	const { chrome, attempt, questions, exam, slug, attemptId, error } = Route.useLoaderData();
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [left, setLeft] = (0, import_react.useState)(0);
	const [result, setResult] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)(error || "");
	(0, import_react.useEffect)(() => {
		if (!attempt?.ends_at) return;
		const tick = () => {
			const ms = new Date(attempt.ends_at).getTime() - Date.now();
			setLeft(Math.max(0, Math.floor(ms / 1e3)));
		};
		tick();
		const t = setInterval(tick, 1e3);
		return () => clearInterval(t);
	}, [attempt?.ends_at]);
	if (!attempt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-3 py-12 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-mute",
				children: err || "Exam attempt not found."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/courses/$slug/learn",
				params: { slug },
				className: "mt-4 inline-block text-claret underline",
				children: "Back to learn"
			})]
		})
	});
	if (attempt.status !== "in_progress" || result) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-3 py-10 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Exam result"
				}),
				result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 text-3xl font-bold",
						children: [result.scorePercent, "%"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: result.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							"Required: ",
							result.passPercent,
							"%"
						]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-mute",
					children: [
						"This attempt is closed",
						attempt.score_percent != null ? ` · Score ${attempt.score_percent}%` : "",
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/courses/$slug/learn",
					params: { slug },
					className: btnClass + " mt-6 inline-block",
					children: "Back to learning path"
				})
			]
		})
	});
	const mm = Math.floor(left / 60);
	const ss = left % 60;
	async function submit() {
		setBusy(true);
		setErr("");
		try {
			const res = await submitExamFn({ data: {
				attemptId,
				answers
			} });
			setResult(res);
		} catch (e) {
			setErr(String(e?.message || e));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-xl text-claret",
						children: exam?.title || "Exam"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `font-mono text-lg font-bold ${left < 60 ? "text-red-600" : "text-ink"}`,
						children: [
							mm,
							":",
							ss.toString().padStart(2, "0")
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-mute",
					children: "Submit before the timer ends."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-6 space-y-6",
					children: (questions || []).map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold text-sm",
							children: [
								i + 1,
								". ",
								q.prompt
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: (q.choices || []).map((ch, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex cursor-pointer items-start gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: q.id,
									checked: answers[q.id] === ci,
									onChange: () => setAnswers((a) => ({
										...a,
										[q.id]: ci
									}))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ch })]
							}) }, ci))
						})]
					}, q.id))
				}),
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-claret",
					children: err
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass + " mt-6",
					disabled: busy || left === 0,
					onClick: () => void submit(),
					children: busy ? "Submitting…" : "Submit exam"
				})
			]
		})
	});
}
//#endregion
export { ExamPage as component };

//# sourceMappingURL=_slug.exam._attemptId-CgnS71pU.js.map
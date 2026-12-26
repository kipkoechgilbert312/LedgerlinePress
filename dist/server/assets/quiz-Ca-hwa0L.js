import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { c as getTodayQuizFn, s as enterDailyQuizFn } from "./daily-revenue-function-CZxPRh4O.js";
import { t as Route } from "./quiz-BcWuNRIC.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-nk2cvsP-.js";
//#region src/routes/quiz.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function QuizPage() {
	const { chrome, quiz: initial } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [quiz, setQuiz] = (0, import_react.useState)(initial);
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const t = setInterval(() => {
			getTodayQuizFn().then((r) => setQuiz(r.quiz)).catch(() => void 0);
		}, 2e4);
		return () => clearInterval(t);
	}, []);
	async function enter(optionId) {
		if (!user || !quiz) {
			setMsg("Sign in to enter.");
			return;
		}
		try {
			const res = await enterDailyQuizFn({ data: {
				quizId: quiz.id,
				optionId
			} });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setMsg("Pay entry fee to lock your answer.");
		} catch (e) {
			setMsg(e?.message || "Could not enter");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Pulse"
				}),
				!quiz ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-mute",
					children: "No quiz today. Check back later."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-lg",
						children: quiz.question
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-mute",
						children: [
							"Entry KSh ",
							((quiz.entryPriceCents || 0) / 100).toLocaleString(),
							" · Pot KSh ",
							((quiz.potCents || 0) / 100).toLocaleString(),
							" · ",
							quiz.entrantCount || 0,
							" entrants"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-6 space-y-2",
						children: (quiz.options || []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " w-full text-left",
							onClick: () => void enter(o.id),
							disabled: quiz.status !== "open",
							children: o.label
						}) }, o.id))
					})
				] }),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline text-teal-800",
						children: "Sign in"
					}), " to play."]
				}) : null,
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "daily_quiz",
						amountCents: amount,
						refId: orderId,
						description: "Daily quiz entry"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { QuizPage as component };

//# sourceMappingURL=quiz-Ca-hwa0L.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { c as getTodayQuizFn, i as adminSettleDailyQuizFn, l as listDailyRevenueSettingsFn, n as adminSaveDailyQuizFn, r as adminSetDailyRevenueSettingFn, t as adminListDailyRevenueOrdersFn } from "./daily-revenue-function-BkJkIlM_.js";
//#region src/routes/desk/daily-revenue.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DeskDailyRevenue() {
	const [settings, setSettings] = (0, import_react.useState)([]);
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [quiz, setQuiz] = (0, import_react.useState)(null);
	const [qTitle, setQTitle] = (0, import_react.useState)("Daily quiz");
	const [qQuestion, setQQuestion] = (0, import_react.useState)("");
	const [qOpts, setQOpts] = (0, import_react.useState)("A\nB\nC\nD");
	const [msg, setMsg] = (0, import_react.useState)("");
	async function reload() {
		const [s, o, t] = await Promise.all([
			listDailyRevenueSettingsFn(),
			adminListDailyRevenueOrdersFn().catch(() => ({ orders: [] })),
			getTodayQuizFn().catch(() => ({ quiz: null }))
		]);
		setSettings(s.settings || []);
		setOrders(o.orders || []);
		setQuiz(t.quiz);
	}
	(0, import_react.useEffect)(() => {
		reload().catch(() => void 0);
	}, []);
	async function toggle(key, enabled) {
		await adminSetDailyRevenueSettingFn({ data: {
			featureKey: key,
			enabled
		} });
		setMsg(`${key} ${enabled ? "enabled" : "disabled"}`);
		await reload();
	}
	async function setPrice(key, priceKes) {
		const cents = Math.round(parseFloat(priceKes || "0") * 100);
		await adminSetDailyRevenueSettingFn({ data: {
			featureKey: key,
			priceCents: cents
		} });
		setMsg(`Updated price for ${key}`);
		await reload();
	}
	async function saveQuiz(e) {
		e.preventDefault();
		const options = qOpts.split("\n").map((l, i) => ({
			id: `o${i + 1}`,
			label: l.trim(),
			correct: i === 0
		})).filter((o) => o.label);
		await adminSaveDailyQuizFn({ data: {
			title: qTitle,
			question: qQuestion,
			options
		} });
		setMsg("Quiz saved for today");
		await reload();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Daily revenue features"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Enable/disable each product and set base prices (KES). Payments use M-Pesa STK / wallet via feature keys."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-green-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 space-y-3",
				children: settings.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "rounded-xl border border-line p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: s.label || s.feature_key }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: s.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs mt-1",
								children: [
									"KSh ",
									(Number(s.price_cents || 0) / 100).toLocaleString(),
									" · ",
									s.duration_hours,
									"h default"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-24",
								type: "number",
								defaultValue: Number(s.price_cents || 0) / 100,
								onBlur: (e) => void setPrice(s.feature_key, e.target.value),
								title: "Price KES"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-xs",
								onClick: () => void toggle(s.feature_key, !s.enabled),
								children: s.enabled ? "Disable" : "Enable"
							})]
						})]
					})
				}, s.feature_key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-10 font-serif text-xl",
				children: "Today's quiz"
			}),
			quiz ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-mute mt-1",
				children: [
					"Live: ",
					quiz.question,
					" · pot KSh ",
					((quiz.potCents || 0) / 100).toLocaleString(),
					" · ",
					quiz.entrantCount,
					" entrants",
					quiz.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ml-2 underline text-teal-800",
						onClick: () => void adminSettleDailyQuizFn({ data: { quizId: quiz.id } }).then(() => reload()),
						children: "Settle now"
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: saveQuiz,
				className: "mt-3 space-y-2 rounded border border-line p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						value: qTitle,
						onChange: (e) => setQTitle(e.target.value),
						placeholder: "Title"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						required: true,
						value: qQuestion,
						onChange: (e) => setQQuestion(e.target.value),
						placeholder: "Question"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 4,
						value: qOpts,
						onChange: (e) => setQOpts(e.target.value),
						placeholder: "Options one per line (first = correct for settle)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Save today's quiz"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-10 font-serif text-xl",
				children: "Recent orders"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-2 max-h-64 overflow-y-auto space-y-1 text-sm",
				children: [orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between border-b border-line py-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						o.kind,
						" · ",
						o.status
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["KSh ", (Number(o.amount_cents || 0) / 100).toLocaleString()] })]
				}, o.kind + o.id)), !orders.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-mute",
					children: "No orders yet"
				}) : null]
			})
		]
	});
}
//#endregion
export { DeskDailyRevenue as component };

//# sourceMappingURL=daily-revenue-CuEV7WBg.js.map
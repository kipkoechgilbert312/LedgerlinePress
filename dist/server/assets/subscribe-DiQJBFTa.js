import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as myTenderAccountFn, r as listTenderPlansFn, s as subscribeTenderPlanFn } from "./tenders-function-DNS44E2N.js";
//#region src/routes/tenders/subscribe.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, currency = "KES") {
	return `${(cents / 100).toLocaleString()} ${currency}`;
}
function TenderSubscribe() {
	const [plans, setPlans] = (0, import_react.useState)([]);
	const [account, setAccount] = (0, import_react.useState)(null);
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		listTenderPlansFn().then((r) => setPlans(r.plans || []));
		myTenderAccountFn().then(setAccount).catch(() => null);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/tenders",
				className: "text-sm text-claret",
				children: "← Tenders"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Bidder subscription"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Subscribe to view full opportunities and submit bids on government and corporate tenders."
			}),
			account?.subscription?.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm",
				children: [
					"Active until ",
					String(account.subscription.endsAt).slice(0, 10),
					". Bids used:",
					" ",
					account.subscription.bidsUsed ?? 0
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-line bg-card p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-mute",
						children: "Pay with"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "rounded border border-line px-2 py-1.5",
						value: payMethod,
						onChange: (e) => setPayMethod(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "mpesa",
								children: "M-Pesa (STK prompt)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "wallet",
								children: "Wallet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "pending",
								children: "Other / invoice"
							})
						]
					})]
				}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-mute",
						children: "M-Pesa phone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "rounded border border-line px-2 py-1.5",
						placeholder: "2547…",
						value: phone,
						onChange: (e) => setPhone(e.target.value)
					})]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid gap-4",
				children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-xl border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-mute",
								children: p.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-mute",
								children: [
									p.durationDays,
									" days ·",
									" ",
									p.maxBids === 0 ? "Unlimited bids" : `Up to ${p.maxBids} bids`,
									p.alerts ? " · Alerts" : ""
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold",
							children: money(p.priceCents, p.currency)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: !!busy,
						className: "mt-3 rounded-lg bg-claret px-4 py-2 text-sm font-semibold text-white disabled:opacity-50",
						onClick: () => {
							setBusy(p.id);
							setErr("");
							subscribeTenderPlanFn({ data: {
								planId: p.id,
								payMethod,
								phone: payMethod === "mpesa" ? phone : void 0
							} }).then((r) => {
								setMsg(r.message);
								myTenderAccountFn().then(setAccount).catch(() => null);
							}).catch((e) => setErr(e instanceof Error ? e.message : "Failed")).finally(() => setBusy(""));
						},
						children: busy === p.id ? "Processing…" : payMethod === "mpesa" ? "Pay with M-Pesa" : payMethod === "wallet" ? "Pay with wallet" : "Place order"
					})]
				}, p.id))
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-emerald-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: err
			}) : null
		]
	});
}
//#endregion
export { TenderSubscribe as component };

//# sourceMappingURL=subscribe-DiQJBFTa.js.map
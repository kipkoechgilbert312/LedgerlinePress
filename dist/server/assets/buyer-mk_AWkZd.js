import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { a as requestAutoWithdrawFn, n as SiteFrame, o as validateAndSavePayoutDetailsFn } from "./site-frame-CbKK8XgV.js";
import { n as buyerOptInEarnFn, r as buyerSetNotifyFn, s as requestBuyerPortalFn, t as buyerListOrdersFn } from "./self-serve-revenue-function-DBxfwIaj.js";
//#region src/components/payout-details-form.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function PayoutDetailsForm() {
	const [method, setMethod] = (0, import_react.useState)("mpesa");
	const [details, setDetails] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [valid, setValid] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line p-4 space-y-3 max-w-md",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold text-sm",
				children: "Payout details"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute",
				children: "Required before withdrawals. The system validates format (M-Pesa number, bank account, PayPal email, USDT, Bybit)."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: inputClass,
				value: method,
				onChange: (e) => setMethod(e.target.value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "mpesa",
						children: "M-Pesa"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "bank",
						children: "Bank"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "paypal",
						children: "PayPal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "usdt",
						children: "USDT"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "bybit",
						children: "Bybit"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Phone / account / email / wallet",
				value: details,
				onChange: (e) => setDetails(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass,
				onClick: () => void validateAndSavePayoutDetailsFn({ data: {
					method,
					details,
					autoWithdraw: true
				} }).then((r) => {
					setValid(r.valid);
					setMsg(r.hint);
				}),
				children: "Save & validate"
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `text-xs ${valid ? "text-teal-800" : "text-amber-800"}`,
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass + " w-full",
				onClick: () => void requestAutoWithdrawFn({ data: {} }).then((r) => setMsg(r.message)).catch((e) => setMsg(e?.message || "Failed")),
				children: "Request withdrawal"
			})
		]
	});
}
//#endregion
//#region src/routes/buyer.tsx?tsr-split=component
function BuyerPage() {
	const { user } = useCurrentUserState();
	const [email, setEmail] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [earnPrompt, setEarnPrompt] = (0, import_react.useState)(true);
	async function loadOrders() {
		try {
			const r = await buyerListOrdersFn({ data: {
				email,
				code: code || void 0
			} });
			setOrders(r.items || []);
			setMsg("");
		} catch (e) {
			setMsg(e?.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl px-4 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Buyer dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Monitor paid services, performance, and emails. Request a login code if you paid as a guest."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Email",
						value: email,
						onChange: (e) => setEmail(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Portal code",
						value: code,
						onChange: (e) => setCode(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void requestBuyerPortalFn({ data: { email } }).then((r) => setMsg(r.message || "")),
						children: "Email me access"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void loadOrders(),
						children: "Load orders"
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}) : null,
			earnPrompt && user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: "Do you want to earn money you can withdraw?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute mt-1",
						children: "Reading, sharing, referrals and more can credit your balance when enabled."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void buyerOptInEarnFn({ data: { yes: true } }).then(() => {
								setEarnPrompt(false);
								setMsg("Earning enabled. Set payout details below.");
							}),
							children: "Yes, enable earning"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs underline",
							onClick: () => setEarnPrompt(false),
							children: "Not now"
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2 text-sm",
				children: orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "border border-line rounded-lg p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: o.product_key
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-mute",
							children: [
								o.status,
								" · ",
								(o.amount_cents / 100).toFixed(0),
								" KES · ",
								o.ends_at ? `until ${o.ends_at}` : "no expiry"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs mt-1",
							children: ["Performance: ", JSON.stringify(o.performance_json || {})]
						})
					]
				}, o.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2 text-xs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "underline",
					onClick: () => void buyerSetNotifyFn({ data: {
						email,
						unsubscribeAll: true
					} }).then((r) => setMsg(r.message || "")),
					children: "Unsubscribe all emails"
				})
			}),
			user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold text-sm mb-2",
				children: "Payout details"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutDetailsForm, {})] }) : null
		]
	}) });
}
//#endregion
export { BuyerPage as component };

//# sourceMappingURL=buyer-mk_AWkZd.js.map
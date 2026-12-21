import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { f as subscribeNewsAlertsFn } from "./daily-revenue-function-C4A58Cb4.js";
import { t as Route } from "./alerts-BruZV2ws.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-BS091Zfu.js";
//#region src/routes/alerts.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AlertsPage() {
	const { chrome, cfg } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [phone, setPhone] = (0, import_react.useState)("");
	const [channel, setChannel] = (0, import_react.useState)("sms");
	const [planId, setPlanId] = (0, import_react.useState)("weekly");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	async function submit(e) {
		e.preventDefault();
		if (!user) {
			setMsg("Sign in first.");
			return;
		}
		try {
			const res = await subscribeNewsAlertsFn({ data: {
				channel,
				phone,
				planId
			} });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setMsg("Complete M-Pesa payment to activate alerts.");
		} catch (err) {
			setMsg(err?.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "News alerts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Breaking news to SMS or WhatsApp. Cancel anytime at period end."
				}),
				cfg && cfg.enabled === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-amber-800",
					children: "Alerts are disabled by LedgerlinePress."
				}) : !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline text-teal-800",
						children: "Sign in"
					}), " to subscribe."]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " w-full",
							value: channel,
							onChange: (e) => setChannel(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "sms",
								children: "SMS"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "whatsapp",
								children: "WhatsApp"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-full",
							required: true,
							placeholder: "07… phone",
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " w-full",
							value: planId,
							onChange: (e) => setPlanId(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "weekly",
								children: "Weekly"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "monthly",
								children: "Monthly"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							children: "Subscribe & pay"
						})
					]
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "news_alerts",
						amountCents: amount,
						refId: orderId,
						description: "News alerts plan"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { AlertsPage as component };

//# sourceMappingURL=alerts-DATnnaul.js.map
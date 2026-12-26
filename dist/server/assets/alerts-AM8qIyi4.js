import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./alerts-Bbt9htAf.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-HffOGQeA.js";
import { a as startTenderAlertsFn } from "./revenue-all-complete-function-BG-M1gjW.js";
//#region src/routes/tenders/alerts.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TenderAlertsPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [categories, setCat] = (0, import_react.useState)("");
	const [planId, setPlan] = (0, import_react.useState)("monthly");
	const [channel, setChannel] = (0, import_react.useState)("email");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	async function buy(e) {
		e.preventDefault();
		if (!user) {
			setMsg("Sign in first");
			return;
		}
		try {
			const r = await startTenderAlertsFn({ data: {
				email,
				phone,
				categories,
				planId,
				channel,
				autoRenew: true
			} });
			setOrderId(r.orderId);
			setAmount(r.amountCents);
			setMsg("Complete payment to activate tender alerts.");
		} catch (err) {
			setMsg(err?.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Tender & RFP alerts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "B2B digests of matching tenders by email, SMS, or WhatsApp."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: buy,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Work email",
							value: email,
							onChange: (e) => setEmail(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Phone (for SMS/WhatsApp)",
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Categories (e.g. construction, ICT)",
							value: categories,
							onChange: (e) => setCat(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: planId,
							onChange: (e) => setPlan(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "monthly",
								children: "Monthly"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "quarterly",
								children: "Quarterly (save)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: channel,
							onChange: (e) => setChannel(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "email",
									children: "Email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "sms",
									children: "SMS"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "whatsapp",
									children: "WhatsApp"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass + " w-full",
							children: "Continue to payment"
						})
					]
				}),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline",
						children: "Sign in"
					})
				}) : null,
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "tender_alerts",
						amountCents: amount,
						refId: orderId,
						description: "Tender alerts"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { TenderAlertsPage as component };

//# sourceMappingURL=alerts-AM8qIyi4.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./api-access-CD7uXSUR.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-BP6D7S8_.js";
import { t as startApiLicenseFn } from "./revenue-all-complete-function-LiSxTMSB.js";
//#region src/routes/api-access.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ApiAccessPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [orgName, setOrg] = (0, import_react.useState)("");
	const [tier, setTier] = (0, import_react.useState)("starter");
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
			const r = await startApiLicenseFn({ data: {
				orgName,
				tier
			} });
			setOrderId(r.orderId);
			setAmount(r.amountCents);
			setMsg("Complete payment. API key is issued after confirmation.");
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
					children: "API / white-label feed"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "License our news API for your app or site. Monthly billing."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: buy,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Organisation name",
							value: orgName,
							onChange: (e) => setOrg(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: tier,
							onChange: (e) => setTier(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "starter",
									children: "Starter — 1,000 req/day"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "pro",
									children: "Pro — 10,000 req/day"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "enterprise",
									children: "Enterprise — 100,000 req/day"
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
						featureKey: "api_license",
						amountCents: amount,
						refId: orderId,
						description: "API license"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { ApiAccessPage as component };

//# sourceMappingURL=api-access-D7xu8syY.js.map
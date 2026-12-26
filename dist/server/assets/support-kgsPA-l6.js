import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./support-COBeb4XN.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-nk2cvsP-.js";
import { n as startAuthorMembershipFn } from "./revenue-all-complete-function-irtVu1Dk.js";
//#region src/routes/support.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SupportPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [authorId, setAuthorId] = (0, import_react.useState)("");
	const [amountKes, setAmountKes] = (0, import_react.useState)("500");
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
			const cents = Math.round(Number(amountKes) * 100);
			const r = await startAuthorMembershipFn({ data: {
				authorId,
				amountCents: cents,
				autoRenew: true
			} });
			setOrderId(r.orderId);
			setAmount(r.amountCents);
			setMsg("Complete payment to start a monthly membership for this writer.");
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
					children: "Support a writer"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Monthly membership — writers earn most of each payment; platform takes a small fee."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: buy,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Author user id or handle id",
							value: authorId,
							onChange: (e) => setAuthorId(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							min: 20,
							placeholder: "Monthly amount (KES)",
							value: amountKes,
							onChange: (e) => setAmountKes(e.target.value)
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
						featureKey: "author_membership",
						amountCents: amount,
						refId: orderId,
						description: "Author membership"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { SupportPage as component };

//# sourceMappingURL=support-kgsPA-l6.js.map
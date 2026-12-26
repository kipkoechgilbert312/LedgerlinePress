import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./takeover-FwJyoEl7.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-qKMIjDjq.js";
import { r as startHomepageTakeoverFn } from "./revenue-all-complete-function-DFRvx0cd.js";
//#region src/routes/advertise/takeover.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TakeoverPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [brandName, setBrand] = (0, import_react.useState)("");
	const [headline, setHeadline] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [ctaUrl, setCta] = (0, import_react.useState)("");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	async function submit(e) {
		e.preventDefault();
		if (!user) {
			setMsg("Sign in first");
			return;
		}
		try {
			const r = await startHomepageTakeoverFn({ data: {
				brandName,
				headline,
				body,
				ctaUrl
			} });
			setOrderId(r.orderId);
			setAmount(r.amountCents);
			setMsg("Complete payment to book your 24h homepage takeover.");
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
					children: "Homepage daily takeover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Exclusive top placement on the homepage / For You for 24 hours."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Brand name",
							value: brandName,
							onChange: (e) => setBrand(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Headline",
							value: headline,
							onChange: (e) => setHeadline(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							placeholder: "Short body",
							value: body,
							onChange: (e) => setBody(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "CTA URL",
							value: ctaUrl,
							onChange: (e) => setCta(e.target.value)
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
						featureKey: "homepage_takeover",
						amountCents: amount,
						refId: orderId,
						description: "Homepage takeover"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { TakeoverPage as component };

//# sourceMappingURL=takeover-CeY7EMVd.js.map
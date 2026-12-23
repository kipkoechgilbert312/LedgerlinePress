import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./sponsor-C9cn_SN5.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-BP6D7S8_.js";
import { i as startNewsletterSponsorFn } from "./revenue-all-complete-function-LiSxTMSB.js";
//#region src/routes/newsletter/sponsor.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SponsorPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [brandName, setBrand] = (0, import_react.useState)("");
	const [blurb, setBlurb] = (0, import_react.useState)("");
	const [ctaUrl, setCta] = (0, import_react.useState)("");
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
			const r = await startNewsletterSponsorFn({ data: {
				brandName,
				blurb,
				ctaUrl
			} });
			setOrderId(r.orderId);
			setAmount(r.amountCents);
			setMsg("Complete payment. LedgerlinePress confirms the issue slot.");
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
					children: "Sponsor the newsletter"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "One fixed sponsor slot per issue — high attention, predictable weekly revenue."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: buy,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Brand name",
							value: brandName,
							onChange: (e) => setBrand(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							placeholder: "Short sponsor blurb",
							value: blurb,
							onChange: (e) => setBlurb(e.target.value)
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
						featureKey: "newsletter_sponsor",
						amountCents: amount,
						refId: orderId,
						description: "Newsletter sponsorship"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { SponsorPage as component };

//# sourceMappingURL=sponsor-C6_LOnfI.js.map
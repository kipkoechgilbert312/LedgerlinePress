import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { o as createPromotedPostFn } from "./daily-revenue-function-CcvRK-NA.js";
import { t as Route } from "./promote-oKaD-DjW.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-qKMIjDjq.js";
//#region src/routes/promote.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PromotePage() {
	const { chrome, cfg } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [linkUrl, setLinkUrl] = (0, import_react.useState)("");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	const disabled = cfg && cfg.enabled === false;
	async function submit(e) {
		e.preventDefault();
		if (!user) {
			setMsg("Sign in first.");
			return;
		}
		try {
			const res = await createPromotedPostFn({ data: {
				title,
				body,
				imageUrl,
				linkUrl
			} });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setMsg("Complete payment to go live for 24 hours.");
		} catch (err) {
			setMsg(err?.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-claret",
					children: "LedgerlinePress"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-serif text-3xl",
					children: "Promotions Desk"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mute",
					children: ["Creator and business promotions — boost a post on home and feed for 24 hours.", cfg ? ` From KSh ${(Number(cfg.price_cents || 0) / 100).toLocaleString()}.` : ""]
				}),
				disabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-amber-800",
					children: "This feature is disabled by LedgerlinePress."
				}) : !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/join",
							className: "underline text-teal-800",
							children: "Sign in"
						}),
						" ",
						"to promote."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-full",
							required: true,
							placeholder: "Headline",
							value: title,
							onChange: (e) => setTitle(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass + " w-full",
							rows: 3,
							placeholder: "Body",
							value: body,
							onChange: (e) => setBody(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-full",
							placeholder: "Image URL",
							value: imageUrl,
							onChange: (e) => setImageUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-full",
							placeholder: "Link URL",
							value: linkUrl,
							onChange: (e) => setLinkUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							children: "Continue to pay"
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
						featureKey: "promoted_post",
						amountCents: amount,
						refId: orderId,
						description: "Promoted post 24h"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { PromotePage as component };

//# sourceMappingURL=promote-VLxc7jOv.js.map
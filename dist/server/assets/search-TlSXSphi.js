import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { g as subscribeSavedSearchFn } from "./phase2-completion-function-CslYTpC0.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./search-BmTJjpth.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-DtvNENCo.js";
//#region src/routes/alerts/search.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SearchAlertsPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [query, setQuery] = (0, import_react.useState)("");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	async function sub(e) {
		e.preventDefault();
		if (!user) {
			setMsg("Sign in");
			return;
		}
		try {
			const res = await subscribeSavedSearchFn({ data: { query } });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setMsg("Pay to activate 7-day search alerts.");
		} catch (err) {
			setMsg(err?.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-md px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl",
					children: "Saved search alerts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Get notified when new content matches your query."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: sub,
					className: "mt-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						required: true,
						placeholder: "e.g. Nakuru tenders",
						value: query,
						onChange: (e) => setQuery(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Subscribe (7 days)"
					})]
				}),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline",
						children: "Sign in"
					})
				}) : null,
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "saved_search_alerts",
						amountCents: amount,
						refId: orderId,
						description: "Search alerts"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { SearchAlertsPage as component };

//# sourceMappingURL=search-TlSXSphi.js.map
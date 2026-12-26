import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { u as purchaseJobseekerBoostFn } from "./daily-revenue-function-CcvRK-NA.js";
import { t as Route } from "./boost-vjcdhT1L.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-qKMIjDjq.js";
//#region src/routes/jobs/boost.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BoostPage() {
	const { chrome, cfg } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	async function buy(days) {
		try {
			const res = await purchaseJobseekerBoostFn({ data: { days } });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setMsg("Pay to activate profile boost.");
		} catch (e) {
			setMsg(e?.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Jobseeker visibility boost"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Rank higher when employers review applicants."
				}),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline text-teal-800",
						children: "Sign in"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex flex-wrap gap-2",
					children: [
						7,
						14,
						30
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: btnClass,
						disabled: cfg?.enabled === false,
						onClick: () => void buy(d),
						children: [d, " days"]
					}, d))
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "jobseeker_boost",
						amountCents: amount,
						refId: orderId,
						description: "Jobseeker boost"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { BoostPage as component };

//# sourceMappingURL=boost-CYDly0iu.js.map
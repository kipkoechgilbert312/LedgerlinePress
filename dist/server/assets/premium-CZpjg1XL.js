import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { h as startPremiumCheckoutFn } from "./phase2-completion-function-Cr4KF9iU.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./premium-BxxGcxxJ.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-BhXduP_q.js";
//#region src/routes/premium.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function formatMoney(cents, currency) {
	return `${currency} ${(cents / 100).toLocaleString(void 0, {
		minimumFractionDigits: 0,
		maximumFractionDigits: 0
	})}`;
}
function PremiumPage() {
	const { chrome, settings } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [selectedPlan, setSelectedPlan] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const plans = [
		{
			id: "day",
			label: "1 day",
			cents: settings.dayCents,
			blurb: "Unlock all premium stories for 24 hours."
		},
		{
			id: "week",
			label: "1 week",
			cents: settings.weekCents,
			blurb: "A full week of ad-light premium reading."
		},
		{
			id: "month",
			label: "1 month",
			cents: settings.monthCents,
			blurb: "Best for regular readers."
		},
		{
			id: "annual",
			label: "1 year",
			cents: settings.annualCents,
			blurb: "Best value — full year access."
		}
	];
	async function buy(planId) {
		if (!user) {
			setMsg("Sign in first to purchase Premium.");
			return;
		}
		if (!settings.enabled) {
			setMsg("Premium is currently disabled by LedgerlinePress.");
			return;
		}
		setBusy(true);
		setMsg("");
		try {
			const res = await startPremiumCheckoutFn({ data: { planId } });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setSelectedPlan(planId);
			setMsg("Complete payment below to activate Premium. Access unlocks automatically after a successful M-Pesa payment.");
		} catch (e) {
			setMsg(e?.message || "Failed to start checkout");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Premium"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Ad-light reading and full access to premium-marked stories. Pay once — access starts immediately after confirmed payment."
				}),
				!settings.enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900",
					children: "Premium subscriptions are temporarily disabled."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 space-y-3",
					children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border p-4 ${selectedPlan === p.id ? "border-teal-600 ring-1 ring-teal-600" : "border-line"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: p.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold tabular-nums",
									children: formatMoney(p.cents, settings.currency)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: p.blurb
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " mt-3 w-full",
								disabled: busy,
								onClick: () => void buy(p.id),
								children: busy && selectedPlan === p.id ? "Starting…" : "Continue"
							})
						]
					}, p.id))
				}),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/join",
							className: "underline text-teal-800",
							children: "Sign in or create an account"
						}),
						" ",
						"to purchase Premium."
					]
				}) : null,
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-teal-900",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "premium",
						amountCents: amount,
						refId: orderId,
						description: `Premium ${selectedPlan || "plan"}`
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-8 space-y-1 text-xs text-mute list-disc pl-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "M-Pesa STK usually unlocks access automatically within seconds." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Other methods (PayPal, bank, etc.) unlock after admin verification." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your membership is tied to this account — sign in on any device to read premium stories." })
					]
				})
			]
		})
	});
}
//#endregion
export { PremiumPage as component };

//# sourceMappingURL=premium-CZpjg1XL.js.map
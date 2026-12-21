import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/routes/market/sell.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function SellIntro() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/market",
				className: "text-sm text-claret",
				children: "← Market"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Sell on Market"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-6 list-decimal space-y-3 pl-5 text-sm leading-relaxed",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Register & verify" }), " — submit ID/business proof from the seller dashboard."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Choose a plan" }), " — weekly, monthly, or pro (M-Pesa or wallet)."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Set payout details" }), " — sales net to your wallet after platform fee."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "List real products" }), " — photos, category, price, location."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Optional deals" }), " — pay for coupon placement; we take a cut on redemptions."] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/market/dashboard",
				className: "mt-8 inline-block rounded-full bg-claret px-5 py-2.5 text-sm font-semibold text-white",
				children: "Open seller dashboard →"
			})
		]
	});
}
//#endregion
export { SellIntro as component };

//# sourceMappingURL=sell-BsK4JUbD.js.map
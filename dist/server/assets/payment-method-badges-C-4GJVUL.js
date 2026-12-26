import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as getFeaturePaymentMethodsFn } from "./revenue-features-function-DksFyNiU.js";
import { t as getPaymentLogosFn } from "./predictions-ops-function-gPGBGfy0.js";
//#region src/lib/news/payment-logos.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var PAYMENT_METHOD_LOGOS = [
	{
		code: "mpesa",
		label: "M-Pesa",
		logo_url: "/payment-logos/mpesa.svg",
		brand_color: "#00A651"
	},
	{
		code: "airtel_money",
		label: "Airtel Money",
		logo_url: "/payment-logos/airtel_money.svg",
		brand_color: "#ED1C24"
	},
	{
		code: "airtel",
		label: "Airtel",
		logo_url: "/payment-logos/airtel.svg",
		brand_color: "#ED1C24"
	},
	{
		code: "mtn_momo",
		label: "MTN MoMo",
		logo_url: "/payment-logos/mtn_momo.svg",
		brand_color: "#FFCC00"
	},
	{
		code: "paypal",
		label: "PayPal",
		logo_url: "/payment-logos/paypal.svg",
		brand_color: "#003087"
	},
	{
		code: "stripe",
		label: "Card (Stripe)",
		logo_url: "/payment-logos/stripe.svg",
		brand_color: "#635BFF"
	},
	{
		code: "paystack",
		label: "Paystack",
		logo_url: "/payment-logos/paystack.svg",
		brand_color: "#00C3F7"
	},
	{
		code: "flutterwave",
		label: "Flutterwave",
		logo_url: "/payment-logos/flutterwave.svg",
		brand_color: "#F5A623"
	},
	{
		code: "bank",
		label: "Bank transfer",
		logo_url: "/payment-logos/bank.svg",
		brand_color: "#1B4F72"
	},
	{
		code: "wise",
		label: "Wise",
		logo_url: "/payment-logos/wise.svg",
		brand_color: "#9FE870"
	},
	{
		code: "usdt",
		label: "USDT",
		logo_url: "/payment-logos/usdt.svg",
		brand_color: "#26A17B"
	},
	{
		code: "crypto",
		label: "Crypto",
		logo_url: "/payment-logos/crypto.svg",
		brand_color: "#F7931A"
	},
	{
		code: "cashia",
		label: "Cashia",
		logo_url: "/payment-logos/cashia.svg",
		brand_color: "#0D9488"
	},
	{
		code: "manual",
		label: "Manual proof",
		logo_url: "/payment-logos/bank.svg",
		brand_color: "#475569"
	}
];
function logoForMethod(code) {
	const key = String(code || "").toLowerCase();
	return PAYMENT_METHOD_LOGOS.find((l) => l.code === key) || {
		code: key || "pay",
		label: key ? key.replace(/_/g, " ") : "Pay",
		logo_url: "",
		brand_color: "#334155"
	};
}
function resolveMethodLogo(method) {
	const base = logoForMethod(method.code || "");
	return {
		code: method.code || base.code,
		label: method.name || base.label,
		logo_url: method.logo_url || base.logo_url,
		brand_color: method.brand_color || base.brand_color
	};
}
//#endregion
//#region src/components/payment-method-badges.tsx
var import_jsx_runtime = require_jsx_runtime();
/** Shows payment method logos (M-Pesa, PayPal, cards, etc.) for a feature or full catalog. */
function PaymentMethodBadges({ logos: logosProp, featureKey, className = "", showAllFallback = true }) {
	const [logos, setLogos] = (0, import_react.useState)(logosProp?.length ? logosProp.map((l) => resolveMethodLogo(l)) : []);
	const [enabled, setEnabled] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (logosProp?.length) {
			setLogos(logosProp.map((l) => resolveMethodLogo(l)));
			return;
		}
		getPaymentLogosFn().then((r) => {
			const raw = r?.logos || [];
			if (raw.length) setLogos(raw.map((l) => resolveMethodLogo(l)));
			else if (showAllFallback) setLogos(PAYMENT_METHOD_LOGOS);
		}).catch(() => {
			if (showAllFallback) setLogos(PAYMENT_METHOD_LOGOS);
		});
	}, [logosProp, showAllFallback]);
	(0, import_react.useEffect)(() => {
		if (!featureKey) return;
		getFeaturePaymentMethodsFn({ data: { featureKey } }).then((r) => setEnabled((r.methods || []).map((m) => m.method_code || m.code))).catch(() => setEnabled(null));
	}, [featureKey]);
	const list = (logos.length ? logos : showAllFallback ? PAYMENT_METHOD_LOGOS : []).filter((l) => !enabled || enabled.includes(l.code));
	if (!list.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-wrap items-center gap-2 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-medium text-mute",
			children: "Pay with"
		}), list.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex h-8 items-center overflow-hidden rounded-md border border-line bg-paper shadow-sm",
			title: l.label,
			children: [l.logo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: l.logo_url,
				alt: l.label,
				className: "h-8 w-auto max-w-[96px] object-contain px-1",
				width: 96,
				height: 32,
				loading: "lazy",
				onError: (e) => {
					const el = e.currentTarget;
					el.style.display = "none";
					const sib = el.nextElementSibling;
					if (sib) sib.style.display = "inline-flex";
				}
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden items-center px-2 text-[11px] font-bold text-white",
				style: {
					display: l.logo_url ? "none" : "inline-flex",
					background: l.brand_color || "#333",
					height: "100%"
				},
				children: l.label
			})]
		}, l.code))]
	});
}
//#endregion
export { PaymentMethodBadges as t };

//# sourceMappingURL=payment-method-badges-C-4GJVUL.js.map
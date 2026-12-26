import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as capturePaypalServiceOrderFn } from "./service-payments-Bvf2K4Ii.js";
import { t as Route } from "./paypal-return-CyTCAFkU.js";
import { n as SiteFrame } from "./site-frame-DTUROOhF.js";
//#region src/routes/services/paypal-return.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PaypalReturnPage() {
	const { chrome } = Route.useLoaderData();
	const { token } = Route.useSearch();
	const [msg, setMsg] = (0, import_react.useState)("Confirming PayPal payment…");
	const [ok, setOk] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!token) {
			setMsg("Missing PayPal token.");
			return;
		}
		(async () => {
			try {
				const res = await capturePaypalServiceOrderFn({ data: { paypalOrderId: token } });
				if (res.status === "COMPLETED") {
					setOk(true);
					setMsg("Payment confirmed. You can return to the CV builder and download your file.");
				} else setMsg(`PayPal status: ${res.status}. If you completed payment, the desk will confirm shortly.`);
			} catch (e) {
				setMsg(e instanceof Error ? e.message : "Could not capture PayPal payment.");
			}
		})();
	}, [token]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg py-12 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: ok ? "Payment successful" : "PayPal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-mute",
					children: msg
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/services/cv-builder",
					className: "mt-8 inline-block font-semibold text-claret",
					children: "Back to CV builder"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/services",
					className: "mt-4 block text-sm text-mute",
					children: "All services"
				})
			]
		})
	});
}
//#endregion
export { PaypalReturnPage as component };

//# sourceMappingURL=paypal-return-C8CJovcO.js.map
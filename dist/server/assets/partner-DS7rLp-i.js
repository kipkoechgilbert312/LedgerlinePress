import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-DDHr-Na6.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/lib/news/partner-direct-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var getPartnerTermsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("621a63f31bef9c4f0f75d5870c8c2be219924523bb496babcc856b51a39b6b82"));
createServerFn({ method: "GET" }).handler(createSsrRpc("ac280d22874ed36d2049a2424ed0dcc2b168258a4669824c2e24ba2208f11526"));
var submitPartnerAgreementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("086dc6551e8d08872afa968edd660d7e2053e28f8ed5ff209179e2d9bf5ef0ff"));
var startPartnerDirectSubFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1cf2adf2e98b2f6f5a4c236ef57236866cad8cbff0a32735f16423d22902e797"));
var savePublicPayDetailsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("991cec44b36dfaea327d382e18568f7b7a162a444b84da96bb2e3d83dd6f91dd"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9d4107c39e26c796eaf6b623df6a0c3ebb7952e950799bb5cb6530bf1a85ee89"));
createServerFn({ method: "GET" }).handler(createSsrRpc("3b1e6beeacc8669104c02eb9629928b2f86e3f7e6fd5da7b42734c7f5fafc5fd"));
createServerFn({ method: "GET" }).handler(createSsrRpc("bc4246df641a5ecc6c7bf4a2d34a81e8779214a5b24a31a54f40291c2ec62331"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2ddb2d4dca5529c524402d7d155ddc919b69c2bdd62f0f4d1da8ea9f6f8bba58"));
//#endregion
//#region src/routes/partner/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var ACTIVITIES = [
	"tips",
	"jobs",
	"courses",
	"classifieds",
	"shop",
	"other"
];
function PartnerPage() {
	const [meta, setMeta] = (0, import_react.useState)(null);
	const [acts, setActs] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [agreementId, setAgreementId] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [till, setTill] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getPartnerTermsFn().then(setMeta);
	}, []);
	function toggle(a) {
		setActs((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl px-4 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "LedgerlinePress partner"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "By default all payments go through LedgerlinePress. Partners who pay the agreed fee and get approval may publish a personal till or phone as a LedgerlinePress partner on selected activities. Buyers still see caution terms."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Partner fee"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					(Number(meta?.partnerFeeCents || 0) / 100).toFixed(0),
					" KES · valid",
					" ",
					meta?.validityDays || 30,
					" days ·",
					" ",
					meta?.requireApproval ? "requires LedgerlinePress approval" : "activates after payment"
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-sm",
						children: "1. Activities you want to run"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: ACTIVITIES.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs flex items-center gap-1 border rounded-full px-3 py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: acts.includes(a),
								onChange: () => toggle(a)
							}), a]
						}, a))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void submitPartnerAgreementFn({ data: {
							activities: acts,
							termsVersion: String(meta?.terms?.version || "1")
						} }).then((r) => {
							setAgreementId(r.agreementId);
							setMsg(r.message);
						}).catch((e) => setMsg(e?.message || "Failed")),
						children: "Submit partner agreement"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "text-xs text-mute",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Partner terms" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "whitespace-pre-wrap mt-1",
							children: meta?.terms?.body_md
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-sm",
					children: "2. Pay partner subscription"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					onClick: () => void startPartnerDirectSubFn({ data: { agreementId } }).then((r) => setMsg(`Order ${r.subscriptionId}: pay ${(r.amountCents / 100).toFixed(0)} KES to LedgerlinePress (${r.featureKey})`)).catch((e) => setMsg(e?.message || "Failed")),
					children: "Start payment"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-sm",
						children: "3. Publish personal till/phone (after approval)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "M-Pesa phone",
						value: phone,
						onChange: (e) => setPhone(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Till number",
						value: till,
						onChange: (e) => setTill(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void savePublicPayDetailsFn({ data: {
							method: till ? "till" : "mpesa_phone",
							phone,
							till
						} }).then((r) => setMsg(r.message)).catch((e) => setMsg(e?.message || "Failed")),
						children: "Publish public pay details"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-sm",
					children: "Buyer caution"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "whitespace-pre-wrap mt-1 text-mute",
					children: meta?.buyerCautionMd
				})]
			})
		]
	}) });
}
//#endregion
export { PartnerPage as component };

//# sourceMappingURL=partner-DS7rLp-i.js.map
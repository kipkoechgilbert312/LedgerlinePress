import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as joinPaidGroupFn, u as setGroupPricingFn } from "./pro-monetization-function-CKcgWNJZ.js";
//#region src/routes/groups/paid.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PaidGroupsHelp() {
	const [groupId, setGroupId] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("500");
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/community",
				className: "text-sm text-claret",
				children: "← Community"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Paid groups / clubs"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Creators set a membership price; the platform takes a percentage of each join payment. Members pay with M-Pesa or wallet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-xl border border-line bg-card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Owner: set group price"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 space-y-2",
					onSubmit: (e) => {
						e.preventDefault();
						setGroupPricingFn({ data: {
							groupId,
							isPaid: true,
							priceCents: Math.round((Number(price) || 0) * 100),
							billingPeriod: "month"
						} }).then(() => setMsg("Group pricing saved.")).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Group ID",
							value: groupId,
							onChange: (e) => setGroupId(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Price per month (KES)",
							value: price,
							onChange: (e) => setPrice(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
							children: "Save pricing"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 rounded-xl border border-line bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Member: join paid group"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "rounded border border-line px-2 py-1",
							value: payMethod,
							onChange: (e) => setPayMethod(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "mpesa",
								children: "M-Pesa"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "wallet",
								children: "Wallet"
							})]
						}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "rounded border border-line px-2 py-1",
							placeholder: "2547…",
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							joinPaidGroupFn({ data: {
								groupId,
								payMethod,
								phone
							} }).then((r) => setMsg(r.message)).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Group ID to join",
							value: groupId,
							onChange: (e) => setGroupId(e.target.value),
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-white",
							children: "Pay & join"
						})]
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-emerald-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: err
			}) : null
		]
	});
}
//#endregion
export { PaidGroupsHelp as component };

//# sourceMappingURL=paid-CEU7Xg4z.js.map
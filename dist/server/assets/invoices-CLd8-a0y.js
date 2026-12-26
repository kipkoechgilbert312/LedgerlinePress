import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as listInvoicePlansFn, c as myInvoicesFn, d as subscribeInvoicePlanFn, n as createFreelancerInvoiceFn } from "./pro-monetization-function-DUjZq08T.js";
//#region src/routes/invoices/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(c) {
	return `${(c / 100).toLocaleString()} KES`;
}
function InvoicesPage() {
	const [plans, setPlans] = (0, import_react.useState)([]);
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [subUntil, setSubUntil] = (0, import_react.useState)("");
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [clientName, setClientName] = (0, import_react.useState)("");
	const [desc, setDesc] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)("");
	async function refresh() {
		try {
			const [p, mine] = await Promise.all([listInvoicePlansFn(), myInvoicesFn()]);
			setPlans(p.plans || []);
			setInvoices(mine.invoices || []);
			setSubUntil(mine.subscriptionUntil || "");
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Sign in required");
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	const active = subUntil && new Date(subUntil) > /* @__PURE__ */ new Date();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-semibold",
				children: "Freelancer invoices"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Create professional invoices for clients. Subscription required. Pay by M-Pesa or wallet."
			}),
			active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm",
				children: ["Plan active until ", String(subUntil).slice(0, 10)]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "rounded border border-line px-2 py-1.5",
					value: payMethod,
					onChange: (e) => setPayMethod(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "mpesa",
							children: "M-Pesa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "wallet",
							children: "Wallet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "pending",
							children: "Other"
						})
					]
				}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "rounded border border-line px-2 py-1.5",
					placeholder: "2547…",
					value: phone,
					onChange: (e) => setPhone(e.target.value)
				}) : null]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3",
				children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between rounded-xl border border-line p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: p.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: p.description
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: money(p.priceCents)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-1 rounded bg-claret px-3 py-1 text-sm text-white",
							onClick: () => void subscribeInvoicePlanFn({ data: {
								planId: p.id,
								payMethod,
								phone
							} }).then((r) => {
								setMsg(r.message);
								refresh();
							}).catch((e) => setErr(e instanceof Error ? e.message : "Failed")),
							children: "Subscribe"
						})]
					})]
				}, p.id))
			})] }),
			active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "New invoice"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							createFreelancerInvoiceFn({ data: {
								clientName,
								items: [{
									description: desc || "Services",
									qty: 1,
									unitCents: Math.round((Number(amount) || 0) * 100)
								}]
							} }).then((r) => {
								setMsg(`Created ${r.number}`);
								setClientName("");
								setDesc("");
								setAmount("");
								refresh();
							}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Client name",
								value: clientName,
								onChange: (e) => setClientName(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Description",
								value: desc,
								onChange: (e) => setDesc(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Amount (KES)",
								value: amount,
								onChange: (e) => setAmount(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
								children: "Create invoice"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-6 space-y-2 text-sm",
						children: invoices.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between border-b border-line py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								inv.number,
								" · ",
								inv.clientName
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								money(inv.totalCents),
								" · ",
								inv.status
							] })]
						}, inv.id))
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-8 text-xs text-mute",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/jobs",
						className: "text-claret",
						children: "Jobs"
					}),
					" ",
					"·",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/classifieds",
						className: "text-claret",
						children: "Classifieds"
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
export { InvoicesPage as component };

//# sourceMappingURL=invoices-CLd8-a0y.js.map
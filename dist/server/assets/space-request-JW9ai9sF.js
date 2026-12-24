import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { f as submitSpaceRequestPaidFn } from "./spaces-function-DeLdxSjR.js";
import { t as Route } from "./space-request-3LcbYyLf.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
//#region src/routes/space-request.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, c = "KES") {
	return `${c} ${(cents / 100).toLocaleString()}`;
}
function Page() {
	const { chrome, terms, categories: rawCategories, plans: rawPlans } = Route.useLoaderData();
	const categories = Array.isArray(rawCategories) ? rawCategories : [];
	const plans = Array.isArray(rawPlans) ? rawPlans : [];
	const search = Route.useSearch();
	const [form, setForm] = (0, import_react.useState)({
		contactName: "",
		contactEmail: "",
		contactPhone: "",
		businessName: "",
		serviceDescription: "",
		desiredFeatures: "",
		categoryId: "",
		planKey: search.plan || plans[0]?.key || "basic",
		paymentMethod: "mpesa",
		mpesaPhone: ""
	});
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const set = (k, v) => setForm((f) => ({
		...f,
		[k]: v
	}));
	const plan = plans.find((p) => p.key === form.planKey);
	const topCats = categories.filter((c) => !c.parentId);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setNote("");
		try {
			const r = await submitSpaceRequestPaidFn({ data: {
				...form,
				budgetNote: ""
			} });
			setNote(r.message + (r.status === "awaiting_payment" ? " After payment, use password reset on login, then open Space dashboard." : ""));
		} catch (err) {
			setNote(String(err?.message || err));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: "Request a service space"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Dashboard to publish services after payment (M-Pesa or LedgerlinePress confirmation)."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/spaces",
							className: "text-claret underline",
							children: "Browse services"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/how-it-works/$key",
							params: { key: "spaces" },
							className: "text-claret underline",
							children: "How it works"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/earn",
							className: "text-claret underline",
							children: "Earn by reading"
						})
					]
				}),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute",
					children: String(terms.summary)
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-3",
					children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => set("planKey", p.key),
						className: "rounded-xl border p-3 text-left " + (form.planKey === p.key ? "border-claret bg-claret/5" : "border-line bg-card"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold",
							children: p.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: money(p.priceCents, p.currency)
						})]
					}, p.key))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-3 rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							required: true,
							placeholder: "Your name",
							value: form.contactName,
							onChange: (e) => set("contactName", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "email",
							required: true,
							placeholder: "Email (login)",
							value: form.contactEmail,
							onChange: (e) => set("contactEmail", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Phone",
							value: form.contactPhone,
							onChange: (e) => set("contactPhone", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Business name",
							value: form.businessName,
							onChange: (e) => set("businessName", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: form.categoryId,
							onChange: (e) => set("categoryId", e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Category"
							}), topCats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.id,
								children: c.name
							}, c.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 4,
							required: true,
							placeholder: "Services you offer",
							value: form.serviceDescription,
							onChange: (e) => set("serviceDescription", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
							className: "space-y-2 rounded-lg border border-line p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
									className: "px-1 text-sm font-medium",
									children: ["Payment ", plan ? `— ${money(plan.priceCents, plan.currency)}` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "radio",
										checked: form.paymentMethod === "mpesa",
										onChange: () => set("paymentMethod", "mpesa")
									}), " M-Pesa STK"]
								}),
								form.paymentMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "M-Pesa phone",
									value: form.mpesaPhone,
									onChange: (e) => set("mpesaPhone", e.target.value)
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "radio",
										checked: form.paymentMethod === "bank",
										onChange: () => set("paymentMethod", "bank")
									}), " Bank / other (LedgerlinePress confirmations)"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							disabled: busy,
							children: busy ? "…" : form.paymentMethod === "mpesa" ? "Pay with M-Pesa" : "Submit"
						})
					]
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800 whitespace-pre-wrap",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-xs text-mute",
					children: [
						"After payment: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reset-password",
							search: {},
							className: "underline",
							children: "reset password"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/space-dashboard",
							className: "underline",
							children: "dashboard"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Page as component };

//# sourceMappingURL=space-request-JW9ai9sF.js.map
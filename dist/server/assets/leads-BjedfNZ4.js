import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./leads-CEKfPhi7.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { a as purchaseLeadFn, i as listOpenLeadsFn, n as createLeadOfferFn } from "./growth-revenue-seo-function-DIZAVQtt.js";
//#region src/routes/leads.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LeadsPage() {
	const { chrome } = Route.useLoaderData();
	const user = useCurrentUserState();
	const [tab, setTab] = (0, import_react.useState)("buy");
	const [leads, setLeads] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		phone: "",
		email: "",
		category: "",
		city: "",
		message: "",
		consent: false,
		priceCents: "0"
	});
	const [msg, setMsg] = (0, import_react.useState)("");
	async function refresh() {
		if (!user.user) return;
		try {
			const rows = await listOpenLeadsFn({ data: {} });
			setLeads(rows);
		} catch {
			setLeads([]);
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, [user.user]);
	async function submitLead(e) {
		e.preventDefault();
		setMsg("");
		try {
			const res = await createLeadOfferFn({ data: {
				name: form.name,
				phone: form.phone,
				email: form.email,
				category: form.category,
				city: form.city,
				message: form.message,
				consent: form.consent,
				priceCents: Math.round(Number(form.priceCents) || 0)
			} });
			setMsg(`Lead submitted (${res.id}). Providers can purchase it when priced.`);
			setForm({
				...form,
				message: ""
			});
		} catch (err) {
			setMsg(err.message || "Failed");
		}
	}
	async function buy(id) {
		setMsg("");
		try {
			const res = await purchaseLeadFn({ data: { leadId: id } });
			setMsg(`Lead unlocked: ${res.lead.name} · ${res.lead.phone || res.lead.email}`);
			await refresh();
		} catch (err) {
			setMsg(err.message || "Purchase failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold",
					children: "Qualified lead marketplace"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-slate-600",
					children: "Customers share enquiries with consent. Providers purchase leads — contact details are revealed only after payment. Invalid or fraudulent leads can be disputed with the desk."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => setTab("buy"),
						children: "Browse leads"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => setTab("submit"),
						children: "Submit an enquiry"
					})]
				}),
				msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-teal-900",
					children: msg
				}),
				tab === "buy" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-3",
					children: [
						!user.user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/join",
									className: "underline",
									children: "Sign in"
								}),
								" ",
								"as a provider to purchase leads."
							]
						}),
						leads.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm text-slate-500",
									children: [
										String(l.category || "General"),
										l.city ? ` · ${String(l.city)}` : "",
										" · quality ",
										String(l.quality_score)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm",
									children: String(l.preview)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-medium",
										children: [
											Number(l.price_cents || 0) / 100,
											" ",
											String(l.currency || "KES")
										]
									}), user.user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
										onClick: () => void buy(String(l.id)),
										children: "Unlock lead"
									})]
								})
							]
						}, String(l.id))),
						!leads.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-500",
							children: "No open leads right now."
						})
					]
				}),
				tab === "submit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submitLead,
					className: "mt-6 space-y-3 rounded-xl border border-slate-200 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none w-full",
							placeholder: "Your name",
							value: form.name,
							onChange: (e) => setForm({
								...form,
								name: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none w-full",
							placeholder: "Phone",
							value: form.phone,
							onChange: (e) => setForm({
								...form,
								phone: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none w-full",
							placeholder: "Email",
							value: form.email,
							onChange: (e) => setForm({
								...form,
								email: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none w-full",
							placeholder: "Category (e.g. plumbing)",
							value: form.category,
							onChange: (e) => setForm({
								...form,
								category: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none w-full",
							placeholder: "City",
							value: form.city,
							onChange: (e) => setForm({
								...form,
								city: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none w-full",
							rows: 4,
							placeholder: "What do you need?",
							value: form.message,
							onChange: (e) => setForm({
								...form,
								message: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: form.consent,
								onChange: (e) => setForm({
									...form,
									consent: e.target.checked
								})
							}), "I consent to share my contact details with a matched provider on Ledgerline."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: !form.consent,
							type: "submit",
							className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
							children: "Submit enquiry"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { LeadsPage as component };

//# sourceMappingURL=leads-BjedfNZ4.js.map
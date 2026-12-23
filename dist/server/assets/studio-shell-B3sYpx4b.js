import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { M as paymentFn } from "./api-functions-C3AETgS6.js";
import { a as setMyCountryFn, t as myPaymentMethodsFn } from "./payment-gateways-DVLhUnT8.js";
import { t as DashboardSignOutButton } from "./gates-C4f8XkqO.js";
import { t as DashCard } from "./dashboard-shell-C6Dw9ppi.js";
//#region src/lib/news/payout-details-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** The signed-in user's own saved payout details, for pre-filling the form. */
var myPayoutDetailsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f7d20db51fdbd01dbf3bc5e38c9550e328ddcfa48225b3dea9af6fecaf5c4f71"));
//#endregion
//#region src/components/payout-method-card.tsx
/**
* Payout method form shared by every role dashboard (same fields as the reporter dashboard).
*/
var import_jsx_runtime = require_jsx_runtime();
var EMPTY = {
	method: "mpesa",
	accountName: "",
	bankName: "",
	accountNumber: "",
	branch: "",
	phone: "",
	paypalEmail: ""
};
var BASE_METHODS = [
	{
		code: "mpesa",
		name: "M-Pesa"
	},
	{
		code: "bank",
		name: "Bank transfer"
	},
	{
		code: "paypal",
		name: "PayPal"
	}
];
var COUNTRIES = [
	["KE", "Kenya"],
	["UG", "Uganda"],
	["TZ", "Tanzania"],
	["NG", "Nigeria"],
	["GH", "Ghana"],
	["US", "United States"],
	["GB", "United Kingdom"],
	["OTHER", "Other"]
];
/** Call once at the top of a dashboard so details are ready before the payout tab opens. */
function usePayout() {
	const [form, setForm] = (0, import_react.useState)(EMPTY);
	const [country, setCountry] = (0, import_react.useState)("KE");
	const [methods, setMethods] = (0, import_react.useState)([]);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		myPayoutDetailsFn().then((d) => {
			if (!d.method) return;
			setSaved(true);
			setForm({ ...d });
		}).catch(() => null);
		myPaymentMethodsFn().then((r) => {
			setCountry(r.country || "KE");
			setMethods(r.methods || []);
		}).catch(() => null);
	}, []);
	const set = (key, value) => setForm((f) => ({
		...f,
		[key]: value
	}));
	function changeCountry(code) {
		setCountry(code);
		if (code.length !== 2) return;
		setMyCountryFn({ data: { country: code } }).then((r) => setMethods(r.methods || [])).catch((e) => setMsg(e instanceof Error ? e.message : "Could not update country"));
	}
	async function save(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			await paymentFn({ data: form }).then((r) => {
				if (r?.ok === false) throw new Error(r.error || "Could not save payment method");
			});
			setSaved(true);
			setMsg("Payment method saved.");
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Could not save payment method");
		} finally {
			setBusy(false);
		}
	}
	return {
		form,
		set,
		country,
		changeCountry,
		methods,
		saved,
		busy,
		msg,
		save
	};
}
function PayoutMethodCard({ payout }) {
	const { form, set, country, changeCountry, methods, busy, msg, save } = payout;
	const options = [...BASE_METHODS];
	for (const m of methods) if (!options.some((o) => o.code === m.code)) options.push(m);
	if (form.method && !options.some((o) => o.code === form.method)) options.push({
		code: form.method,
		name: form.method
	});
	const text = (label, key, type = "text") => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: inputClass,
			type,
			value: form[key],
			onChange: (e) => set(key, e.target.value)
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title: "Payout method",
		description: "Choose how LedgerlinePress should pay you when earnings are approved.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "space-y-3",
			onSubmit: save,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Country",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass,
						value: country,
						onChange: (e) => changeCountry(e.target.value),
						children: [COUNTRIES.map(([code, name]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: code,
							children: name
						}, code)), COUNTRIES.some(([code]) => code === country) ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: country,
							children: country
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Method",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: inputClass,
						value: form.method,
						onChange: (e) => set("method", e.target.value),
						children: options.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: m.code,
							children: m.name
						}, m.code))
					})
				}),
				text("Account name", "accountName"),
				text("Phone (M-Pesa / mobile money)", "phone", "tel"),
				text("Bank name", "bankName"),
				text("Account number / wallet ID", "accountNumber"),
				text("Bank branch", "branch"),
				text("PayPal email", "paypalEmail", "email"),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
					children: msg
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: btnClass + " bg-claret text-white",
					disabled: busy,
					children: busy ? "Saving…" : "Save payment method"
				})
			]
		})
	});
}
//#endregion
//#region src/components/studio-shell.tsx
/**
* Shared dashboard shell — the Community Reporter Studio layout, used by every role dashboard.
*/
function StudioShell({ nav, brand = "LedgerlinePress", subtitle, shortName, fallbackName, verifiedLabel, actionLabel, onAction, active, onTab, children, welcomeName, verified, statusLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const btn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-amber-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#f4f6f9]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#14110f] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-white/10 px-3 py-4",
					children: !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-lg font-semibold text-white",
						children: brand
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-400",
						children: subtitle
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm font-bold text-amber-400",
						children: shortName
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 space-y-0.5 overflow-y-auto px-2 py-3",
					children: nav.map(btn)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-white/10 p-3",
					children: [
						!collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-semibold text-white",
								children: welcomeName || fallbackName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: verified ? verifiedLabel : statusLabel || "Pending verification"
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCollapsed((c) => !c),
							className: "mt-2 w-full rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white",
							children: collapsed ? "»" : "« Collapse"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm md:hidden",
							onClick: () => setMobileOpen((o) => !o),
							children: "☰"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Welcome,"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-lg font-bold text-slate-900 sm:text-xl",
							children: [welcomeName || fallbackName, verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-100",
								children: "✓ Verified"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-100",
								children: statusLabel || "Pending"
							})]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onAction,
							className: "rounded-full bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white",
							children: actionLabel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: nav.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-amber-800 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-slate-200 bg-[#14110f] px-2 py-2 md:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white" })
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "min-h-0 flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-5xl px-4 py-5 sm:px-6",
						children
					})
				})
			]
		})]
	});
}
//#endregion
export { PayoutMethodCard as n, usePayout as r, StudioShell as t };

//# sourceMappingURL=studio-shell-B3sYpx4b.js.map
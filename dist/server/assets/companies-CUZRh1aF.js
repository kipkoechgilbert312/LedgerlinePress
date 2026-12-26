import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as listVerifiedCompaniesFn } from "./companies-public-function-DiLv7tjd.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/routes/companies/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CompaniesPage() {
	const [q, setQ] = (0, import_react.useState)("");
	const [industry, setIndustry] = (0, import_react.useState)("");
	const [companies, setCompanies] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	async function load() {
		setLoading(true);
		try {
			const r = await listVerifiedCompaniesFn({ data: {
				q,
				industry,
				limit: 60
			} });
			setCompanies(r.companies || []);
		} catch {
			setCompanies([]);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "border-b border-slate-200 bg-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-5xl flex-wrap gap-1 px-4 py-2 text-sm font-semibold",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/jobs",
					className: "rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100",
					children: "Jobs"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/careers",
					className: "rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100",
					children: "Career Advice"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/career-resources",
					className: "rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100",
					children: "Career Resources"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/register/employer",
					className: "rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100",
					children: "Employers"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/companies",
					className: "rounded-full bg-slate-900 px-3 py-1.5 text-white no-underline",
					children: "Companies"
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-widest text-teal-700",
				children: "CareerBridge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-serif text-3xl text-slate-900 sm:text-4xl",
				children: "Verified companies"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-2xl text-sm text-slate-600",
				children: "Only organizations verified by LedgerlinePress appear here. Verification is set by administrators — it is never granted automatically by registration alone."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " max-w-xs",
						placeholder: "Search name, industry, city",
						value: q,
						onChange: (e) => setQ(e.target.value),
						onKeyDown: (e) => e.key === "Enter" && void load()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " max-w-xs",
						placeholder: "Industry filter",
						value: industry,
						onChange: (e) => setIndustry(e.target.value),
						onKeyDown: (e) => e.key === "Enter" && void load()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " bg-slate-900 text-white",
						onClick: () => void load(),
						children: "Search"
					})
				]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-slate-500",
				children: "Loading…"
			}) : companies.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-slate-500",
				children: "No verified companies match your search yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: companies.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/companies/$id",
					params: { id: c.id },
					className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm no-underline transition hover:border-teal-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [c.logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: c.logoUrl,
							alt: "",
							className: "h-12 w-12 rounded-lg object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-500",
							children: (c.name || "?").slice(0, 1)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-slate-900",
									children: c.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-teal-700",
									children: "Verified employer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-slate-500",
									children: [[c.industry, c.city].filter(Boolean).join(" · "), c.openJobs ? ` · ${c.openJobs} open role${c.openJobs === 1 ? "" : "s"}` : ""]
								})
							]
						})]
					}), c.about ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 line-clamp-3 text-sm text-slate-600",
						children: c.about
					}) : null]
				}, c.id))
			})
		]
	})] });
}
//#endregion
export { CompaniesPage as component };

//# sourceMappingURL=companies-CUZRh1aF.js.map
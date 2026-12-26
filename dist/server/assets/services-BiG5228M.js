import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { r as money } from "./format-D6xgF70k.js";
import { t as Route } from "./services-Dtp4v-O6.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
import { o as useCopy } from "./site-copy-5g5Dh7MV.js";
//#region src/routes/services/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function ServicesPage() {
	const { services, chrome } = Route.useLoaderData();
	const copy = useCopy();
	const perks = String(copy.services_perks || "").split("\n").map((line) => line.split("|").map((x) => x.trim())).filter((p) => p[0]).map(([title, body]) => ({
		title,
		body: body || ""
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "services",
				className: "mx-auto max-w-6xl px-3 pt-3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-rose-900 text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-6xl px-5 py-14 sm:py-20",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-extrabold uppercase tracking-[0.25em] text-amber-300",
							children: copy.services_eyebrow
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl",
							children: copy.services_title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg",
							children: copy.services_intro
						}),
						perks.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-8 grid gap-3 sm:grid-cols-3",
							children: perks.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-white",
									children: p.title
								}), p.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs leading-relaxed text-white/70",
									children: p.body
								}) : null]
							}, p.title))
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mx-auto max-w-6xl px-5 py-14",
				children: services.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-6 md:grid-cols-2",
					children: services.map((s) => {
						const onSale = s.effectivePriceCents < s.priceCents;
						const href = s.serviceType === "cv_builder" ? "/services/cv-builder" : `/services/${s.slug}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-slate-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-700",
											children: s.category
										}),
										s.featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-amber-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900",
											children: "Most chosen"
										}) : null,
										onSale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-rose-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white",
											children: s.discountLabel || `Save ${s.discountPercent}%`
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-4 font-serif text-2xl font-bold leading-snug text-slate-950 group-hover:text-rose-700",
									children: s.salesHeadline || s.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-slate-600",
									children: s.summary
								}),
								s.salesPoints?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-5 space-y-2",
									children: s.salesPoints.slice(0, 3).map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-2 text-sm text-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white",
											children: "✓"
										}), h]
									}, h))
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										onSale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-slate-400 line-through tabular-nums",
											children: money(s.priceCents, s.currency)
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-serif text-3xl font-bold tabular-nums text-slate-950",
											children: money(s.effectivePriceCents, s.currency)
										}),
										s.turnaroundText ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-xs text-slate-500",
											children: s.turnaroundText
										}) : null
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: href,
										className: "inline-flex h-12 items-center justify-center rounded-full bg-slate-950 px-6 text-sm font-bold text-white no-underline shadow-lg transition group-hover:bg-rose-700",
										children: [s.ctaLabel || (s.serviceType === "cv_builder" ? "Build my CV" : "Order now"), " →"]
									})]
								})
							]
						}, s.id);
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-dashed border-slate-300 p-12 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-2xl text-slate-900",
						children: "Our services are being refreshed"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-slate-500",
						children: "New career services appear here. Please check back shortly."
					})]
				})
			})
		]
	});
}
//#endregion
export { ServicesPage as component };

//# sourceMappingURL=services-BiG5228M.js.map
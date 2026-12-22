import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./compare-BIo9qWWJ.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
//#region src/routes/compare.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, c = "KES") {
	return cents ? `${c} ${(cents / 100).toLocaleString()}` : "—";
}
function ComparePage() {
	const { chrome, services } = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = useNavigate();
	const [raw, setRaw] = (0, import_react.useState)(search.ids || "");
	const rows = (0, import_react.useMemo)(() => {
		if (!services.length) return [];
		return [
			{
				label: "Provider",
				values: services.map((s) => s.spaceName)
			},
			{
				label: "Price",
				values: services.map((s) => money(s.priceCents, s.currency))
			},
			{
				label: "Availability",
				values: services.map((s) => s.availability || "—")
			},
			{
				label: "Location",
				values: services.map((s) => s.location || "—")
			},
			{
				label: "Category",
				values: services.map((s) => s.categoryName || "—")
			},
			{
				label: "Quality score",
				values: services.map((s) => String(s.qualityScore ?? "—"))
			},
			{
				label: "Views",
				values: services.map((s) => String(s.views))
			},
			{
				label: "Enquiries",
				values: services.map((s) => String(s.enquiries))
			},
			{
				label: "Featured",
				values: services.map((s) => s.featured ? "Yes" : "No")
			}
		];
	}, [services]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold tracking-tight",
					children: "Compare services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-slate-600",
					children: [
						"Paste 2–6 service IDs (comma-separated) from listing pages, or open this page with",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "rounded bg-slate-100 px-1",
							children: "?ids=id1,id2"
						}),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-wrap gap-2",
					onSubmit: (e) => {
						e.preventDefault();
						navigate({
							to: "/compare",
							search: { ids: raw.trim() }
						});
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " min-w-[16rem] flex-1",
						value: raw,
						onChange: (e) => setRaw(e.target.value),
						placeholder: "service-id-1,service-id-2,…"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Compare"
					})]
				}),
				services.length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 overflow-x-auto rounded-xl border border-slate-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "min-w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-slate-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-left font-medium text-slate-500",
								children: "Attribute"
							}), services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-left",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/spaces/$spaceSlug/$serviceSlug",
									params: {
										spaceSlug: s.spaceSlug,
										serviceSlug: s.slug
									},
									className: "font-semibold text-teal-800 hover:underline",
									children: s.title
								})
							}, s.id))] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 font-medium text-slate-600",
								children: row.label
							}), row.values.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: v
							}, i))]
						}, row.label)) })]
					})
				}),
				search.ids && services.length < 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-sm text-amber-700",
					children: "Could not load enough live services for those IDs."
				})
			]
		})
	});
}
//#endregion
export { ComparePage as component };

//# sourceMappingURL=compare-VFErmVoA.js.map
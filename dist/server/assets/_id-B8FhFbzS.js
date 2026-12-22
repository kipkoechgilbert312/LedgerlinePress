import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_id-54cy7H9K.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
//#region src/routes/companies/$id.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function CompanyDetailPage() {
	const { company, jobs } = Route.useLoaderData();
	if (!company) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-slate-600",
			children: "This company is not available or is not verified."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/companies",
			className: "mt-4 inline-block text-sm font-semibold text-teal-700 underline",
			children: "Back to companies"
		})]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/companies",
				className: "text-sm text-teal-700 underline",
				children: "← Companies"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-start gap-4",
				children: [company.logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: company.logoUrl,
					alt: "",
					className: "h-16 w-16 rounded-xl object-cover"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-3xl text-slate-900",
						children: company.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm font-semibold text-teal-700",
						children: "Verified employer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-500",
						children: [
							company.industry,
							company.city,
							company.country
						].filter(Boolean).join(" · ")
					}),
					company.website ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: company.website,
						className: "text-sm text-claret underline",
						target: "_blank",
						rel: "noreferrer",
						children: "Website"
					}) : null
				] })]
			}),
			company.about ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-700",
				children: company.about
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-10 font-serif text-xl text-slate-900",
				children: "Open roles"
			}),
			jobs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-500",
				children: "No open vacancies right now."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 divide-y divide-slate-100",
				children: jobs.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/jobs/$slug",
						params: { slug: j.slug },
						className: "font-semibold text-slate-900 underline-offset-2 hover:underline",
						children: j.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-500",
						children: [j.employmentType, j.deadline ? ` · Apply by ${String(j.deadline).slice(0, 10)}` : ""]
					})] }), j.isUrgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900",
						children: "Urgent"
					}) : null]
				}, j.id))
			})
		]
	}) });
}
//#endregion
export { CompanyDetailPage as component };

//# sourceMappingURL=_id-B8FhFbzS.js.map
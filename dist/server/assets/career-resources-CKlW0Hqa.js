import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { on as listCareerResourcesFn } from "./api-functions-B-o5bB8W.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/routes/career-resources/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CareerResourcesPage() {
	const [resources, setResources] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		listCareerResourcesFn({ data: {} }).then((r) => setResources(r.resources || [])).catch(() => setResources([])).finally(() => setLoading(false));
	}, []);
	const byCat = resources.reduce((acc, r) => {
		const k = r.category || "general";
		(acc[k] ||= []).push(r);
		return acc;
	}, {});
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
					className: "rounded-full bg-slate-900 px-3 py-1.5 text-white no-underline",
					children: "Career Resources"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/register/employer",
					className: "rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100",
					children: "Employers"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/companies",
					className: "rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100",
					children: "Companies"
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-widest text-teal-700",
				children: "CareerBridge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-serif text-3xl text-slate-900",
				children: "Career resources"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-600",
				children: "Tools and guides published by the desk. Content is managed in the administrator dashboard."
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-slate-500",
				children: "Loading…"
			}) : resources.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-slate-500",
				children: "No resources published yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 space-y-8",
				children: Object.entries(byCat).map(([cat, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold uppercase tracking-wide text-slate-500",
					children: cat
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-3",
					children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: r.href || "#",
							className: "font-semibold text-slate-900 hover:underline",
							children: r.title
						}), r.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-slate-600",
							children: r.summary
						}) : null]
					}, r.id))
				})] }, cat))
			})
		]
	})] });
}
//#endregion
export { CareerResourcesPage as component };

//# sourceMappingURL=career-resources-CKlW0Hqa.js.map
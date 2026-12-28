import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./franchises.index-BvasvkXB.js";
import { n as SiteFrame } from "./site-frame-DPtXoin9.js";
//#region src/routes/franchises.index.tsx?tsr-split=component
/**
* All active franchises (strategy section 5.2: "View all franchises").
* Public and shared; it is not personalised.
*/
var import_jsx_runtime = require_jsx_runtime();
function AllFranchises() {
	const { franchises } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-[1100px] px-3 py-6 sm:px-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl font-bold",
				children: "All franchises"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-neutral-700",
				children: "Original stories, different perspectives."
			}),
			!franchises.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-neutral-600",
				children: "Franchises are unavailable right now."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: franchises.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/franchises/$slug",
					params: { slug: f.slug },
					className: "flex h-full items-start gap-3 rounded-2xl border border-neutral-200 p-4 no-underline",
					style: { background: `${f.accent}14` },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-2xl",
						"aria-hidden": true,
						children: f.icon
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-serif text-base font-bold text-neutral-900",
							children: f.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-xs",
							style: { color: f.accent },
							children: f.description
						})]
					})]
				}) }, f.slug))
			})
		]
	}) });
}
//#endregion
export { AllFranchises as component };

//# sourceMappingURL=franchises.index-CqO7QoOI.js.map
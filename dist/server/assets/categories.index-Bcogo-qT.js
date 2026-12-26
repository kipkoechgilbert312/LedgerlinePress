import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./categories.index-CrajaGZ6.js";
import { n as SiteFrame } from "./site-frame-kg0iOQk3.js";
import { n as T } from "./site-copy-CNeCvAUV.js";
//#region src/routes/categories.index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function CategoriesIndex() {
	const data = Route.useLoaderData();
	const cats = Array.isArray(data?.cats) ? data.cats : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold text-ink",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "categoriesindex_categories" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "categoriesindex_editorial_sections_across_the_platform" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-4 sm:grid-cols-2",
					children: [cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/category/$slug",
						params: { slug: String(c.slug) },
						className: "rounded-xl border border-line bg-card p-4 transition hover:border-claret",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-ink",
							children: String(c.name || c.label)
						}), c.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute line-clamp-2",
							children: String(c.description)
						}) : null]
					}, String(c.slug))), !cats.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "col-span-full text-sm text-mute",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "categoriesindex_no_categories_configured_yet" })
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { CategoriesIndex as component };

//# sourceMappingURL=categories.index-Bcogo-qT.js.map
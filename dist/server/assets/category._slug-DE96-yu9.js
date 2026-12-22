import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./category._slug-CNIKPM7d.js";
import { n as SiteFrame } from "./site-frame-0HiG-PEz.js";
//#region src/routes/category.$slug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function CategoryPage() {
	const data = Route.useLoaderData();
	const cat = data?.cat || {};
	const stories = Array.isArray(data?.stories) ? data.stories : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/categories",
					className: "text-sm text-claret",
					children: "← Categories"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-serif text-3xl text-ink",
					children: cat.name || cat.slug
				}),
				cat.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: cat.description
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-8 space-y-4",
					children: [stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/story/$slug",
								params: { slug: s.slug },
								className: "font-semibold text-ink hover:text-claret",
								children: s.title
							}),
							s.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-mute line-clamp-2",
								children: s.dek
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-mute",
								children: [
									s.author_name || s.authorName || "",
									" · ",
									s.published_on || s.publishedOn || ""
								]
							})
						]
					}, s.id)), !stories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No stories in this section yet."
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { CategoryPage as component };

//# sourceMappingURL=category._slug-DE96-yu9.js.map
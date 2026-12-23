import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as DEFAULT_CATEGORIES } from "./categories-D3zP3DS0.js";
import { t as Route } from "./sitemap-wPdxss0B.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
//#region src/routes/sitemap.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function SitemapPage() {
	const data = Route.useLoaderData();
	const sections = data.chrome.categories?.length ? data.chrome.categories : DEFAULT_CATEGORIES;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome: data.chrome,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-5xl",
			children: "Sitemap"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-8 grid gap-8 md:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Pages"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2 text-sm",
					children: [
						["/", "Front page"],
						["/about", "About"],
						["/guide", "Write for us"],
						["/corrections", "Corrections"],
						["/terms", "Terms"],
						["/privacy", "Privacy"],
						["/contact", "Contact"]
					].map(([to, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to,
						children: label
					}) }, to))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Sections"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2 text-sm",
					children: sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/section/$category",
						params: { category: section.slug },
						children: section.label
					}) }, section.slug))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Stories"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2 text-sm",
					children: data.stories.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/story/$slug",
						params: { slug: story.slug },
						children: story.title
					}) }, story.slug))
				})] })
			]
		})]
	});
}
//#endregion
export { SitemapPage as component };

//# sourceMappingURL=sitemap-D7Z_vE0o.js.map
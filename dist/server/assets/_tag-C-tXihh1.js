import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as categoryLabel } from "./format-BqdCuuMu.js";
import { t as Route } from "./_tag-C6-H5f9L.js";
import { n as SiteFrame } from "./site-frame-DTUROOhF.js";
//#region src/routes/tag/$tag.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function TagPage() {
	const data = Route.useLoaderData();
	const stories = Array.isArray(data?.stories) ? data.stories : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-4 py-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "font-serif text-3xl text-ink",
				children: ["#", data?.tag]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-8 space-y-4",
				children: [stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/story/$slug",
						params: { slug: s.slug },
						className: "font-semibold hover:text-claret",
						children: s.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-mute",
						children: [
							categoryLabel(s.category),
							" · ",
							s.publishedOn,
							" · ",
							s.authorName
						]
					})]
				}, s.id)), !stories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "No stories for this tag."
				}) : null]
			})]
		})
	});
}
//#endregion
export { TagPage as component };

//# sourceMappingURL=_tag-C-tXihh1.js.map
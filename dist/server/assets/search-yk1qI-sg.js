import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { i as relativeTime, t as categoryLabel } from "./format-D6xgF70k.js";
import { t as Route } from "./search-BDdwIjFm.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/routes/search.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function SearchPage() {
	const data = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-3 py-4 sm:px-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl sm:text-4xl",
					children: "Search"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Find articles and stories across the newsroom."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					action: "/search",
					method: "get",
					className: "mt-4 flex max-w-xl gap-2",
					role: "search",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "sr-only",
							htmlFor: "q",
							children: "Search articles"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "q",
							name: "q",
							type: "search",
							defaultValue: data.query,
							placeholder: "Keywords, titles, topics…",
							className: inputClass + " flex-1",
							autoFocus: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							children: "Search"
						})
					]
				}),
				data.query ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-mute",
					children: [
						data.stories.length,
						" result",
						data.stories.length === 1 ? "" : "s",
						" for “",
						data.query,
						"”"
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-mute",
					children: "Type a keyword and press Search."
				}),
				data.query && data.stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 text-mute",
					children: [
						"Nothing matches “",
						data.query,
						"”. Try fewer or different words."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 divide-y divide-line border-t border-line",
					children: data.stories.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "py-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold tracking-widest text-claret uppercase",
								children: [categoryLabel(story.category), story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/story/$slug",
								params: { slug: story.slug },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-1 font-serif text-xl sm:text-2xl hover:text-claret",
									children: story.title
								})
							}),
							story.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-mute line-clamp-2",
								children: story.dek
							}) : null,
							story.authorName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: story.authorName
							}) : null
						]
					}, story.id))
				})
			]
		})
	});
}
//#endregion
export { SearchPage as component };

//# sourceMappingURL=search-yk1qI-sg.js.map
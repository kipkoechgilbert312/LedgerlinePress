import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as stripMarkdownPlain } from "./markdown-safe-Bmdp2yE1.js";
import { t as Route } from "./_category-CGAOl_op.js";
import { n as SiteFrame, t as Byline } from "./site-frame-BnTsK9W6.js";
//#region src/routes/section/$category.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function SectionPage() {
	const data = Route.useLoaderData();
	const category = Route.useParams().category;
	const label = data?.label || (category || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Section";
	const chrome = data?.chrome;
	const stories = Array.isArray(data?.stories) ? data.stories : [];
	if (!chrome) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold tracking-widest text-claret uppercase",
				children: "Section"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-4xl",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-mute",
				children: "This section is loading or has no published stories yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-4 inline-block font-semibold text-claret",
				children: "Front page"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold tracking-widest text-claret uppercase",
				children: "Section"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-5xl",
				children: label
			}),
			stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-mute",
				children: "Nothing published in this section yet. Check back soon."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-8 divide-y divide-line border-t border-ink",
				children: stories.map((story) => {
					const title = stripMarkdownPlain(story?.title) || "Untitled story";
					const dek = stripMarkdownPlain(story?.dek);
					const slug = story?.slug || "";
					if (!slug) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "grid gap-2 py-5 sm:grid-cols-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sm:col-span-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/story/$slug",
									params: { slug },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-serif text-3xl",
										children: title
									})
								}),
								dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-mute",
									children: dek
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
										author: story.authorName || "Staff",
										handle: story.authorHandle || "",
										minutes: story.minutes || 3,
										date: story.publishedOn || ""
									})
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-mute sm:text-right",
							children: [Number(story.views || 0).toLocaleString("en-GB"), " reads"]
						})]
					}, story.id || slug);
				})
			})
		]
	});
}
//#endregion
export { SectionPage as component };

//# sourceMappingURL=_category-Cjslgu4U.js.map
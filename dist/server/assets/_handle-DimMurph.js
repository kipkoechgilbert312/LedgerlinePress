import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as categoryLabel } from "./format-BxG06Tbd.js";
import { t as Route } from "./_handle-d_gCbAE_.js";
import { n as SiteFrame, t as Byline } from "./site-frame-B55LzZUp.js";
//#region src/routes/writer/$handle.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function WriterPage() {
	const data = Route.useLoaderData();
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-4xl",
			children: "Writer not found"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "mt-4 inline-block font-semibold text-claret",
			children: "Front page"
		})]
	});
	const avatar = data.avatarUrl || data.avatar || "";
	const handle = String(data.handle || "").replace(/^@/, "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-widest text-claret uppercase",
					children: "Author"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-start gap-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-24 w-24 shrink-0 overflow-hidden rounded-full border border-line bg-sand",
						children: avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatar,
							alt: "",
							className: "h-full w-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-full w-full items-center justify-center text-3xl font-semibold text-mute",
							children: (data.name || "?")[0]?.toUpperCase()
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-serif text-4xl sm:text-5xl",
								children: data.name
							}),
							handle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-mute",
								children: ["@", handle]
							}) : null,
							data.bio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-2xl text-lg leading-relaxed text-ink",
								children: data.bio
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-sm text-mute",
								children: [
									(data.stories || []).length,
									" published",
									" ",
									(data.stories || []).length === 1 ? "story" : "stories"
								]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-12 font-serif text-2xl text-claret",
					children: "Previous posts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-4 divide-y divide-line border-t border-ink",
					children: [(data.stories || []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-6 text-mute",
						children: "No approved stories yet."
					}) : null, (data.stories || []).map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "py-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold tracking-widest text-claret uppercase",
								children: categoryLabel(story.category)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/story/$slug",
								params: { slug: story.slug },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-1 font-serif text-2xl sm:text-3xl hover:text-claret",
									children: story.title
								})
							}),
							story.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-mute",
								children: story.dek
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
									author: story.authorName || data.name,
									handle: story.authorHandle || handle,
									minutes: story.minutes || 1,
									date: story.publishedOn || "",
									avatarUrl: avatar
								})
							})
						]
					}, story.id))]
				})
			]
		})
	});
}
//#endregion
export { WriterPage as component };

//# sourceMappingURL=_handle-DimMurph.js.map
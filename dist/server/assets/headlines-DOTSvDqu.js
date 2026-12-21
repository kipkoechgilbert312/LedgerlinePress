import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as relativeTime, t as categoryLabel } from "./format-hOCwUd0d.js";
import { t as Route } from "./headlines-DHX5Bqx5.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
import { t as OptimizedImage } from "./optimized-image-BnzAVL2t.js";
//#region src/routes/headlines.tsx?tsr-split=component
/**
* Full headlines list — "See more" from the homepage swipe strip.
*/
var import_jsx_runtime = require_jsx_runtime();
function storyImage(story) {
	const photos = Array.isArray(story?.photos) ? story.photos : [];
	return story?.imageUrl || story?.heroUrl || story?.coverUrl || story?.cover_url || story?.coverImage || story?.featuredImage || (typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "") || "";
}
function HeadlinesPage() {
	const data = Route.useLoaderData();
	const all = [
		...data?.highlights || [],
		...data?.lead ? [data.lead] : [],
		...data?.trending || [],
		...data?.forYou || [],
		...data?.stories || []
	];
	const seen = /* @__PURE__ */ new Set();
	const unique = all.filter((s) => {
		if (!s?.id || seen.has(s.id)) return false;
		seen.add(s.id);
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		today: data?.today,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6 flex flex-wrap items-end justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "text-xs font-semibold text-claret no-underline hover:underline",
						children: "← Home"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-serif text-3xl font-bold text-[#0a0a0a] sm:text-4xl",
						children: "Headlines"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-neutral-500",
						children: unique.length ? `${unique.length} stories` : "Latest published stories"
					})
				] })
			}), !unique.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-dashed border-neutral-200 bg-white px-6 py-16 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-serif text-xl text-ink",
					children: "No headlines yet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Published stories will appear here."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: unique.map((story) => {
					const img = storyImage(story);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/story/$slug",
						params: { slug: story.slug },
						className: "group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm no-underline transition hover:shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "aspect-[16/10] w-full bg-neutral-100",
							children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
								src: img,
								alt: "",
								className: "h-full w-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-full items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 text-xs font-semibold text-neutral-500",
								children: categoryLabel(story.category)
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[15px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-claret",
								children: story.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-[11px] font-medium uppercase tracking-wide text-neutral-500",
								children: [categoryLabel(story.category), story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""]
							})]
						})]
					}, story.id);
				})
			})]
		})
	});
}
//#endregion
export { HeadlinesPage as component };

//# sourceMappingURL=headlines-DOTSvDqu.js.map
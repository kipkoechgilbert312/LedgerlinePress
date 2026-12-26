import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_category-IdpgvQ9t.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { n as stripMarkdownPlain } from "./markdown-safe-Bmdp2yE1.js";
import { n as T, o as useCopy } from "./site-copy-5g5Dh7MV.js";
//#region src/routes/section/$category.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function SectionLayout({ slug, label, stories }) {
	const row = useCopy().section_styles.split("\n").map((l) => l.split("|").map((x) => x.trim())).find((r) => r[0] === slug);
	const kinds = [
		"magazine",
		"grid",
		"spotlight",
		"timeline"
	];
	const kind = kinds.includes(row?.[1] || "") ? row[1] : kinds[slug.length % 4];
	const wrap = {
		magazine: "grid gap-4 sm:grid-cols-2",
		grid: "grid gap-4 sm:grid-cols-3",
		spotlight: "grid gap-4 sm:grid-cols-2",
		timeline: "space-y-4 border-l-4 border-amber-400 pl-4"
	}[kind];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "rounded-3xl bg-gradient-to-br from-slate-950 to-blue-900 p-7 text-white",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-5xl font-bold",
				children: label
			}), row?.[2] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-white/80",
				children: row[2]
			}) : null]
		}),
		stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-6 text-mute",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "category_nothing_published_in_this_section_yet_ch" })
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-6 " + wrap,
			children: stories.filter((s) => s?.slug).map((story, i) => {
				const lead = i === 0 && (kind === "magazine" || kind === "spotlight");
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: (lead ? "sm:col-span-2 border-t-8 border-amber-400 p-7 " : "p-5 ") + (lead && kind === "spotlight" ? "bg-slate-950 text-white " : "bg-card ") + "rounded-2xl border border-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/story/$slug",
							params: { slug: story.slug },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif font-bold " + (lead ? "text-4xl" : "text-2xl"),
								children: stripMarkdownPlain(story.title) || "Untitled story"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 opacity-75",
							children: stripMarkdownPlain(story.dek)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs opacity-60",
							children: [
								story.authorName || "Staff",
								" · ",
								Number(story.views || 0).toLocaleString("en-GB"),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "category_reads" })
							]
						})
					]
				}, story.slug);
			})
		})
	] });
}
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
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "category_section" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-4xl",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-mute",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "category_this_section_is_loading_or_has_no_publis" }), " "]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "mt-4 inline-block font-semibold text-claret",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "category_front_page" }), " "]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionLayout, {
			slug: category,
			label,
			stories
		})
	});
}
//#endregion
export { SectionPage as component };

//# sourceMappingURL=_category-DYiQAgqc.js.map
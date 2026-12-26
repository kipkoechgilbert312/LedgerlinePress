import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as relativeTime } from "./format-Dqm5tE7O.js";
import { n as buildRecipeHubJsonLd } from "./recipes-Dvzm0NIU.js";
import { t as OptimizedImage } from "./optimized-image-BnzAVL2t.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { n as getRecipeHubSectionsFn } from "./recipes-function-ByS5V2bp.js";
//#region src/routes/recipes.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RecipesKitchenPage() {
	const [sections, setSections] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getRecipeHubSectionsFn().then((rows) => {
			if (!cancelled && Array.isArray(rows)) setSections(rows);
		}).catch(() => null).finally(() => {
			if (!cancelled) setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-3 pb-16 pt-6 sm:px-4 sm:pt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-8 border-b border-amber-100 pb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold uppercase tracking-[0.22em] text-orange-700",
						children: "Ledgerline kitchen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 max-w-3xl font-serif text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl",
						children: "Recipes that make you want to cook"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-2xl text-sm text-slate-600 sm:text-base",
						children: "Trending plates, most-read classics, quick weeknight wins and chef picks — with ingredients, method and photos on every recipe."
					})
				]
			}),
			sections.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(buildRecipeHubJsonLd({
					siteName: "LedgerlinePress",
					canonical: "/recipes",
					description: "Trending recipes, most-read dishes and chef picks on LedgerlinePress.",
					items: sections.flatMap((s) => s.stories).slice(0, 24).map((st) => ({
						name: st.title,
						url: `/story/${st.slug}`,
						image: st.imageUrl || void 0
					}))
				})).replace(/</g, "\\u003c") }
			}) : null,
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-12 text-center text-sm text-slate-500",
				children: "Warming the oven…"
			}) : null,
			!loading && !sections.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-12 text-center text-sm text-slate-500",
				children: "New recipes are cooking. Check back soon."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-12",
				children: sections.map((sec, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": `rk-${sec.key}`,
					className: idx % 2 === 1 ? "rounded-3xl border border-amber-100 bg-gradient-to-b from-amber-50/60 to-white p-4 sm:p-6" : "rounded-3xl border border-orange-100/80 bg-white p-4 shadow-sm sm:p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-amber-100 pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold uppercase tracking-[0.18em] text-orange-700/80",
								children: idx % 3 === 0 ? "Kitchen desk" : idx % 3 === 1 ? "Reader favourites" : "Chef circle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: `rk-${sec.key}`,
								className: "mt-0.5 font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl",
								children: sec.title
							}),
							sec.subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-slate-500",
								children: sec.subtitle
							}) : null
						] })
					}), sec.layout === "lead" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadRecipes, { stories: sec.stories }) : sec.layout === "compact" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompactRecipes, {
						stories: sec.stories,
						numbered: true
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GridRecipes, { stories: sec.stories })]
				}, sec.key))
			})
		]
	}) });
}
function RecipeMeta({ c }) {
	const bits = [
		c.totalTimeMin ? `${c.totalTimeMin} min` : null,
		c.difficulty || null,
		c.cuisine || null,
		c.course || null
	].filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-1 text-[10px] font-semibold uppercase tracking-wide text-orange-800/70",
		children: [bits.join(" · "), c.publishedAt ? ` · ${relativeTime(c.publishedAt)}` : ""]
	});
}
function Thumb({ src, title, priority = false }) {
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
		src,
		alt: title ? `${title} — recipe photo` : "Recipe photo",
		width: 640,
		height: 480,
		priority,
		className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 via-orange-100 to-rose-200 font-serif text-4xl font-bold text-orange-500/80",
		children: (title || "·").slice(0, 1)
	});
}
function TimeBadge({ minutes }) {
	if (!minutes) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-orange-900 shadow-sm",
		children: [
			"⏱ ",
			minutes,
			" min"
		]
	});
}
function GridRecipes({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: stories.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[4/3] overflow-hidden bg-amber-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: st.imageUrl,
					title: st.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimeBadge, { minutes: st.totalTimeMin })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeMeta, { c: st }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-serif text-[16px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900",
						children: st.title
					}),
					st.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-slate-500 line-clamp-2",
						children: st.dek
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-[11px] font-medium text-slate-400",
						children: [
							st.authorName,
							st.likes ? ` · ♥ ${st.likes}` : "",
							st.views ? ` · ${st.views} views` : ""
						]
					})
				]
			})]
		}, st.id))
	});
}
function LeadRecipes({ stories }) {
	const lead = stories[0];
	const rest = stories.slice(1, 5);
	if (!lead) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 md:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[16/10] overflow-hidden bg-amber-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: lead.imageUrl,
					title: lead.title,
					priority: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimeBadge, { minutes: lead.totalTimeMin })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeMeta, { c: lead }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-serif text-xl font-bold text-slate-900 line-clamp-3 group-hover:text-orange-900",
						children: lead.title
					}),
					lead.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-slate-600 line-clamp-3",
						children: lead.dek
					}) : null
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-0 divide-y divide-amber-100",
			children: rest.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "py-3 first:pt-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/story/$slug",
					params: { slug: st.slug },
					className: "group flex gap-3 no-underline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-amber-50 sm:h-[84px] sm:w-32",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: st.imageUrl,
							title: st.title
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900",
							children: st.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeMeta, { c: st })]
					})]
				})
			}, st.id))
		})]
	});
}
function CompactRecipes({ stories, numbered }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "divide-y divide-amber-100",
		children: stories.map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group flex items-start gap-3 py-3 no-underline first:pt-0 last:pb-0",
			children: [
				numbered ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-8 shrink-0 font-serif text-2xl font-bold leading-none text-orange-300",
					children: i + 1
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-amber-50 sm:h-[72px] sm:w-28",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: st.imageUrl,
						title: st.title
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[13px] font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900",
						children: st.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeMeta, { c: st })]
				})
			]
		}) }, st.id))
	});
}
//#endregion
export { RecipesKitchenPage as component };

//# sourceMappingURL=recipes-D4OWZMvB.js.map
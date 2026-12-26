import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as hopeSettingsFn, s as listHopeStoriesFn } from "./hope-stories-function-_5uJU9OG.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
import { n as T } from "./site-copy-5g5Dh7MV.js";
import { n as trackFeedImpression } from "./client-engagement-D04oS5wc.js";
//#region src/routes/hope.tsx?tsr-split=component
/**
* Hope Stories — premium public discovery feed.
* Stories only on the homepage; share / dashboard live in the contributor studio.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_CATEGORIES = [
	"All",
	"Community",
	"Health",
	"Youth",
	"Education",
	"Kindness",
	"Resilience",
	"Women",
	"Environment",
	"Opportunity",
	"Innovation",
	"Giving"
];
var CATEGORY_PLACEHOLDERS = {
	Community: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80",
	Health: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
	Youth: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
	Education: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
	Kindness: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
	Resilience: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80",
	Women: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80",
	Environment: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
	Opportunity: "https://images.unsplash.com/photo-1500937386664-56d1dfef3033?auto=format&fit=crop&w=1200&q=80",
	Innovation: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
	Giving: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80",
	default: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80"
};
function storyImage(s) {
	const url = s.images?.[0]?.url;
	if (url) return url;
	return CATEGORY_PLACEHOLDERS[s.category] || CATEGORY_PLACEHOLDERS.default;
}
function excerpt(body, maxWords = 32) {
	const plain = String(body || "").replace(/[#*_`>/\\-]/g, " ").replace(/\s+/g, " ").trim();
	const words = plain.split(" ").filter(Boolean);
	return words.length > maxWords ? words.slice(0, maxWords).join(" ") + "…" : plain;
}
function readMinutes(body) {
	const words = String(body || "").split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 180));
}
function formatCount(n) {
	const v = Number(n) || 0;
	if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
	if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
	return String(v);
}
function buildFeed(stories) {
	if (!stories.length) return [];
	const byViews = [...stories].sort((a, b) => (b.views || 0) - (a.views || 0));
	const mostRead = byViews[0];
	const leastRead = byViews[byViews.length - 1];
	const spotlightIds = /* @__PURE__ */ new Set();
	if (mostRead && (mostRead.views || 0) > 0) spotlightIds.add(mostRead.id);
	if (leastRead && leastRead.id !== mostRead?.id) spotlightIds.add(leastRead.id);
	const main = stories.filter((s) => !spotlightIds.has(s.id));
	const items = [];
	let insertedMost = false;
	let insertedLeast = false;
	main.forEach((s, i) => {
		items.push({
			kind: "story",
			story: s
		});
		if (!insertedMost && mostRead && spotlightIds.has(mostRead.id) && i === 2) {
			items.push({
				kind: "spotlight",
				story: mostRead,
				label: "Most read"
			});
			insertedMost = true;
		}
		if (!insertedLeast && leastRead && leastRead.id !== mostRead?.id && i === 6) {
			items.push({
				kind: "spotlight",
				story: leastRead,
				label: "Don't miss"
			});
			insertedLeast = true;
		}
	});
	if (!insertedMost && mostRead && spotlightIds.has(mostRead.id)) items.splice(Math.min(3, items.length), 0, {
		kind: "spotlight",
		story: mostRead,
		label: "Most read"
	});
	if (!insertedLeast && leastRead && leastRead.id !== mostRead?.id) items.push({
		kind: "spotlight",
		story: leastRead,
		label: "Don't miss"
	});
	if (!main.length) return stories.map((s) => ({
		kind: "story",
		story: s
	}));
	return items;
}
function HopeStoriesPage() {
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [stories, setStories] = (0, import_react.useState)([]);
	const [category, setCategory] = (0, import_react.useState)("All");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	const categories = (0, import_react.useMemo)(() => {
		const fromAdmin = (settings?.categories || []).filter(Boolean);
		const normalized = (fromAdmin.length ? fromAdmin : FALLBACK_CATEGORIES).map((c) => c.trim()).filter(Boolean);
		if (!normalized.some((c) => c.toLowerCase() === "all")) return ["All", ...normalized];
		return normalized;
	}, [settings]);
	const feed = (0, import_react.useMemo)(() => buildFeed(stories), [stories]);
	const hero = stories[0];
	const restFeed = (0, import_react.useMemo)(() => {
		if (!hero) return feed;
		let skipped = false;
		return feed.filter((item) => {
			if (!skipped && item.story.id === hero.id && item.kind === "story") {
				skipped = true;
				return false;
			}
			return true;
		});
	}, [feed, hero]);
	async function load() {
		setLoading(true);
		setError("");
		try {
			const [s, feedRes] = await Promise.all([hopeSettingsFn().catch(() => null), listHopeStoriesFn({ data: {
				limit: 48,
				category: category && category !== "All" ? category : void 0
			} }).catch(() => ({ stories: [] }))]);
			if (s) setSettings({
				enabled: s.enabled !== false,
				pageTitle: s.pageTitle || "Hope Stories",
				pageSubtitle: s.pageSubtitle || "Real stories of help, survival, and solidarity.",
				categories: Array.isArray(s.categories) ? s.categories : void 0
			});
			else setSettings({
				enabled: true,
				pageTitle: "Hope Stories",
				pageSubtitle: "Real stories of help, survival, and solidarity."
			});
			const list = Array.isArray(feedRes?.stories) ? feedRes.stories : [];
			setStories(list);
			list.slice(0, 12).forEach((st) => {
				trackFeedImpression({
					contentType: "hope_story",
					contentId: st.id,
					placement: "hope_feed"
				});
			});
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load stories");
			setStories([]);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [category]);
	if (settings && settings.enabled === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold text-slate-900",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_hope_stories" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-slate-500",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_this_section_is_currently_unavailable" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "mt-6 inline-block font-medium text-rose-700 underline",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_back_home" }), " "]
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-[#f4f1ec] text-slate-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-[#1a0a0f] via-[#2d1219] to-[#4a1525] text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(251,113,133,0.25),transparent_50%)]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-[0.32em] text-rose-300",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_hope" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl",
							children: settings?.pageTitle || "Hope Stories"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-xl text-base leading-relaxed text-rose-100/80 sm:text-lg",
							children: settings?.pageSubtitle || "Real stories of help, survival, and solidarity."
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky top-0 z-20 border-b border-slate-200/80 bg-[#f4f1ec]/95 backdrop-blur-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 [scrollbar-width:none]",
					children: categories.map((c) => {
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCategory(c),
							className: "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition " + (category === c || c === "All" && (!category || category === "All") ? "bg-slate-900 text-white shadow-md shadow-slate-900/20" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"),
							children: c
						}, c);
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "hope",
						className: "mb-8"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800",
						children: [error, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ml-3 font-semibold underline",
							onClick: () => void load(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_retry" }), " "]
						})]
					}) : null,
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 animate-pulse rounded-3xl bg-white/80 ring-1 ring-slate-100 sm:h-96" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
							children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-80 animate-pulse rounded-2xl bg-white ring-1 ring-slate-100" }, i))
						})]
					}) : stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-dashed border-slate-200 bg-white py-24 text-center shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold text-slate-800",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_no_stories_in_this_category_yet" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_try_another_filter_or_check_back_soon" })
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-10",
						children: [hero ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hope/$id",
							params: { id: hero.id },
							className: "group relative block overflow-hidden rounded-3xl bg-slate-900 no-underline shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-[16/10] sm:aspect-[21/9]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: storyImage(hero),
										alt: "",
										className: "h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-100"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [hero.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-rose-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white",
													children: hero.category
												}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-white/70",
													children: [
														readMinutes(hero.body),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_min_read" }),
														" ",
														hero.views != null ? ` · ${formatCount(hero.views)} views` : ""
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "mt-3 max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl",
												children: hero.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-3 max-w-2xl text-sm leading-relaxed text-white/75 line-clamp-2 sm:text-base",
												children: excerpt(hero.body, 40)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-5 flex items-center gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/20 ring-1 ring-white/30",
													children: hero.authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: hero.authorAvatar,
														alt: "",
														className: "h-full w-full object-cover"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-semibold text-white",
														children: (hero.authorName || "C").slice(0, 1).toUpperCase()
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm font-semibold text-white",
													children: [hero.authorName || "Contributor", hero.authorVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "ml-1.5 text-[10px] font-medium text-emerald-300",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_verified" })
													}) : null]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-white/60",
													children: hero.locationName || "Hope Stories"
												})] })]
											})
										]
									})
								]
							})
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
							children: restFeed.map((item, idx) => item.kind === "spotlight" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotlightCard, {
								story: item.story,
								label: item.label
							}, `spot-${item.story.id}-${idx}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCard, { story: item.story }, item.story.id))
						})]
					})
				]
			})
		]
	}) });
}
function StoryCard({ story: s }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/hope/$id",
		params: { id: s.id },
		className: "group flex flex-col overflow-hidden rounded-2xl bg-white no-underline shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(15,23,42,0.2)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[16/10] overflow-hidden bg-slate-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: storyImage(s),
				alt: "",
				className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]",
				loading: "lazy"
			}), s.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-800 shadow-sm",
				children: s.category
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col p-4 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-[15px] font-semibold leading-snug tracking-tight text-slate-900 line-clamp-2 group-hover:text-rose-800",
					children: s.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500",
					children: excerpt(s.body)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto flex items-center gap-2.5 pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200",
						children: s.authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: s.authorAvatar,
							alt: "",
							className: "h-full w-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold text-slate-500",
							children: (s.authorName || "C").slice(0, 1).toUpperCase()
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "truncate text-xs font-semibold text-slate-800",
							children: [s.authorName || "Contributor", s.authorVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 text-[10px] font-medium text-emerald-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_verified" })
							}) : null]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-400",
							children: [
								readMinutes(s.body),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_min" }),
								" ",
								s.views != null ? ` · ${formatCount(s.views)} views` : "",
								s.likes != null && s.likes > 0 ? ` · ${formatCount(s.likes)} likes` : ""
							]
						})]
					})]
				})
			]
		})]
	});
}
/** Native-ad style spotlight for most-read / don't-miss stories */
function SpotlightCard({ story: s, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/hope/$id",
		params: { id: s.id },
		className: "group relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50 via-white to-amber-50 no-underline shadow-md ring-1 ring-rose-200/80 transition hover:-translate-y-1 hover:shadow-lg sm:col-span-2 lg:col-span-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute right-3 top-3 z-10 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[16/10] overflow-hidden bg-slate-100",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: storyImage(s),
					alt: "",
					className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]",
					loading: "lazy"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-1 flex-col p-4 sm:p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] font-semibold uppercase tracking-wider text-rose-600",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_featured_story" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-[15px] font-semibold leading-snug tracking-tight text-slate-900 line-clamp-2",
						children: s.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500",
						children: excerpt(s.body, 28)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-auto pt-3 text-[11px] text-slate-400",
						children: [
							s.authorName || "Contributor",
							s.views != null ? ` · ${formatCount(s.views)} views` : "",
							" · ",
							readMinutes(s.body),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "hope_min_read" }),
							" "
						]
					})
				]
			})
		]
	});
}
var SplitComponent = routeParent(HopeStoriesPage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=hope-D0ZRRfGP.js.map
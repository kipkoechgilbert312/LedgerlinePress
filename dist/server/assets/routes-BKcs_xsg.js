import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { st as getHomepageEditorialSectionsFn } from "./api-functions-C3AETgS6.js";
import { i as relativeTime, t as categoryLabel } from "./format-BEqQbOKL.js";
import { t as getHome } from "./home-function-CZun1nHr.js";
import { t as DistributionPlacement } from "./distribution-placement-afk5DHuZ.js";
import { t as Route } from "./routes-CsV0eZmw.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
import { n as stripMarkdownPlain } from "./markdown-safe-gCjHGnV5.js";
import { t as PageAd } from "./page-ad-ZNNy98KN.js";
import { t as CrossDiscoveryRail } from "./cross-discovery-rail-DIZI_MGv.js";
import { t as LiveScoresStrip } from "./football-widgets-BMsOXQTT.js";
import { t as OptimizedImage } from "./optimized-image-BnzAVL2t.js";
import { t as FairHomeFeed } from "./fair-home-feed-DdDIB1SO.js";
//#region src/components/homepage-editorial-sections.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function StoryThumb({ story }) {
	const img = story.imageUrl;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group flex gap-3 no-underline",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] font-semibold leading-snug text-ink line-clamp-3 group-hover:text-claret",
					children: story.title
				}),
				story.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-mute line-clamp-2",
					children: story.dek
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-[10px] font-semibold uppercase tracking-wide text-mute",
					children: categoryLabel(story.category)
				})
			]
		}), img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: img,
			alt: "",
			className: "h-16 w-24 shrink-0 rounded object-cover sm:h-[72px] sm:w-28",
			loading: "lazy"
		}) : null]
	});
}
function HomepageEditorialSections() {
	const [sections, setSections] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getHomepageEditorialSectionsFn({ data: { limitSections: 12 } }).then((rows) => {
			if (!cancelled && Array.isArray(rows)) setSections(rows);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, []);
	if (!sections.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-10",
		children: sections.map((sec) => {
			const stories = sec.stories || [];
			if (!stories.length) return null;
			const layout = sec.layout || "list";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": `ed-${sec.slug}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: `ed-${sec.slug}`,
						className: "font-serif text-xl font-bold text-ink sm:text-2xl",
						children: sec.title
					}), sec.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-xs text-mute line-clamp-2",
						children: sec.description
					}) : null] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/section/$category",
						params: { category: stories[0]?.category || "news" },
						className: "text-xs font-semibold text-claret no-underline",
						children: "View more →"
					})]
				}), layout === "lead" || layout === "spotlight" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/story/$slug",
						params: { slug: stories[0].slug },
						className: "group overflow-hidden rounded-2xl border border-line bg-card no-underline shadow-sm",
						children: [stories[0].imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: stories[0].imageUrl,
							alt: "",
							className: "aspect-[16/10] w-full object-cover",
							loading: "lazy"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/10] bg-neutral-100" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-serif text-xl font-bold text-ink group-hover:text-claret line-clamp-3",
								children: stories[0].title
							}), stories[0].dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-mute line-clamp-3",
								children: stories[0].dek
							}) : null]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3",
						children: stories.slice(1).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "border-b border-line pb-3 last:border-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryThumb, { story: st })
						}, st.id))
					})]
				}) : layout === "grid" || layout === "multimedia" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: stories.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/story/$slug",
						params: { slug: st.slug },
						className: "group overflow-hidden rounded-xl border border-line bg-card no-underline shadow-sm",
						children: [st.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: st.imageUrl,
							alt: "",
							className: "aspect-[16/10] w-full object-cover",
							loading: "lazy"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/10] bg-neutral-100" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-ink group-hover:text-claret line-clamp-3",
								children: st.title
							})
						})]
					}, st.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line rounded-xl border border-line bg-card px-3",
					children: stories.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryThumb, { story: st })
					}, st.id))
				})]
			}, sec.id || sec.slug);
		})
	});
}
//#endregion
//#region src/routes/index.tsx?tsr-split=component
var SECTIONS = [
	{
		slug: "politics",
		label: "Politics"
	},
	{
		slug: "business",
		label: "Business"
	},
	{
		slug: "sport",
		label: "Sport"
	},
	{
		slug: "world",
		label: "World"
	},
	{
		slug: "entertainment",
		label: "Entertainment",
		href: "/entertainment"
	},
	{
		slug: "culture",
		label: "Culture"
	},
	{
		slug: "health",
		label: "Health"
	},
	{
		slug: "technology",
		label: "Technology"
	},
	{
		slug: "local",
		label: "Local"
	}
];
function storyImage(story) {
	if (!story) return "";
	const s = story;
	const photos = Array.isArray(s.photos) ? s.photos : [];
	const images = Array.isArray(s.images) ? s.images : Array.isArray(s.imageUrls) ? s.imageUrls : [];
	const firstPhoto = typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "";
	const firstImage = typeof images[0] === "string" ? images[0] : images[0]?.url || images[0]?.src || "";
	const direct = s.imageUrl || s.image_url || s.heroUrl || s.hero_url || s.coverImage || s.cover_url || s.featuredImage || s.featured_image || s.thumbnail || s.thumbnail_url || s.mediaUrl || s.ogImage || firstPhoto || firstImage || "";
	if (direct && typeof direct === "string" && (direct.startsWith("http") || direct.startsWith("/"))) return String(direct);
	const body = String(s.body || s.content || s.excerpt || s.summary || "");
	const md = body.match(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/);
	if (md?.[1]) return md[1];
	const html = body.match(/<img[^>]+src=["']([^"']+)["']/i);
	if (html?.[1]) return html[1];
	return direct ? String(direct) : "";
}
function dekOf(story) {
	if (!story) return "";
	const raw = story.dek || story.summary || story.excerpt || story.seoDescription || "";
	return stripMarkdownPlain(String(raw)).slice(0, 180);
}
function Home() {
	const raw = Route.useLoaderData();
	const fallbackEmpty = {
		chrome: void 0,
		today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		lead: null,
		stories: [],
		highlights: [],
		trending: [],
		forYou: [],
		sponsored: []
	};
	const initial = raw && typeof raw === "object" && raw.chrome ? raw : fallbackEmpty;
	const [data, setData] = (0, import_react.useState)(initial);
	(0, import_react.useEffect)(() => {
		if (raw && typeof raw === "object" && raw.chrome) setData(raw);
	}, [raw]);
	(0, import_react.useEffect)(() => {
		if ((data?.stories?.length || 0) + (data?.highlights?.length || 0) + (data?.forYou?.length || 0) + (data?.trending?.length || 0) + (data?.lead ? 1 : 0) > 0) return;
		let cancelled = false;
		const t = window.setTimeout(() => {
			getHome().then((again) => {
				if (cancelled || !again) return;
				if ((again.stories?.length || 0) + (again.highlights?.length || 0) + (again.forYou?.length || 0) + (again.trending?.length || 0) + (again.lead ? 1 : 0) > 0) setData(again);
			}).catch(() => {});
		}, 150);
		return () => {
			cancelled = true;
			window.clearTimeout(t);
		};
	}, [data]);
	const allStories = [
		...data.highlights ?? [],
		...data.lead ? [data.lead] : [],
		...data.trending ?? [],
		...data.forYou ?? [],
		...data.stories ?? []
	];
	const seen = /* @__PURE__ */ new Set();
	const unique = allStories.filter((s) => {
		if (!s?.id || seen.has(s.id)) return false;
		seen.add(s.id);
		return true;
	});
	const lead = unique[0];
	const sideStack = unique.slice(1, 4);
	const topRow = unique.slice(4, 8);
	const mid = unique.slice(8, 14);
	const rest = unique.slice(14, 26);
	const mostRead = [...unique].sort((a, b) => (b.views || 0) + (b.likes || 0) * 3 + (b.shares || 0) * 5 - ((a.views || 0) + (a.likes || 0) * 3 + (a.shares || 0) * 5)).slice(0, 8);
	const liveRail = data.trending?.length ? data.trending.slice(0, 5) : mostRead.slice(0, 5);
	const siteName = data?.chrome?.siteName || "LedgerlinePress";
	const today = data?.today || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		today,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ll-home-premium border-b border-line/80 bg-gradient-to-b from-slate-50 via-white to-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white text-[#0a0a0a]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-[#b80000] text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2 sm:px-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-white px-2 py-0.5 text-[11px] font-black tracking-wide text-[#b80000]",
									children: "NEWS"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "hidden text-xs font-medium sm:block sm:text-sm",
									children: [siteName, " · Independent reporting, updated continuously"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium opacity-90",
								children: today
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur",
						"aria-label": "Sections",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto flex max-w-6xl items-center gap-0 overflow-x-auto px-2 sm:px-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/",
									className: "shrink-0 border-b-[3px] border-[#b80000] px-3 py-2.5 text-[12px] font-bold text-[#0a0a0a]",
									children: "Home"
								}),
								SECTIONS.map((s) => s.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: s.href,
									className: "shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-fuchsia-700 hover:text-fuchsia-900",
									children: s.label
								}, s.slug) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/section/$category",
									params: { category: s.slug },
									className: "shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]",
									children: s.label
								}, s.slug)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/discover",
									className: "shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]",
									children: "Discover"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/jobs",
									className: "ml-auto shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]",
									children: "Jobs"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "home",
						placement: "home",
						className: "mx-auto max-w-6xl px-3 pt-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
						placement: "home_sponsored",
						limit: 3,
						title: "Sponsored & promoted",
						className: "mx-auto max-w-6xl px-3 pt-4"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
						placement: "home_rail",
						limit: 3,
						title: "More from LedgerlinePress",
						className: "mx-auto max-w-6xl px-3 pt-2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-6xl px-3 pt-6 sm:px-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrossDiscoveryRail, {
							placement: "home_discover",
							limit: 8,
							heading: "Discover across LedgerlinePress"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-b border-neutral-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveScoresStrip, {})
					}),
					unique.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "border-b border-neutral-200 bg-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto flex max-w-6xl items-center justify-between px-3 pt-4 sm:px-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-bold text-[#0a0a0a]",
								children: "Headlines"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/headlines",
								className: "text-xs font-semibold text-neutral-500 no-underline hover:text-claret",
								children: "See more ›"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto max-w-6xl overflow-x-auto px-3 pb-4 pt-2 sm:px-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex snap-x snap-mandatory gap-3",
								children: unique.slice(0, 12).map((story) => {
									const img = storyImage(story);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/story/$slug",
										params: { slug: story.slug },
										className: "w-[78%] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm no-underline transition hover:shadow-md sm:w-[240px]",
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
											className: "p-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[14px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3",
												children: story.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1.5 text-[11px] text-neutral-500",
												children: [categoryLabel(story.category), story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""]
											})]
										})]
									}, story.id);
								})
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-6xl px-3 py-5 sm:px-4 sm:py-7",
						children: !lead ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-6 lg:grid-cols-12 lg:gap-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
									className: "lg:col-span-7",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadHero, { story: lead })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-0 divide-y divide-neutral-200 border-t border-neutral-200 lg:col-span-3 lg:border-t-0 lg:border-l lg:pl-5",
									children: sideStack.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SideStackCard, { story }, story.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
									className: "lg:col-span-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-neutral-200 bg-neutral-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 border-b border-neutral-200 px-3 py-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-flex h-2 w-2 animate-pulse rounded-full bg-[#b80000]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "text-[11px] font-bold uppercase tracking-wider text-[#b80000]",
												children: "Live updates"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "divide-y divide-neutral-200",
											children: liveRail.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/story/$slug",
												params: { slug: story.slug },
												className: "block px-3 py-2.5 transition hover:bg-white",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3",
													children: story.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-1 text-[10px] font-medium uppercase tracking-wide text-neutral-500",
													children: [categoryLabel(story.category), story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""]
												})]
											}) }, story.id))
										})]
									})
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-neutral-900 bg-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-6xl px-3 py-6 sm:px-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-4 flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-[12px] font-bold uppercase tracking-[0.14em] text-[#0a0a0a]",
									children: "Top stories"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-px flex-1 bg-neutral-200" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
								children: (topRow.length ? topRow : mid.slice(0, 4)).map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MidCard, { story }, story.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-neutral-200 bg-[#fafafa]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto grid max-w-6xl gap-6 px-3 py-6 sm:px-4 lg:grid-cols-12",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lg:col-span-8",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-4 flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-serif text-2xl font-bold text-[#0a0a0a]",
											children: "For you"
										}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/discover",
											className: "text-xs font-bold text-[#b80000] hover:underline",
											children: "Open Discover →"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mb-10",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomepageEditorialSections, {})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairHomeFeed, {
										stories: unique,
										sponsored: data.sponsored || [],
										jobsEnabled: true,
										limit: 60,
										adsEnabled: true
									}),
									mid.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-8",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-[#0a0a0a]",
											children: "More headlines"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid gap-4 sm:grid-cols-2",
											children: mid.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MidCard, { story }, story.id))
										})]
									}) : null
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
								className: "lg:col-span-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sticky top-14 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "bg-[#0a0a0a] px-4 py-2.5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "text-[11px] font-bold uppercase tracking-wider text-white",
											children: "Most read"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "divide-y divide-neutral-100",
										children: mostRead.map((story, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/story/$slug",
											params: { slug: story.slug },
											className: "flex gap-3 px-4 py-3 transition hover:bg-neutral-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-7 shrink-0 font-serif text-2xl font-bold leading-none text-neutral-300",
												children: i + 1
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2",
												children: story.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mt-1 block text-[10px] font-medium uppercase tracking-wide text-neutral-500",
												children: categoryLabel(story.category)
											})] })]
										}) }, story.id))
									})]
								})
							})]
						})
					}),
					rest.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-neutral-200 bg-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-6xl px-3 py-6 sm:px-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mb-4 font-serif text-2xl font-bold text-[#0a0a0a]",
								children: "More to explore"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
								children: rest.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MidCard, { story }, story.id))
							})]
						})
					}) : null
				]
			})
		})
	});
}
function LeadHero({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-hidden rounded-lg bg-neutral-100",
			children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
				src: img,
				alt: "",
				className: "aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex aspect-[16/10] items-center justify-center bg-neutral-200 text-neutral-400",
				children: story.title.slice(0, 1)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-bold uppercase tracking-wide text-[#b80000]",
					children: categoryLabel(story.category)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 font-serif text-2xl font-bold leading-[1.15] text-[#0a0a0a] group-hover:underline sm:text-3xl md:text-[2.1rem]",
					children: story.title
				}),
				dekOf(story) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-[15px] leading-relaxed text-neutral-600 line-clamp-3",
					children: dekOf(story)
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-neutral-500",
					children: [story.authorName || "Desk", story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""]
				})
			]
		})]
	});
}
function SideStackCard({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group flex gap-3 py-3 first:pt-0 last:pb-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-bold uppercase tracking-wide text-[#b80000]",
				children: categoryLabel(story.category)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-0.5 text-[15px] font-bold leading-snug text-[#0a0a0a] group-hover:underline line-clamp-3",
				children: story.title
			})]
		}), img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-[72px] w-[96px] shrink-0 overflow-hidden rounded bg-neutral-100",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
				src: img,
				alt: "",
				className: "h-full w-full object-cover"
			})
		}) : null]
	});
}
function MidCard({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-lg bg-neutral-100",
				children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
					src: img,
					alt: "",
					className: "aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex aspect-[16/10] items-center justify-center bg-neutral-200 text-sm text-neutral-400",
					children: "Story"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[10px] font-bold uppercase tracking-wide text-[#b80000]",
				children: categoryLabel(story.category)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-0.5 text-[15px] font-bold leading-snug text-[#0a0a0a] group-hover:underline line-clamp-3",
				children: story.title
			}),
			dekOf(story) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs leading-relaxed text-neutral-600 line-clamp-2",
				children: dekOf(story)
			}) : null
		]
	});
}
//#endregion
export { Home as component };

//# sourceMappingURL=routes-BKcs_xsg.js.map
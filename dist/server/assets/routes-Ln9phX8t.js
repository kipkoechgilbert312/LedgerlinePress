import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { bt as getHomepageEditorialSectionsFn } from "./api-functions-CuxPHAhH.js";
import { t as DistributionPlacement } from "./distribution-placement-Cg3rS_RZ.js";
import { i as relativeTime, t as categoryLabel } from "./format-Dqm5tE7O.js";
import { t as getHome } from "./home-function-WnS_g8Y6.js";
import { t as OptimizedImage } from "./optimized-image-BnzAVL2t.js";
import { n as stripMarkdownPlain } from "./markdown-safe-Bmdp2yE1.js";
import { t as Route } from "./routes-DyO0jW7j.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { t as PageAd } from "./page-ad-CtT_4hfD.js";
import { t as CrossDiscoveryRail } from "./cross-discovery-rail-1821A6yv.js";
import { t as LiveScoresStrip } from "./football-widgets-Cw0GkeZH.js";
import { t as FairHomeFeed } from "./fair-home-feed-Ccw9Y9zV.js";
import { t as getHomeRecipesFn } from "./recipes-function-ByS5V2bp.js";
//#region src/components/homepage-editorial-sections.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function storyImg(story) {
	if (!story) return "";
	const photos = Array.isArray(story.photos) ? story.photos : [];
	const images = Array.isArray(story.images) ? story.images : [];
	const first = story.imageUrl || story.shareImage || story.share_image || (typeof photos[0] === "string" ? photos[0] : photos[0]?.url) || (typeof images[0] === "string" ? images[0] : images[0]?.url) || "";
	return first ? String(first) : "";
}
function exploreHref(sec) {
	const slug = String(sec.slug || "");
	if (slug.includes("entertainment") || slug.includes("celebrity") || slug.includes("culture")) return { to: "/entertainment" };
	if (slug.includes("job") || slug.includes("career")) return { to: "/jobs" };
	if (slug.includes("hope") || slug.includes("human") || slug.includes("inspire") || slug.includes("good-news")) return { to: "/hope" };
	if (slug.includes("community") || slug.includes("local")) return {
		to: "/section/$category",
		params: { category: "local" }
	};
	if (slug.includes("business") || slug.includes("money") || slug.includes("market") || slug.includes("entrepren")) return {
		to: "/section/$category",
		params: { category: "business" }
	};
	if (slug.includes("tech") || slug.includes("innovation")) return {
		to: "/section/$category",
		params: { category: "technology" }
	};
	const cat = sec.stories?.[0]?.category;
	if (cat) return {
		to: "/section/$category",
		params: { category: String(cat) }
	};
	return { to: "/discover" };
}
function HomepageEditorialSections({ limitSections = 36, className = "" }) {
	const [sections, setSections] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getHomepageEditorialSectionsFn({ data: { limitSections } }).then((rows) => {
			if (!cancelled && Array.isArray(rows)) setSections(rows);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [limitSections]);
	if (!sections.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-10 " + className,
		children: sections.map((sec, idx) => {
			const stories = sec.stories || [];
			if (!stories.length) return null;
			const layout = String(sec.layout || "list");
			const href = exploreHref(sec);
			const soft = idx % 3 === 1;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": `ed-${sec.slug}`,
				className: soft ? "rounded-2xl border border-neutral-200/80 bg-[#f7f5f2] p-4 sm:p-5" : "rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-5 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-neutral-200/80 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500",
								children: sec.groupKey || "Discovery"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								id: `ed-${sec.slug}`,
								className: "mt-0.5 font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl",
								children: [sec.title, sec.selectionMode && sec.selectionMode !== "manual" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 align-middle text-[10px] font-bold uppercase tracking-wide text-emerald-700",
									children: "Auto"
								}) : null]
							}),
							sec.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-2xl text-xs text-neutral-500 line-clamp-2",
								children: sec.description
							}) : null
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: href.to,
						params: href.params,
						className: "shrink-0 text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
						children: "View all →"
					})]
				}), layout === "lead" || layout === "spotlight" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadLayout, { stories }) : layout === "grid" || layout === "multimedia" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GridLayout, { stories }) : layout === "compact" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompactLayout, {
					stories,
					numbered: /most-read|most-shared|trending|talking/i.test(String(sec.slug))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListLayout, { stories })]
			}, sec.id || sec.slug);
		})
	});
}
function LeadLayout({ stories }) {
	const lead = stories[0];
	const rest = stories.slice(1);
	const img = storyImg(lead);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 md:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "aspect-[16/10] overflow-hidden bg-neutral-100",
				children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
					src: img,
					alt: "",
					className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 font-serif text-3xl text-neutral-400",
					children: (lead.title || "·").slice(0, 1)
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] font-bold uppercase tracking-wide text-rose-700",
						children: categoryLabel(lead.category)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-serif text-xl font-bold text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900",
						children: lead.title
					}),
					lead.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-neutral-600 line-clamp-3",
						children: lead.dek
					}) : null
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-0 divide-y divide-neutral-100",
			children: rest.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "py-3 first:pt-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryThumb, { story: st })
			}, st.id))
		})]
	});
}
function GridLayout({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: stories.map((st) => {
			const img = storyImg(st);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group block overflow-hidden rounded-xl border border-neutral-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "aspect-[16/10] overflow-hidden bg-neutral-100",
					children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
						src: img,
						alt: "",
						className: "h-full w-full object-cover transition group-hover:scale-[1.03]"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-neutral-400",
						children: (st.title || "·").slice(0, 1)
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] font-bold uppercase tracking-wide text-rose-700",
						children: categoryLabel(st.category)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[14px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900",
						children: st.title
					})]
				})]
			}, st.id);
		})
	});
}
function ListLayout({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-0 divide-y divide-neutral-100",
		children: stories.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "py-3 first:pt-0 last:pb-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryThumb, { story: st })
		}, st.id))
	});
}
function CompactLayout({ stories, numbered }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "divide-y divide-neutral-100",
		children: stories.map((st, i) => {
			const img = storyImg(st);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group flex items-start gap-3 py-2.5 no-underline first:pt-0 last:pb-0",
				children: [
					numbered ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-7 shrink-0 font-serif text-2xl font-bold leading-none text-rose-200",
						children: i + 1
					}) : null,
					img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: img,
						alt: "",
						className: "h-14 w-20 shrink-0 rounded-lg object-cover sm:h-16 sm:w-24",
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-serif font-bold text-neutral-400 sm:h-16 sm:w-24",
						children: (st.title || "·").slice(0, 1)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2 group-hover:text-rose-800",
							children: st.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block text-[10px] font-medium uppercase tracking-wide text-neutral-500",
							children: [categoryLabel(st.category), st.publishedAt || st.publishedOn ? ` · ${relativeTime(st.publishedAt || st.publishedOn)}` : ""]
						})]
					})
				]
			}) }, st.id);
		})
	});
}
function StoryThumb({ story, thumbSide = "right" }) {
	const img = storyImg(story);
	const thumb = img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: img,
		alt: "",
		className: "h-16 w-24 shrink-0 rounded-lg object-cover sm:h-[72px] sm:w-28",
		loading: "lazy"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-neutral-100 to-neutral-200 text-base font-serif font-bold text-neutral-400 sm:h-[72px] sm:w-28",
		children: (story.title || "·").slice(0, 1)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group flex gap-3 no-underline",
		children: [
			thumbSide === "left" ? thumb : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-800",
						children: story.title
					}),
					story.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-neutral-500 line-clamp-2",
						children: story.dek
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-500",
						children: categoryLabel(story.category)
					})
				]
			}),
			thumbSide === "right" ? thumb : null
		]
	});
}
//#endregion
//#region src/components/home-recipes-strip.tsx
/**
* Homepage recipe strip — yummy recipe cards pulled live from the kitchen.
* Round-robin rotation happens on the server; renders nothing when empty.
*/
function HomeRecipesStrip() {
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getHomeRecipesFn().then((rows) => {
			if (!cancelled && Array.isArray(rows)) setItems(rows);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, []);
	if (!items.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "home-recipes-title",
		className: "mb-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap items-end justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-bold uppercase tracking-[0.2em] text-orange-700",
				children: "Ledgerline kitchen"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "home-recipes-title",
				className: "font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl",
				children: "Yummy recipes to cook today"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/recipes",
				className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
				children: "All recipes →"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4",
			children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: r.slug },
				className: "group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative aspect-[4/3] overflow-hidden bg-amber-50",
					children: [r.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
						src: r.imageUrl,
						alt: `${r.title} — recipe photo`,
						width: 480,
						height: 360,
						className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 via-orange-100 to-rose-200 font-serif text-4xl font-bold text-orange-500/80",
						children: (r.title || "·").slice(0, 1)
					}), r.totalTimeMin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-orange-900 shadow-sm",
						children: [
							"⏱ ",
							r.totalTimeMin,
							" min"
						]
					}) : null]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 sm:p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-semibold uppercase tracking-wide text-orange-800/70",
							children: [r.difficulty, r.cuisine || r.course].filter(Boolean).join(" · ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-serif text-[15px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900",
							children: r.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-[11px] font-medium text-slate-400",
							children: [r.authorName, r.likes ? ` · ♥ ${r.likes}` : ""]
						})
					]
				})]
			}, r.id))
		})]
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
/** 50+ discovery headings used across the homepage */
var DISCOVERY_TITLES = {
	mostRead: "Most Read",
	mostShared: "Most Shared",
	trendingNow: "Trending Now",
	breaking: "Breaking Stories",
	topToday: "Top Stories Today",
	latest: "Latest Headlines",
	bigStories: "The Big Stories",
	talkingAbout: "Stories Everyone Is Talking About",
	mustReads: "Today's Must-Reads",
	developing: "Developing Stories",
	missed: "You May Have Missed",
	worthTime: "Worth Your Time",
	beforeYouGo: "Read Before You Go",
	behind: "The Stories Behind the Headlines",
	needToKnow: "What You Need to Know",
	biggerPicture: "The Bigger Picture",
	beyond: "Beyond the Headlines",
	icymi: "In Case You Missed It",
	readersLoving: "Readers Are Loving",
	dontMiss: "Don't Miss These Stories",
	exclusive: "Exclusive Reports",
	investigations: "Special Investigations",
	untold: "Untold Stories",
	inside: "Inside the Story",
	fullPicture: "The Full Picture",
	hidden: "Hidden Truths",
	voices: "Voices That Matter",
	human: "The Human Story",
	spotlight: "Under the Spotlight",
	deserve: "Stories That Deserve Attention",
	discussed: "Most Discussed",
	commented: "Most Commented",
	reacted: "Most Reacted To",
	community: "Community Spotlight",
	peoplesChoice: "People's Choice",
	aroundYou: "Around Your Community",
	localVoices: "Voices From Your Area",
	conversations: "Conversations That Matter",
	readersSaying: "What Readers Are Saying",
	pulse: "The Community Pulse",
	entertainment: "Entertainment Buzz",
	hotEnt: "What's Hot in Entertainment",
	celebrity: "Celebrity Watch",
	inspiring: "Inspiring Lives",
	goodNews: "Good News Today",
	difference: "People Making a Difference",
	lifeChanging: "Life-Changing Stories",
	weekend: "Weekend Reads",
	smile: "Stories to Make You Smile",
	share: "Something Worth Sharing",
	discoveries: "Amazing Discoveries",
	positive: "The Positive Side",
	culture: "Culture and Lifestyle",
	food: "Food Worth Exploring",
	inspire: "Stories That Inspire",
	business: "Business Spotlight",
	money: "Money and Markets",
	opportunities: "Opportunities You Shouldn't Miss",
	career: "Career Moves",
	jobs: "Jobs You Should Know About",
	entrepreneurs: "Entrepreneurs to Watch",
	innovation: "The Innovation Corner",
	futureTech: "Future of Technology",
	oppsAround: "Opportunities Around You",
	success: "Success Stories"
};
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
function scoreStory(s) {
	const a = s;
	return (a.views || 0) + (a.likes || 0) * 3 + (a.shares || 0) * 5 + (a.comments || 0) * 4;
}
function take(list, n, offset = 0) {
	return list.slice(offset, offset + n);
}
function filterCat(list, ...slugs) {
	const set = new Set(slugs.map((s) => s.toLowerCase()));
	return list.filter((s) => set.has(String(s.category || "").toLowerCase()));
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
	const unique = (0, import_react.useMemo)(() => {
		const allStories = [
			...data.highlights ?? [],
			...data.lead ? [data.lead] : [],
			...data.trending ?? [],
			...data.forYou ?? [],
			...data.stories ?? []
		];
		const seen = /* @__PURE__ */ new Set();
		return allStories.filter((s) => {
			if (!s?.id || seen.has(s.id)) return false;
			seen.add(s.id);
			return true;
		});
	}, [data]);
	const ranked = (0, import_react.useMemo)(() => [...unique].sort((a, b) => scoreStory(b) - scoreStory(a)), [unique]);
	const shared = (0, import_react.useMemo)(() => [...unique].sort((a, b) => (b.shares || 0) * 10 + (b.likes || 0) - ((a.shares || 0) * 10 + (a.likes || 0))), [unique]);
	const discussed = (0, import_react.useMemo)(() => [...unique].sort((a, b) => (b.comments || 0) - (a.comments || 0)), [unique]);
	const lead = unique[0];
	const sideStack = unique.slice(1, 5);
	const liveRail = data.trending?.length ? data.trending.slice(0, 6) : ranked.slice(0, 6);
	const siteName = data?.chrome?.siteName || "LedgerlinePress";
	const today = data?.today || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const pools = {
		mostRead: take(ranked, 8),
		mostShared: take(shared, 6),
		trending: take(liveRail.length ? liveRail : ranked, 6),
		mustReads: take(unique, 6, 1),
		talking: take(ranked, 5, 2),
		missed: take(unique, 6, 8),
		worth: take(unique, 4, 10),
		exclusive: take(unique, 4, 3),
		investigations: take(unique, 4, 12),
		human: take(unique, 4, 14),
		discussed: take(discussed, 6),
		community: take(unique, 5, 6),
		entertainment: take(filterCat(unique, "entertainment", "culture", "lifestyle"), 6),
		business: take(filterCat(unique, "business", "technology", "economy"), 6),
		sport: take(filterCat(unique, "sport", "sports", "football"), 4),
		goodNews: take(unique, 4, 16),
		inspire: take(unique, 4, 18),
		weekend: take(unique, 6, 5),
		topGrid: take(unique, 8, 4),
		developing: take(unique, 5, 2),
		behind: take(unique, 4, 9),
		culture: take(filterCat(unique, "culture", "food", "health"), 4),
		innovation: take(filterCat(unique, "technology", "science", "innovation"), 4),
		rest: take(unique, 12, 20)
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		today,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ll-home-premium bg-[#f7f5f2] text-[#0a0a0a]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-neutral-200 bg-[#0b1220] text-white",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-3 py-2.5 sm:px-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-sm bg-rose-600 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest",
								children: "Live"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "truncate text-xs font-medium text-white/85 sm:text-sm",
								children: [siteName, " · Independent reporting · Updated continuously"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "shrink-0 text-[11px] font-medium text-white/70",
							children: today
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur",
					"aria-label": "Sections",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex max-w-[1400px] items-center gap-0 overflow-x-auto px-2 sm:px-4 [scrollbar-width:none]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "shrink-0 border-b-[3px] border-rose-700 px-3 py-2.5 text-[12px] font-bold text-[#0a0a0a]",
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
								to: "/hope",
								className: "shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-rose-700 hover:text-rose-900",
								children: "Hope"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/events",
								className: "shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-indigo-700 hover:text-indigo-900",
								children: "Events"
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
					className: "mx-auto max-w-[1400px] px-3 pt-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
					placement: "home_sponsored",
					limit: 3,
					title: "Sponsored & promoted",
					className: "mx-auto max-w-[1400px] px-3 pt-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
					placement: "home_featured",
					limit: 2,
					title: "Featured placements",
					className: "mx-auto max-w-[1400px] px-3 pt-2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-[1400px] px-3 pt-3 sm:px-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveScoresStrip, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-[1400px] px-3 py-5 sm:px-5 lg:py-7",
					children: lead ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 lg:grid-cols-12 lg:gap-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
								className: "order-2 space-y-6 lg:order-1 lg:col-span-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.trendingNow,
										href: "/discover",
										linkLabel: "Explore",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RankedList, {
											stories: pools.trending,
											accent: "rose"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.developing,
										href: "/headlines",
										linkLabel: "View all",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompactList, { stories: pools.developing })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.community,
										href: "/hope",
										linkLabel: "Hope Stories",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompactList, { stories: pools.community })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickLinks, {})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "order-1 space-y-8 lg:order-2 lg:col-span-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										"aria-labelledby": "lead-heading",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700",
											children: DISCOVERY_TITLES.bigStories
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadHero, { story: lead })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid gap-4 sm:grid-cols-2",
										children: sideStack.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MidCard, { story }, story.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.mustReads,
										href: "/discover",
										linkLabel: "View all",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid gap-3 sm:grid-cols-2",
											children: pools.mustReads.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HorizontalCard, { story }, story.id))
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
								className: "order-3 space-y-6 lg:col-span-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.mostRead,
										href: "/discover",
										linkLabel: "View all",
										dark: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RankedList, {
											stories: pools.mostRead,
											numbered: true
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.mostShared,
										href: "/discover",
										linkLabel: "Explore",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompactList, { stories: pools.mostShared })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
										title: DISCOVERY_TITLES.jobs,
										body: "Open roles, career moves and opportunities near you.",
										href: "/jobs",
										cta: "Browse jobs",
										tone: "slate"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
										title: DISCOVERY_TITLES.opportunities,
										body: "Events, tenders and community openings.",
										href: "/events",
										cta: "See events",
										tone: "indigo"
									})
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyHome, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex flex-wrap items-end justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500",
							children: "Curated for you"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold text-[#0a0a0a]",
							children: "Discover more"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/discover",
							className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
							children: "Open Discover →"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "mx-auto max-w-6xl px-4 py-8 sm:px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-6 p-6 sm:grid-cols-[1.2fr_1fr] sm:p-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300",
										children: "Career tools"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-2 font-serif text-3xl tracking-tight",
										children: "Professional CV builder"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-white/75",
										children: "Executive, sales, and HR-style templates. Preview free. Download a clean, print-ready CV after payment — M-Pesa, bank, PayPal or USDT."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "/services/cv-builder",
										className: "mt-5 inline-flex rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-amber-300",
										children: "Build your CV"
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "grid gap-2 text-sm text-white/80 sm:content-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-lg border border-white/15 bg-white/5 px-3 py-2",
											children: "Executive Navy — leadership layouts"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-lg border border-white/15 bg-white/5 px-3 py-2",
											children: "Sales & Growth — achievement-focused"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-lg border border-white/15 bg-white/5 px-3 py-2",
											children: "HR Classic — compliance & people roles"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-lg border border-white/15 bg-white/5 px-3 py-2",
											children: "Modern Clean — universal professional"
										})
									]
								})]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomepageEditorialSections, { limitSections: 40 })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, {
					soft: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
								title: DISCOVERY_TITLES.career,
								body: "Guides and moves for your next role.",
								href: "/careers",
								cta: "Careers",
								tone: "emerald"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
								title: DISCOVERY_TITLES.jobs,
								body: "Fresh openings on the jobs board.",
								href: "/jobs",
								cta: "Jobs board",
								tone: "slate"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
								title: DISCOVERY_TITLES.entrepreneurs,
								body: "Founders and builders to watch.",
								href: "/directory",
								cta: "BizConnect",
								tone: "sky"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
								title: DISCOVERY_TITLES.futureTech,
								body: "Technology shaping tomorrow.",
								href: "/section/$category",
								params: { category: "technology" },
								cta: "Tech",
								tone: "violet"
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeRecipesStrip, {}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
						title: "For you across Ledgerline",
						href: "/discover",
						linkLabel: "Open Discover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrossDiscoveryRail, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairHomeFeed, {
							stories: unique,
							sponsored: data.sponsored || [],
							jobsEnabled: true,
							limit: 48,
							adsEnabled: true
						})
					})
				] }),
				pools.rest.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, {
					soft: true,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
						title: DISCOVERY_TITLES.icymi,
						href: "/discover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: pools.rest.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MidCard, { story }, story.id))
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-neutral-200 bg-white py-10 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-neutral-500",
						children: "Keep exploring"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap justify-center gap-2",
						children: [
							{
								to: "/discover",
								label: "Discover"
							},
							{
								to: "/hope",
								label: "Hope Stories"
							},
							{
								to: "/events",
								label: "Events"
							},
							{
								to: "/jobs",
								label: "Jobs"
							},
							{
								to: "/entertainment",
								label: "Entertainment"
							},
							{
								to: "/directory",
								label: "BizConnect"
							}
						].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							className: "rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 no-underline hover:border-rose-400 hover:text-rose-800",
							children: l.label
						}, l.to))
					})]
				})
			]
		})
	});
}
function Band({ children, soft }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: soft ? "border-t border-neutral-200/80 bg-[#f3f0eb]" : "border-t border-neutral-200 bg-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-[1400px] px-3 py-8 sm:px-5 lg:py-10",
			children
		})
	});
}
function SectionHeader({ title, href, linkLabel = "View all", params }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex flex-wrap items-end justify-between gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl",
			children: title
		}), href ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: href,
			params,
			className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
			children: [linkLabel, " →"]
		}) : null]
	});
}
function SectionBlock({ title, href, linkLabel = "View all", params, children, dark }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: dark ? "overflow-hidden rounded-2xl border border-neutral-800 bg-[#0b1220] text-white shadow-sm" : "overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: dark ? "flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3" : "flex items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-[12px] font-bold uppercase tracking-[0.12em] " + (dark ? "text-white" : "text-[#0a0a0a]"),
				children: title
			}), href ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: href,
				params,
				className: "text-[11px] font-semibold no-underline " + (dark ? "text-rose-300 hover:text-white" : "text-rose-700 hover:underline"),
				children: [linkLabel, " →"]
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-3 sm:p-4",
			children
		})]
	});
}
function QuickLinks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-500",
			children: "Explore the platform"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 grid grid-cols-2 gap-2",
			children: [
				{
					to: "/hope",
					label: "Hope Stories"
				},
				{
					to: "/events",
					label: "Events"
				},
				{
					to: "/jobs",
					label: "Jobs"
				},
				{
					to: "/entertainment",
					label: "Entertainment"
				},
				{
					to: "/directory",
					label: "BizConnect"
				},
				{
					to: "/classifieds",
					label: "SokoHub"
				},
				{
					to: "/heartbridge",
					label: "HeartBridge"
				},
				{
					to: "/polls",
					label: "Polls"
				}
			].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: l.to,
				className: "block rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-2 text-center text-[11px] font-semibold text-neutral-800 no-underline hover:border-rose-300 hover:bg-rose-50",
				children: l.label
			}) }, l.to))
		})]
	});
}
function ModulePromo({ title, body, href, cta, tone, params }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: href,
		params,
		className: `block overflow-hidden rounded-2xl bg-gradient-to-br ${{
			slate: "from-slate-900 to-slate-700",
			indigo: "from-indigo-900 to-indigo-700",
			emerald: "from-emerald-900 to-emerald-700",
			sky: "from-sky-900 to-sky-700",
			violet: "from-violet-900 to-violet-700"
		}[tone]} p-4 text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] font-bold uppercase tracking-wider text-white/80",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm font-semibold leading-snug",
				children: body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "mt-3 inline-block text-xs font-bold text-white/95",
				children: [cta, " →"]
			})
		]
	});
}
function EmptyHome() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-serif text-2xl font-bold text-neutral-800",
				children: "Stories are loading"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-neutral-500",
				children: "Check back shortly for the latest from the desk."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/discover",
				className: "mt-4 inline-block text-sm font-semibold text-rose-700 underline",
				children: "Open Discover"
			})
		]
	});
}
function LeadHero({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group block no-underline",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-hidden rounded-2xl bg-neutral-200 shadow-md ring-1 ring-black/5",
			children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
				src: img,
				alt: "",
				className: "aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 font-serif text-4xl font-bold text-neutral-400",
				children: (story.title || "L").slice(0, 1)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-bold uppercase tracking-wide text-rose-700",
					children: categoryLabel(story.category)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-serif text-2xl font-bold leading-[1.15] tracking-tight text-[#0a0a0a] group-hover:text-rose-900 sm:text-3xl lg:text-[2.15rem]",
					children: story.title
				}),
				dekOf(story) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-600 line-clamp-3",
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
function MidCard({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group block no-underline",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-black/5",
				children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
					src: img,
					alt: "",
					className: "aspect-[16/10] w-full object-cover transition duration-400 group-hover:scale-[1.03]"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-semibold text-neutral-400",
					children: (story.title || "·").slice(0, 1)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[10px] font-bold uppercase tracking-wide text-rose-700",
				children: categoryLabel(story.category)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-0.5 text-[15px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900",
				children: story.title
			}),
			dekOf(story) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs leading-relaxed text-neutral-600 line-clamp-2",
				children: dekOf(story)
			}) : null
		]
	});
}
function HorizontalCard({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group flex gap-3 rounded-xl border border-neutral-100 bg-white p-2 no-underline shadow-sm transition hover:border-rose-200 hover:shadow-md",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-neutral-100",
			children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
				src: img,
				alt: "",
				className: "h-full w-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-full items-center justify-center text-xs text-neutral-400",
				children: (story.title || "·").slice(0, 1)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1 py-0.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-bold uppercase tracking-wide text-rose-700",
				children: categoryLabel(story.category)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-0.5 text-[13px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900",
				children: story.title
			})]
		})]
	});
}
function RankedList({ stories, numbered, accent = "rose" }) {
	if (!stories.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "divide-y divide-neutral-100",
		children: stories.map((story, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: story.slug },
			className: "flex gap-3 py-2.5 no-underline transition first:pt-0 last:pb-0 hover:opacity-90",
			children: [numbered ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-7 shrink-0 font-serif text-2xl font-bold leading-none " + (accent === "rose" ? "text-rose-200" : "text-neutral-300"),
				children: i + 1
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-[13px] font-semibold leading-snug text-inherit line-clamp-2 group-hover:underline",
					children: story.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mt-1 block text-[10px] font-medium uppercase tracking-wide text-neutral-500",
					children: [categoryLabel(story.category), story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""]
				})]
			})]
		}) }, story.id))
	});
}
function CompactList({ stories }) {
	if (!stories.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-0 divide-y divide-neutral-100",
		children: stories.map((story) => {
			const img = storyImage(story);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: story.slug },
				className: "group flex gap-3 py-2.5 no-underline first:pt-0 last:pb-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2 group-hover:text-rose-800",
						children: story.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[10px] font-medium uppercase tracking-wide text-neutral-500",
						children: categoryLabel(story.category)
					})]
				}), img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-14 w-20 shrink-0 overflow-hidden rounded-md bg-neutral-100",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
						src: img,
						alt: "",
						className: "h-full w-full object-cover"
					})
				}) : null]
			}) }, story.id);
		})
	});
}
//#endregion
export { Home as component };

//# sourceMappingURL=routes-Ln9phX8t.js.map
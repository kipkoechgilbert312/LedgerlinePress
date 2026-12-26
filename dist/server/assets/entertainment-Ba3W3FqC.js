import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, o as inputClass } from "./ui-DouVoCoB.js";
import { an as toggleEntertainmentLikeFn, en as listEntertainmentPostsFn, in as shareEntertainmentPostFn } from "./api-functions-B-o5bB8W.js";
import { t as DistributionPlacement } from "./distribution-placement-eABPSCn9.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
import { n as T } from "./site-copy-5g5Dh7MV.js";
import { t as RequireAuthButton } from "./require-auth-action-B7341EY0.js";
//#region src/routes/entertainment/index.tsx?tsr-split=component
/**
* Ledgerline Entertainment — public feed only.
* Upload, creator tools and earnings live in /entertainment/dashboard.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SORTS = [
	{
		id: "trending",
		label: "Trending"
	},
	{
		id: "latest",
		label: "Latest"
	},
	{
		id: "discussed",
		label: "Most discussed"
	}
];
var DEFAULT_CATS = [
	{
		id: "",
		label: "All"
	},
	{
		id: "memes",
		label: "Memes"
	},
	{
		id: "comedy-videos",
		label: "Comedy videos"
	},
	{
		id: "funny-pictures",
		label: "Funny pictures"
	},
	{
		id: "viral-videos",
		label: "Viral videos"
	},
	{
		id: "jokes",
		label: "Jokes"
	},
	{
		id: "celebrity",
		label: "Celebrity"
	},
	{
		id: "african",
		label: "African"
	},
	{
		id: "kenya",
		label: "Kenya"
	}
];
function EntertainmentHome() {
	const [posts, setPosts] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)(DEFAULT_CATS);
	const [category, setCategory] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)("trending");
	const [q, setQ] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	async function load() {
		setLoading(true);
		try {
			const res = await listEntertainmentPostsFn({ data: {
				category: category || void 0,
				sort,
				q: q || void 0,
				limit: 36
			} });
			setPosts(Array.isArray(res?.posts) ? res.posts : []);
			if (Array.isArray(res?.categories) && res.categories.length) setCategories([{
				id: "",
				label: "All"
			}, ...res.categories.map((c) => ({
				id: c.id || c.slug || c,
				label: c.label || c.name || String(c.id || c)
			}))]);
		} catch {
			setPosts([]);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [category, sort]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative overflow-hidden bg-[#1a1025] text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-35",
				style: {
					backgroundImage: "url(https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80)",
					backgroundSize: "cover",
					backgroundPosition: "center"
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-[#1a1025] via-[#1a1025]/92 to-[#1a1025]/40" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto max-w-6xl px-4 py-12 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-violet-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_entertainment" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-3 max-w-xl font-serif text-3xl font-semibold sm:text-4xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_memes_comedy_viral_moments" }), " "]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 max-w-lg text-sm text-violet-50/90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_discover_funny_pictures_jokes_and_videos" }), " "]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#feed",
								className: "rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white no-underline",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_browse_feed" }), " "]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/entertainment/dashboard",
								className: "rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_creator_studio" }), " "]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/register/entertainment",
								className: "rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_become_a_creator" }), " "]
							})
						]
					})
				]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#0b0b12] text-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-6 sm:py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "entertainment",
					className: "mb-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
					placement: "entertainment_feed",
					limit: 2,
					className: "mb-6"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: SORTS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSort(s.id),
						className: "rounded-full px-3 py-1.5 text-xs font-semibold transition " + (sort === s.id ? "bg-white text-violet-950" : "border border-white/20 text-violet-50 hover:bg-white/10"),
						children: s.label
					}, s.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setCategory(c.id),
						className: "rounded-full px-3 py-1.5 text-xs font-semibold transition " + (category === c.id ? "bg-fuchsia-500 text-white" : "bg-white/10 text-violet-100 hover:bg-white/15"),
						children: c.label
					}, c.id || "all"))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " flex-1 border-white/15 bg-white/10 text-white placeholder:text-violet-200/50",
						placeholder: "Search memes, hashtags, creators…",
						value: q,
						onChange: (e) => setQ(e.target.value),
						onKeyDown: (e) => e.key === "Enter" && void load()
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rounded-xl bg-fuchsia-500 px-4 py-2 text-sm font-semibold text-white",
						onClick: () => void load(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_search" }), " "]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-white sm:text-3xl",
						children: sort === "trending" ? "Trending now" : sort === "discussed" ? "Most discussed" : "Latest"
					}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							1,
							2,
							3,
							4,
							5,
							6
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-white/5" }, i))
					}) : posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 rounded-3xl border border-dashed border-white/15 bg-white/5 px-6 py-16 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif text-2xl text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_no_published_updates" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-violet-200/75",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_new_memes_jokes_and_clips_will_appear_he" }), " "]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: posts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostCard, {
							post: p,
							onRefresh: load
						}, p.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "entertainment_bottom",
					className: "mt-10"
				})
			]
		})
	})] });
}
function PostCard({ post, onRefresh }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/entertainment/$id",
			params: { id: post.id },
			className: "block aspect-square overflow-hidden bg-black/40",
			children: post.mediaType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
				src: post.mediaUrl,
				className: "h-full w-full object-cover",
				muted: true,
				playsInline: true,
				preload: "metadata"
			}) : post.mediaUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: post.mediaUrl,
				alt: "",
				className: "h-full w-full object-cover",
				loading: "lazy"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-full items-center justify-center p-4 text-center text-sm text-violet-200",
				children: post.caption
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-1",
					children: [
						post.isSponsored ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_sponsored" })
						}) : null,
						post.isFeatured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-fuchsia-200",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_featured" })
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-200",
							children: post.category
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/entertainment/$id",
					params: { id: post.id },
					className: "mt-2 block font-semibold text-white no-underline hover:text-fuchsia-200",
					children: post.title || "Untitled"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 line-clamp-2 text-xs text-violet-200/80",
					children: post.caption
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-[11px] text-violet-300/70",
					children: [
						post.authorName,
						" · ",
						post.views,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_views" }),
						" ",
						post.likes,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_likes" }),
						" "
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RequireAuthButton, {
							className: btnLine + " border-white/20 text-xs text-white",
							onClick: async () => {
								try {
									await toggleEntertainmentLikeFn({ data: { postId: post.id } });
									onRefresh();
								} catch {}
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_like" }), " "]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RequireAuthButton, {
							className: btnLine + " border-white/20 text-xs text-white",
							onClick: async () => {
								try {
									await shareEntertainmentPostFn({ data: { postId: post.id } });
									const url = `${typeof window !== "undefined" ? window.location.origin : ""}/entertainment/${post.id}`;
									await navigator.clipboard?.writeText(url);
								} catch {}
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_share" }), " "]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/entertainment/$id",
							params: { id: post.id },
							className: "ml-auto text-xs font-semibold text-fuchsia-300 no-underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "entertainmentindex_open" }), " "]
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { EntertainmentHome as component };

//# sourceMappingURL=entertainment-Ba3W3FqC.js.map
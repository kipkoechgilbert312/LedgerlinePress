import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as hopeSettingsFn, o as listHopeStoriesFn } from "./hope-stories-function-CjJAd0h7.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
import { t as PageAd } from "./page-ad-ZNNy98KN.js";
import { n as HopeNav, t as HopeFooter } from "./hope-chrome-CEH-MO88.js";
//#region src/routes/hope.tsx?tsr-split=component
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
function excerpt(body, lines = 2) {
	const plain = String(body || "").replace(/[#*_`>/\\-]/g, " ").replace(/\s+/g, " ").trim();
	const words = plain.split(" ");
	const max = lines === 2 ? 28 : 40;
	return words.length > max ? words.slice(0, max).join(" ") + "…" : plain;
}
function readMinutes(body) {
	const words = String(body || "").split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 180));
}
function HopeStoriesPage() {
	const { user } = useCurrentUserState();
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
	async function load() {
		setLoading(true);
		setError("");
		try {
			const [s, feed] = await Promise.all([hopeSettingsFn().catch(() => null), listHopeStoriesFn({ data: {
				limit: 48,
				category: category && category !== "All" ? category : void 0
			} }).catch(() => ({ stories: [] }))]);
			if (s) setSettings({
				enabled: s.enabled !== false,
				pageTitle: s.pageTitle || "Hope stories",
				pageSubtitle: s.pageSubtitle || "Good news from our contributors.",
				categories: Array.isArray(s.categories) ? s.categories : void 0
			});
			else setSettings({
				enabled: true,
				pageTitle: "Hope stories",
				pageSubtitle: "Good news from our contributors."
			});
			const list = Array.isArray(feed?.stories) ? feed.stories : [];
			setStories(list);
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
	if (settings && settings.enabled === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold text-slate-900",
				children: "Hope Stories"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-slate-500",
				children: "This section is currently unavailable."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-6 inline-block font-medium text-rose-700 underline",
				children: "Back home"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-[#f7f5f3] text-slate-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "border-b border-slate-200/80 bg-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-[0.28em] text-rose-600",
							children: "Hope"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl",
							children: settings?.pageTitle || "Hope stories"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 max-w-2xl text-base leading-relaxed text-slate-500",
							children: settings?.pageSubtitle || "Good news from our contributors."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hope/new",
								className: "inline-flex items-center rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-rose-500",
								children: "Share a story"
							}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hope/dashboard",
								className: "inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-50",
								children: "Contributor studio"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login/hope",
								className: "inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-50",
								children: "Contributor sign in"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 [scrollbar-width:none]",
					children: categories.map((c) => {
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCategory(c),
							className: "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition " + (category === c || c === "All" && (!category || category === "All") ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"),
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
						className: "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800",
						children: [error, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ml-3 font-semibold underline",
							onClick: () => void load(),
							children: "Retry"
						})]
					}) : null,
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-80 animate-pulse rounded-2xl bg-white ring-1 ring-slate-100" }, i))
					}) : stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold text-slate-800",
							children: "No stories in this category yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-500",
							children: "Try another filter or check back soon."
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
						children: stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/hope/$id",
							params: { id: s.id },
							className: "group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80 no-underline transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(15,23,42,0.18)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-video overflow-hidden bg-slate-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: storyImage(s),
									alt: "",
									className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]",
									loading: "lazy"
								}), s.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-800 shadow-sm",
									children: s.category
								}) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-1 flex-col p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[15px] font-semibold leading-snug tracking-tight text-slate-900 line-clamp-2",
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
													children: "Verified"
												}) : null]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-400",
												children: [
													"Contributor · ",
													readMinutes(s.body),
													" min read"
												]
											})]
										})]
									})
								]
							})]
						}, s.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeFooter, {})
		]
	});
}
var SplitComponent = routeParent(HopeStoriesPage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=hope-Di0SwPF1.js.map
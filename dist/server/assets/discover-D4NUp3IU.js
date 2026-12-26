import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { It as getDiscoverFeedFn, zt as trackDiscoveryEventFn } from "./api-functions-B-o5bB8W.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
import { n as T } from "./site-copy-5g5Dh7MV.js";
//#region src/routes/discover.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SORTS = [
	{
		id: "for_you",
		label: "For you"
	},
	{
		id: "latest",
		label: "Latest"
	},
	{
		id: "trending",
		label: "Trending"
	},
	{
		id: "discussed",
		label: "Most discussed"
	},
	{
		id: "recommended",
		label: "Recommended"
	}
];
var KIND_BADGE = {
	article: "News",
	job: "Job",
	entertainment: "Fun",
	meme: "Meme",
	joke: "Joke",
	community: "Community",
	ad: "Sponsored",
	event: "Event"
};
function DiscoverPage() {
	const [sort, setSort] = (0, import_react.useState)("for_you");
	const [items, setItems] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		setLoading(true);
		getDiscoverFeedFn({ data: {
			sort,
			limit: 24
		} }).then((r) => setItems(Array.isArray(r?.items) ? r.items : [])).catch(() => setItems([])).finally(() => setLoading(false));
	}, [sort]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mx-auto mb-6 max-w-6xl rounded-3xl border-b-8 border-amber-400 bg-slate-950 p-7 text-white sm:p-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-serif text-4xl font-bold",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_title" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 max-w-xl text-white/80",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_text" })
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "discover",
				className: "mb-4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wider text-claret",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_discovery" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-3xl text-ink sm:text-4xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_discover" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 max-w-2xl text-sm text-mute",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_news_jobs_memes_entertainment_and_commun" }), " "]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6 flex flex-wrap gap-2",
				children: SORTS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSort(s.id),
					className: "rounded-full px-3.5 py-1.5 text-xs font-semibold transition " + (sort === s.id ? "bg-slate-900 text-white" : "border border-line bg-card text-ink hover:border-claret"),
					children: s.label
				}, s.id))
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ll-mosaic grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: [
					1,
					2,
					3,
					4,
					5,
					6
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-56 animate-pulse rounded-2xl bg-neutral-100" }, i))
			}) : !items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-dashed border-line bg-card px-6 py-16 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-xl text-ink",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_nothing_to_discover_yet" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mute",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_publish_stories_jobs_or_entertainment_th" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "mt-4 inline-block text-sm font-semibold text-claret",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "discover_back_to_home" }), " "]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ll-mosaic grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoverCard, { item }, item.id))
			})
		]
	})] });
}
function DiscoverCard({ item }) {
	const badge = KIND_BADGE[item.kind] || item.kind;
	const isExternal = String(item.href || "").startsWith("http");
	function trackClick() {
		trackDiscoveryEventFn({ data: {
			contentKey: item.id,
			placement: "discover_feed",
			eventType: "click"
		} }).catch(() => null);
	}
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aspect-[16/10] overflow-hidden bg-neutral-100",
		children: item.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: item.imageUrl,
			alt: "",
			className: "h-full w-full object-cover",
			loading: "lazy"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-sm font-semibold text-slate-500",
			children: badge
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase " + (item.sponsored ? "bg-neutral-200 text-neutral-800" : "bg-claret/10 text-claret"),
				children: item.sponsored ? "Sponsored" : badge
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 text-[15px] font-semibold leading-snug text-ink line-clamp-3",
				children: item.title
			}),
			item.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-xs text-mute line-clamp-2",
				children: item.excerpt
			}) : null,
			item.authorName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[11px] text-mute",
				children: item.authorName
			}) : null
		]
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: "overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-md",
		children: isExternal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: item.href,
			target: "_blank",
			rel: "noopener noreferrer sponsored",
			className: "block no-underline",
			onClick: trackClick,
			children: inner
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: item.href || "/",
			className: "block no-underline",
			onClick: trackClick,
			children: inner
		})
	});
}
//#endregion
export { DiscoverPage as component };

//# sourceMappingURL=discover-D4NUp3IU.js.map
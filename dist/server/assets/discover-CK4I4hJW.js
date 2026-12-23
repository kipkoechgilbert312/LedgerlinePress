import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { Ct as getDiscoverFeedFn, Et as trackDiscoveryEventFn } from "./api-functions-Bm_HFQTF.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
import { t as PageAd } from "./page-ad-BjVzhbou.js";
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						children: "Discovery"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-3xl text-ink sm:text-4xl",
						children: "Discover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-2xl text-sm text-mute",
						children: "News, jobs, memes, entertainment and community — mixed intelligently so you can move across the whole platform."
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
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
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
						children: "Nothing to discover yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mute",
						children: "Publish stories, jobs or entertainment — they will appear here automatically."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "mt-4 inline-block text-sm font-semibold text-claret",
						children: "Back to home →"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoverCard, { item }, item.id))
			})
		]
	}) });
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

//# sourceMappingURL=discover-CK4I4hJW.js.map
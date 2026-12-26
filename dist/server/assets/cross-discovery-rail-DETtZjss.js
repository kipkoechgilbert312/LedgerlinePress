import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { Ft as getCrossRecommendationsFn, zt as trackDiscoveryEventFn } from "./api-functions-B-o5bB8W.js";
//#region src/components/cross-discovery-rail.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function viewerKey() {
	try {
		let k = sessionStorage.getItem("ll-dist-viewer");
		if (!k) {
			k = Math.random().toString(36).slice(2) + Date.now().toString(36);
			sessionStorage.setItem("ll-dist-viewer", k);
		}
		return k;
	} catch {
		return "anon";
	}
}
var KIND_STYLE = {
	article: {
		label: "News",
		className: "bg-claret/10 text-claret"
	},
	job: {
		label: "Job",
		className: "bg-teal-100 text-teal-900"
	},
	entertainment: {
		label: "Entertainment",
		className: "bg-fuchsia-100 text-fuchsia-900"
	},
	meme: {
		label: "Meme",
		className: "bg-violet-100 text-violet-900"
	},
	joke: {
		label: "Joke",
		className: "bg-amber-100 text-amber-900"
	},
	community: {
		label: "Community",
		className: "bg-sky-100 text-sky-900"
	},
	ad: {
		label: "Sponsored",
		className: "bg-neutral-200 text-neutral-800"
	},
	event: {
		label: "Event",
		className: "bg-orange-100 text-orange-900"
	},
	poll: {
		label: "Poll",
		className: "bg-indigo-100 text-indigo-900"
	}
};
function CrossDiscoveryRail({ placement = "home", kind, category, tags, title, excludeIds, limit = 8, heading = "Discover more", initialItems }) {
	const [items, setItems] = (0, import_react.useState)(initialItems || []);
	const [ready, setReady] = (0, import_react.useState)(Boolean(initialItems?.length));
	(0, import_react.useEffect)(() => {
		getCrossRecommendationsFn({ data: {
			placement,
			kind,
			category,
			tags,
			title,
			excludeIds,
			limit
		} }).then((r) => setItems(Array.isArray(r?.items) ? r.items : [])).catch(() => setItems([])).finally(() => setReady(true));
	}, [
		placement,
		kind,
		category,
		title,
		limit,
		JSON.stringify(tags),
		JSON.stringify(excludeIds)
	]);
	if (!ready || !items.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 border-t border-line pt-8",
		"aria-label": heading,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl text-ink sm:text-2xl",
				children: heading
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/discover",
				className: "text-xs font-semibold text-claret no-underline hover:underline",
				children: "Open Discover →"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "-mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-2 scrollbar-none",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-[80%] shrink-0 snap-start sm:w-[46%] lg:w-[28%]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoveryCard, {
					item,
					placement
				})
			}, item.id))
		})]
	});
}
function DiscoveryCard({ item, placement }) {
	const ref = (0, import_react.useRef)(null);
	const seen = (0, import_react.useRef)(false);
	const style = KIND_STYLE[item.kind] || KIND_STYLE.article;
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const io = new IntersectionObserver((entries) => {
			for (const e of entries) if (e.isIntersecting && e.intersectionRatio >= .4 && !seen.current) {
				seen.current = true;
				trackDiscoveryEventFn({ data: {
					contentKey: item.id,
					placement,
					eventType: "impression",
					viewerKey: viewerKey()
				} }).catch(() => null);
			}
		}, { threshold: .4 });
		io.observe(el);
		return () => io.disconnect();
	}, [item.id, placement]);
	const isExternal = String(item.href || "").startsWith("http");
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aspect-[16/10] w-full overflow-hidden bg-neutral-100",
		children: item.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: item.imageUrl,
			alt: "",
			className: "h-full w-full object-cover",
			loading: "lazy"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 px-3 text-center text-xs font-semibold text-neutral-500",
			children: style.label
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase " + style.className,
				children: item.sponsored ? "Sponsored" : style.label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-sm font-semibold leading-snug text-ink line-clamp-2",
				children: item.title
			}),
			item.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-mute line-clamp-2",
				children: item.excerpt
			}) : null
		]
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		ref,
		className: "overflow-hidden rounded-xl border border-line bg-card shadow-sm transition hover:shadow-md",
		children: isExternal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: item.href,
			target: "_blank",
			rel: "noopener noreferrer sponsored",
			className: "block no-underline",
			onClick: () => void trackDiscoveryEventFn({ data: {
				contentKey: item.id,
				placement,
				eventType: "click",
				viewerKey: viewerKey()
			} }).catch(() => null),
			children: body
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: item.href || "/",
			className: "block no-underline",
			onClick: () => void trackDiscoveryEventFn({ data: {
				contentKey: item.id,
				placement,
				eventType: "click",
				viewerKey: viewerKey()
			} }).catch(() => null),
			children: body
		})
	});
}
//#endregion
export { CrossDiscoveryRail as t };

//# sourceMappingURL=cross-discovery-rail-DETtZjss.js.map
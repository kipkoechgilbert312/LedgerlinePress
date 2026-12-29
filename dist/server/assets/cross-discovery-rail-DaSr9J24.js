import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { Ct as getCrossRecommendationsFn, Dt as trackDiscoveryEventFn } from "./api-functions-CFSt0ucL.js";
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
function CrossDiscoveryRail({ placement = "home", kind, category, tags, title, excludeIds, limit = 8, heading = "Discover more", initialItems, renderAction }) {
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
		className: heading ? "mt-10 border-t border-line pt-8" : "mt-4",
		"aria-label": heading || "For you",
		children: [
			heading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl font-bold text-ink",
					children: heading
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/discover",
					className: "text-xs font-semibold text-claret no-underline hover:underline",
					children: "Open Discover →"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:gap-4",
				children: items.slice(0, 3).map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: (i === 0 ? "col-span-2 " : "") + "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoveryCard, {
						item,
						placement,
						variant: i === 0 ? "hero" : "tile"
					}), renderAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute left-3 top-3 z-20",
						children: renderAction(item)
					}) : null]
				}, item.id))
			}),
			items.length > 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-3 text-white shadow-xl sm:p-5",
				children: items.slice(3, 6).map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 border-b border-white/10 py-3 last:border-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-7 shrink-0 text-center font-serif text-3xl font-black text-amber-300",
						children: i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoveryCard, {
							item,
							placement,
							variant: "row"
						}), renderAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute left-0 top-0 z-20",
							children: renderAction(item)
						}) : null]
					})]
				}, item.id))
			}) : null,
			items.length > 6 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3 sm:grid-cols-2",
				children: items.slice(6).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoveryCard, {
						item,
						placement,
						variant: "wide"
					}), renderAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute left-3 top-3 z-20",
						children: renderAction(item)
					}) : null]
				}, item.id))
			}) : null
		]
	});
}
function DiscoveryCard({ item, placement, variant }) {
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
	const badge = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide " + style.className,
		children: item.sponsored ? "Sponsored" : style.label
	});
	const picture = (cls) => item.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: item.imageUrl,
		alt: "",
		className: "object-cover " + cls,
		loading: variant === "hero" ? "eager" : "lazy"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block bg-gradient-to-br from-rose-500 via-orange-400 to-amber-300 " + cls });
	const body = variant === "hero" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "relative block min-h-[280px] sm:min-h-[380px]",
		children: [
			picture("absolute inset-0 h-full w-full"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "absolute inset-x-0 bottom-0 block p-5 text-white",
				children: [
					badge,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 block font-serif text-2xl font-bold leading-tight sm:text-4xl",
						children: item.title
					}),
					item.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 line-clamp-2 text-sm text-white/85",
						children: item.excerpt
					}) : null
				]
			})
		]
	}) : variant === "row" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex items-center gap-3 text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "min-w-0 flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-[10px] font-bold uppercase tracking-widest text-amber-300",
				children: item.sponsored ? "Sponsored" : style.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "line-clamp-2 font-semibold leading-snug",
				children: item.title
			})]
		}), picture("h-16 w-16 shrink-0 rounded-2xl")]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: variant === "wide" ? "flex gap-3 p-3" : "block",
		children: [picture(variant === "wide" ? "h-24 w-24 shrink-0 rounded-2xl" : "aspect-square w-full"), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "block min-w-0 " + (variant === "wide" ? "" : "p-3"),
			children: [badge, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1.5 line-clamp-3 font-serif text-[15px] font-bold leading-snug text-neutral-950",
				children: item.title
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		ref,
		className: variant === "row" ? "" : "h-full overflow-hidden rounded-3xl shadow-lg transition hover:-translate-y-0.5 " + (variant === "hero" ? "bg-slate-900" : "border border-neutral-200 bg-white"),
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

//# sourceMappingURL=cross-discovery-rail-DaSr9J24.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as resolvePlacementFeedFn, s as trackDistributionEventFn } from "./distribution-function-BZ6F_Vr8.js";
//#region src/components/distribution-placement.tsx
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
function DistributionPlacement({ placement, limit, className = "", title }) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		resolvePlacementFeedFn({ data: {
			placement,
			limit
		} }).then((r) => setItems(Array.isArray(r?.items) ? r.items : [])).catch(() => setItems([])).finally(() => setReady(true));
	}, [placement, limit]);
	if (!ready || items.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className,
		children: [title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500",
			children: title
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionCard, {
				item,
				placement
			}, item.id))
		})]
	});
}
function DistributionCard({ item, placement }) {
	const ref = (0, import_react.useRef)(null);
	const seen = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const io = new IntersectionObserver((entries) => {
			for (const e of entries) if (e.isIntersecting && e.intersectionRatio >= .5 && !seen.current) {
				seen.current = true;
				trackDistributionEventFn({ data: {
					placement,
					eventType: "impression",
					adId: item.kind === "ad" ? item.id : void 0,
					itemId: item.kind !== "ad" ? item.id : void 0,
					viewerKey: viewerKey()
				} }).catch(() => null);
			}
		}, { threshold: [.5] });
		io.observe(el);
		return () => io.disconnect();
	}, [
		item.id,
		item.kind,
		placement
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		ref,
		className: "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md",
		children: [item.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: item.href,
			target: "_blank",
			rel: "noopener noreferrer sponsored",
			className: "block aspect-[16/10] overflow-hidden bg-slate-100",
			onClick: () => {
				trackDistributionEventFn({ data: {
					placement,
					eventType: "click",
					adId: item.kind === "ad" ? item.id : void 0,
					itemId: item.kind !== "ad" ? item.id : void 0,
					viewerKey: viewerKey()
				} }).catch(() => null);
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: item.imageUrl,
				alt: "",
				className: "h-full w-full object-cover",
				loading: "lazy"
			})
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [item.sponsoredLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800",
						children: item.sponsoredLabel
					}) : null, item.advertiser ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-medium text-slate-500",
						children: item.advertiser
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: item.href,
					target: "_blank",
					rel: "noopener noreferrer sponsored",
					className: "mt-1 block font-semibold text-slate-900 no-underline hover:text-claret",
					onClick: () => {
						trackDistributionEventFn({ data: {
							placement,
							eventType: "click",
							adId: item.kind === "ad" ? item.id : void 0,
							itemId: item.kind !== "ad" ? item.id : void 0,
							viewerKey: viewerKey()
						} }).catch(() => null);
					},
					children: item.title
				}),
				item.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 line-clamp-2 text-sm text-slate-600",
					children: item.description
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: item.href,
					target: "_blank",
					rel: "noopener noreferrer sponsored",
					className: "mt-3 inline-flex rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white no-underline",
					children: item.cta || "Learn more"
				})
			]
		})]
	});
}
//#endregion
export { DistributionPlacement as t };

//# sourceMappingURL=distribution-placement-7ONBXU8z.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
createServerFn({ method: "GET" }).handler(createSsrRpc("7a49d582f92a504dc120a90eb5f8734f17bd3ed8e7683ed5836df31e3b8ddde6"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2f4f31b792b4c5befe9aa9b6f7c9eedbcf783f453d2eee1563b4cf342771bd11"));
var resolvePlacementFeedFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("4c5c901b36be6b064540db5e30e1cb76937826ba8bcbc1483051aecf86d2ba49"));
var trackDistributionEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("3e2c6b14b77a2764888a5e4570c7a98ff2ef2ca1b61c03fce537f3b819b03545"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5c16b97465f58dc188777dcf1514ec9a903ee249bd5445fe3b4a0f26f9e08128"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c12632960a8ffe0608d8e0fdbc79bd64c2316c97d93ef72835d74f6774775702"));
createServerFn({ method: "GET" }).handler(createSsrRpc("6bbc4bb53a1beb6a7665aa7d72c2835d30f3d4b2f6bd6943d31830178a819a3f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5c00bb979f9e9e96b894d07dba86902bcc47c9c2f530aabcf75b4658eff2b0b9"));
//#endregion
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

//# sourceMappingURL=distribution-placement-Dg0B3ip0.js.map
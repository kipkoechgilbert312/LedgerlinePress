import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { Bn as getHouseAdsForPlacementFn, Hn as recordHouseAdClickFn, Un as recordHouseAdImpressionFn } from "./api-functions-xwkr_C8_.js";
//#region src/components/house-ad.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** Single creative styled like a labeled display / native ad */
function HouseAdCard({ ad }) {
	(0, import_react.useEffect)(() => {
		recordHouseAdImpressionFn({ data: { id: ad.id } });
	}, [ad.id]);
	const href = ad.link_url || "#";
	const external = ad.link_external !== false && /^https?:\/\//i.test(href);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href,
		target: external ? "_blank" : void 0,
		rel: external ? "noopener noreferrer sponsored" : "noopener",
		onClick: () => void recordHouseAdClickFn({ data: { id: ad.id } }),
		className: "block overflow-hidden rounded-lg border border-line bg-card no-underline transition hover:border-mute",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "border-b border-line px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-mute",
				children: [
					"Advertisement",
					ad.is_premium ? " · Featured" : "",
					ad.advertiser_name ? ` · ${ad.advertiser_name}` : ""
				]
			}),
			ad.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative aspect-[16/9] w-full overflow-hidden bg-line/30",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: ad.image_url,
					alt: "",
					className: `h-full w-full object-cover ${ad.blink ? "animate-pulse" : ""}`
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `text-sm font-semibold text-ink ${ad.blink ? "animate-pulse" : ""}`,
						children: ad.title
					}),
					ad.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 line-clamp-2 text-xs text-mute",
						children: ad.body
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs font-semibold text-claret",
						children: [ad.cta_label || "Learn more", " →"]
					})
				]
			})
		]
	});
}
/** Rotates admin/self-serve house ads for a placement; Google-like label */
function HouseAdSlot({ placement, className = "", rotateSec = 12 }) {
	const [ads, setAds] = (0, import_react.useState)([]);
	const [idx, setIdx] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		getHouseAdsForPlacementFn({ data: { placement } }).then((r) => setAds(r.ads || [])).catch(() => setAds([]));
	}, [placement]);
	(0, import_react.useEffect)(() => {
		if (ads.length < 2) return;
		const t = setInterval(() => setIdx((i) => (i + 1) % ads.length), rotateSec * 1e3);
		return () => clearInterval(t);
	}, [ads.length, rotateSec]);
	if (!ads.length) return null;
	const ad = ads[idx % ads.length];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
		className,
		"aria-label": "Advertisement",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAdCard, { ad })
	});
}
//#endregion
export { HouseAdSlot as t };

//# sourceMappingURL=house-ad-DHqWzsLF.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as resolvePageAdFn } from "./ads-all-pages-function-Bnfw9Z87.js";
import { n as AutoRotatingAd } from "./ad-slot-my6EvvTE.js";
import { t as HouseAdSlot } from "./house-ad-DHqWzsLF.js";
//#region src/components/page-ad.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Network ads + house ads. Respects admin all-pages policy and per-page partner selection.
* Never shows an empty "Advertisement" shell when there is no creative to display.
*/
function PageAd({ pageKey, placement, slotIndex = 0, className = "" }) {
	const [enabled, setEnabled] = (0, import_react.useState)(true);
	const [hasNetwork, setHasNetwork] = (0, import_react.useState)(false);
	const [hasHouse, setHasHouse] = (0, import_react.useState)(false);
	const place = placement || pageKey || "home";
	const resolvedPageKey = pageKey || place;
	const networkPlacement = [
		"home",
		"story",
		"rail",
		"jobs",
		"footer",
		"community"
	].includes(place) ? place : "home";
	(0, import_react.useEffect)(() => {
		resolvePageAdFn({ data: {
			pageKey: resolvedPageKey,
			placement: place
		} }).then((r) => setEnabled(r.enabled !== false)).catch(() => setEnabled(true));
	}, [resolvedPageKey, place]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			try {
				const { rotatingAdsFn, getHouseAdsForPlacementFn } = await import("./api-functions-xwkr_C8_.js").then((n) => n.r);
				const [net, house] = await Promise.all([rotatingAdsFn({ data: { placement: networkPlacement } }).catch(() => ({ items: [] })), getHouseAdsForPlacementFn({ data: { placement: place } }).catch(() => ({ ads: [] }))]);
				if (cancelled) return;
				const valid = (net?.items || []).filter((i) => i && i.kind && i.kind !== "empty");
				setHasNetwork(valid.length > 0);
				setHasHouse(Array.isArray(house?.ads) && house.ads.length > 0);
			} catch {
				if (!cancelled) {
					setHasNetwork(false);
					setHasHouse(false);
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [place, networkPlacement]);
	if (!enabled) return null;
	if (!hasNetwork && !hasHouse) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-y-3 ${className}`,
		children: [hasHouse ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAdSlot, { placement: place }) : null, hasNetwork ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
			placement: networkPlacement,
			slotIndex
		}) : null]
	});
}
//#endregion
export { PageAd as t };

//# sourceMappingURL=page-ad-DjmYygA7.js.map
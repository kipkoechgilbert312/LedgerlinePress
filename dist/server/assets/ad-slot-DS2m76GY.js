import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/components/ad-slot.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CLIENT = /^ca-pub-\d{8,20}$/;
var SLOT = /^\d{6,14}$/;
function useAdsense(client, enabled) {
	(0, import_react.useEffect)(() => {
		if (!enabled || !CLIENT.test(client)) return;
		if (document.getElementById("ledgerline-adsense")) return;
		const script = document.createElement("script");
		script.id = "ledgerline-adsense";
		script.async = true;
		script.crossOrigin = "anonymous";
		script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
		document.head.appendChild(script);
	}, [client, enabled]);
}
/** Inject network header script once per network id */
function useAdHeaderScript(networkId, headerScript, enabled) {
	(0, import_react.useEffect)(() => {
		if (!enabled || !headerScript || !networkId) return;
		const id = `ledgerline-ad-header-${networkId}`;
		if (document.getElementById(id)) return;
		const wrap = document.createElement("div");
		wrap.id = id;
		wrap.style.display = "none";
		wrap.innerHTML = headerScript;
		document.head.appendChild(wrap);
		wrap.querySelectorAll("script").forEach((old) => {
			const s = document.createElement("script");
			if (old.src) s.src = old.src;
			else s.textContent = old.textContent;
			s.async = old.async;
			document.head.appendChild(s);
		});
	}, [
		networkId,
		headerScript,
		enabled
	]);
}
function AdSlot({ enabled, client, slot }) {
	(0, import_react.useEffect)(() => {
		if (!enabled || !CLIENT.test(client) || !SLOT.test(slot)) return;
		const w = window;
		try {
			w.adsbygoogle = w.adsbygoogle || [];
			w.adsbygoogle.push({});
		} catch {}
	}, [
		enabled,
		client,
		slot
	]);
	if (!enabled || !CLIENT.test(client) || !SLOT.test(slot)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "Advertisement",
		className: "border border-line bg-card p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2 text-xs font-semibold tracking-widest text-mute uppercase",
			children: "Advertisement"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ins", {
			className: "adsbygoogle block min-h-24",
			"data-ad-client": client,
			"data-ad-slot": slot,
			"data-ad-format": "auto",
			"data-full-width-responsive": "true"
		})]
	});
}
/**
* Renders any admin-configured network placement:
* - AdSense slot
* - Adsterra / Propeller / custom HTML+JS
* - House ad HTML
*/
function NetworkAd({ placement }) {
	const ref = (0, import_react.useRef)(null);
	useAdHeaderScript(placement.networkId, placement.headerScript, placement.kind !== "empty");
	(0, import_react.useEffect)(() => {
		if (placement.kind !== "html" || !ref.current || !placement.html) return;
		ref.current.innerHTML = placement.html;
		ref.current.querySelectorAll("script").forEach((old) => {
			const s = document.createElement("script");
			if (old.src) {
				s.src = old.src;
				s.async = true;
			} else s.textContent = old.textContent;
			old.parentNode?.replaceChild(s, old);
		});
	}, [
		placement.kind,
		placement.html,
		placement.networkId
	]);
	if (placement.kind === "empty") return null;
	if (placement.kind === "adsense") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSlot, {
		enabled: true,
		client: placement.adsenseClient,
		slot: placement.adsenseSlot
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "Advertisement",
		className: "border border-line bg-card p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-2 text-xs font-semibold tracking-widest text-mute uppercase",
			children: ["Advertisement", placement.networkName ? ` · ${placement.networkName}` : ""]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref,
			className: "min-h-16 overflow-x-auto"
		})]
	});
}
/** Cycles through multiple network placements (AdSense, Adsterra, house…). */
function RotatingNetworkAd({ items, intervalSec = 30, mode = "round_robin", enabled = true, initialIndex = 0 }) {
	const valid = (items || []).filter((i) => i && i.kind && i.kind !== "empty");
	const start = valid.length > 0 ? (initialIndex % valid.length + valid.length) % valid.length : 0;
	const [index, setIndex] = (0, import_react.useState)(start);
	(0, import_react.useEffect)(() => {
		if (valid.length) setIndex((initialIndex % valid.length + valid.length) % valid.length);
	}, [initialIndex, valid.length]);
	(0, import_react.useEffect)(() => {
		if (!enabled || valid.length <= 1) return;
		const ms = Math.max(5, intervalSec) * 1e3;
		const timer = setInterval(() => {
			setIndex((prev) => {
				if (mode === "random") {
					if (valid.length === 1) return 0;
					let next = prev;
					for (let attempt = 0; attempt < 5; attempt++) {
						next = Math.floor(Math.random() * valid.length);
						if (next !== prev) break;
					}
					return next;
				}
				return (prev + 1) % valid.length;
			});
		}, ms);
		return () => clearInterval(timer);
	}, [
		enabled,
		intervalSec,
		mode,
		valid.length
	]);
	if (!enabled || !valid.length) return null;
	const current = valid[Math.min(index, valid.length - 1)];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-ad-rotation": `${index + 1}/${valid.length}`,
		"data-ad-network": current.networkId,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NetworkAd, { placement: current }, `${current.networkId}-${index}`)
	});
}
/**
* Loads rotation pool for a placement from the server and shows ONE partner at a time.
* Pass slotIndex so different positions on the page start on different partners (no overlap).
*/
function AutoRotatingAd({ placement, slotIndex = 0, className = "" }) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [intervalSec, setIntervalSec] = (0, import_react.useState)(30);
	const [mode, setMode] = (0, import_react.useState)("round_robin");
	const [enabled, setEnabled] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const { rotatingAdsFn } = await import("./api-functions-CAmKKfK4.js").then((n) => n.r);
				const res = await rotatingAdsFn({ data: { placement } });
				setItems(res.items || []);
				setIntervalSec(res.rotation?.intervalSec || 30);
				setMode(res.rotation?.mode === "random" ? "random" : "round_robin");
				setEnabled(res.rotation?.enabled !== false);
			} catch {
				setItems([]);
			}
		})();
	}, [placement]);
	if (!items.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: className || "my-3 border-y border-line bg-card/80 px-3 py-3",
		"data-ad-slot": slotIndex,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotatingNetworkAd, {
			items,
			intervalSec,
			mode,
			enabled,
			initialIndex: slotIndex
		})
	});
}
//#endregion
export { AutoRotatingAd as n, useAdsense as r, AdSlot as t };

//# sourceMappingURL=ad-slot-DS2m76GY.js.map
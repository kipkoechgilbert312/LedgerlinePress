import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as listEnabledNavHrefsFn } from "./enabled-nav-function-CnDltf8d.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { t as PageAd } from "./page-ad-C2B5Bd9p.js";
import { n as SECTIONS, t as FOOTER_PRODUCTS } from "./brand-labels-HePhYVPK.js";
import { t as hubVisible } from "./nav-hubs-D-XKhr6Z.js";
//#region src/routes/explore.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExplorePage() {
	const [enabled, setEnabled] = (0, import_react.useState)(void 0);
	(0, import_react.useEffect)(() => {
		listEnabledNavHrefsFn().then((h) => setEnabled(Array.isArray(h) ? h : null)).catch(() => setEnabled(null));
	}, []);
	const candidates = [
		...FOOTER_PRODUCTS,
		SECTIONS.digitalStore,
		SECTIONS.hope,
		SECTIONS.readerRewards,
		SECTIONS.community
	];
	const all = enabled === void 0 ? [] : candidates.filter((c) => hubVisible(c.href, enabled));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "explore",
				className: "mb-6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl text-ink",
				children: "Explore LedgerlinePress"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-2xl text-sm text-mute",
				children: "Interactive services with clear value: listings, unlocks, subscriptions, downloads, and advertising. Public pages are viewable without an account where appropriate; participation requires sign-in when LedgerlinePress enables it."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 sm:grid-cols-2",
				children: all.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: s.href,
					className: "rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-claret/40",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-claret",
							children: s.tagline
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-serif text-xl text-ink",
							children: s.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: s.description
						})
					]
				}, s.href + s.name))
			})
		]
	}) });
}
//#endregion
export { ExplorePage as component };

//# sourceMappingURL=explore-CuL4tn9J.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { r as RequireAuth } from "./gates-C4f8XkqO.js";
//#region src/lib/news/frontpage-policy-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var getHomeRotationSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("8f2c17c99f667dbaf68c7048549322139db0420808e8405a8d9e7db7241f3f34"));
var getAdminLaneWeightsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0b5cba204677bc49836314df1d37ee69e2a01725451da28ec4cdedcd30ebaa67"));
createServerFn({ method: "GET" }).handler(createSsrRpc("c03acbad54a29573e1b58bc230f2d87c293cbd0bc25fc3bcc62915291f3db62d"));
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("24bb605e3cc5a732180a19027435fa7751aa12afea9f88bcbdcabc01f74205b1"));
var adminListPageAdPoliciesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f9479d5fb75c18d7ed504703e34651f0a8af6e70d449c69ed34c73071a43702f"));
var adminSetPageAdPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5a11f312c8c4e990c752e7f608df481cc1d3aa527f9536358740dc319588b3f6"));
var adminSetLaneWeightFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("26ddcba524d3edc94ee35899eac09d55a16e5b64b0611f2daec15a83e71bb154"));
var adminSaveRotationSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3c8acaa853e95af0b5a3afcf5d6158c3625a8f990e7e7acc7913f37c6dc67aa1"));
//#endregion
//#region src/components/admin-frontpage-monetize-panel.tsx
/**
* Desk panel: front-page round-robin weights + per-page ads on/off.
*/
var import_jsx_runtime = require_jsx_runtime();
function AdminFrontpageMonetizePanel() {
	const [pages, setPages] = (0, import_react.useState)([]);
	const [weights, setWeights] = (0, import_react.useState)([]);
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	async function reload() {
		const [p, w, s] = await Promise.all([
			adminListPageAdPoliciesFn().catch(() => []),
			getAdminLaneWeightsFn().catch(() => []),
			getHomeRotationSettingsFn().catch(() => null)
		]);
		setPages(Array.isArray(p) ? p : []);
		setWeights(Array.isArray(w) ? w : []);
		setSettings(s);
	}
	(0, import_react.useEffect)(() => {
		reload();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 rounded-2xl border border-line bg-card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-bold text-ink",
				children: "Front page round-robin & monetization"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Control lane weights (posts, ads, sponsored, premium, hubs…) and enable/disable ads on every page."
			})] }),
			settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Rotation settings"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs",
							children: ["Bucket minutes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								type: "number",
								defaultValue: settings.bucketMinutes,
								onBlur: (e) => {
									adminSaveRotationSettingsFn({ data: {
										...settings,
										bucketMinutes: Number(e.target.value)
									} }).then(() => setMsg("Settings saved"));
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs",
							children: ["Max feed items", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								type: "number",
								defaultValue: settings.maxFeedItems,
								onBlur: (e) => {
									adminSaveRotationSettingsFn({ data: {
										...settings,
										maxFeedItems: Number(e.target.value)
									} }).then(() => setMsg("Settings saved"));
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs flex items-center gap-2 mt-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								defaultChecked: settings.includeAds,
								onChange: (e) => {
									adminSaveRotationSettingsFn({ data: {
										...settings,
										includeAds: e.target.checked
									} }).then(() => setMsg("Ads lane toggled"));
								}
							}), "Include ads in home interleave"]
						})
					]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold mb-2",
				children: "Lane weights (0 = hide from rotation)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-2",
				children: [(weights.length ? weights : []).map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center justify-between gap-2 rounded border border-line px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: w.lane
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-20",
						type: "number",
						min: 0,
						max: 100,
						defaultValue: w.weight,
						onBlur: (e) => {
							adminSetLaneWeightFn({ data: {
								lane: w.lane,
								weight: Number(e.target.value),
								active: Number(e.target.value) > 0
							} }).then(() => setMsg(`Updated ${w.lane}`));
						}
					})]
				}, w.lane)), !weights.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "Run migration 0159 to load editable lane weights (defaults still apply)."
				}) : null]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold mb-2",
				children: "Ads per page (monetize any surface)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "max-h-64 space-y-1 overflow-y-auto text-sm",
				children: [(pages || []).map((pg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 rounded border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						pg.label || pg.page_key,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-mute",
							children: [
								"(",
								pg.page_key,
								")"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							defaultChecked: pg.ads_enabled !== false,
							onChange: (e) => {
								adminSetPageAdPolicyFn({ data: {
									pageKey: pg.page_key,
									adsEnabled: e.target.checked
								} }).then(() => setMsg(`Ads ${e.target.checked ? "on" : "off"} for ${pg.page_key}`));
							}
						}), "Ads on"]
					})]
				}, pg.page_key)), !pages.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-xs text-mute",
					children: "page_ad_policy empty until migration 0159 — existing page_ad_settings + site ads master switch still apply."
				}) : null]
			})] }),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass,
				onClick: () => void reload(),
				children: "Refresh"
			})
		]
	});
}
//#endregion
//#region src/routes/desk/frontpage-monetize.tsx?tsr-split=component
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "mx-auto max-w-3xl px-4 py-8",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminFrontpageMonetizePanel, {})
}) });
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=frontpage-monetize-C70k43in.js.map
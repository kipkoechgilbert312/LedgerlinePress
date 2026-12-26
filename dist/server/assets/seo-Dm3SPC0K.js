import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
//#region src/lib/news/seo-intelligence-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var getSeoIntelligenceSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("716ab3c791b41f23e69fa25992533103eb13b878a715fce7c3587beec9418bac"));
var saveSeoIntelligenceSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("961d9dfddac690c210b82e94b9691d219612857b3eb1104ef55fcdc6e381d8ed"));
var syncGscFn = createServerFn({ method: "POST" }).handler(createSsrRpc("03f1feda15dd0b1e285406566d803bcfa3284125bb0a5741609c9a61c887ed35"));
var runPageSpeedFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("eea834811ed94765a3e2f743c308f301638d065a822acd8f0cf2603147dc71d2"));
var runInternalSeoAuditFn = createServerFn({ method: "POST" }).handler(createSsrRpc("cc7c566662ab92ba5f918b7a76f1b00163926d472ccf6e65bf00bc76d77d5012"));
var listSeoDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c30d4d005adc837d05b77ae1b6df9c9e8b85693d6aad3cda8a9c5f67f7dc6685"));
var generateSeoRecommendationsFn = createServerFn({ method: "POST" }).handler(createSsrRpc("8484a0d54317a5a6bf47bfb4e960ecd2510ac0ab74a0bcf68bbab3659c58c4a0"));
//#endregion
//#region src/routes/desk/seo.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function DeskSeoPage() {
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [dash, setDash] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [showSettings, setShowSettings] = (0, import_react.useState)(false);
	const [saJson, setSaJson] = (0, import_react.useState)("");
	const [siteUrl, setSiteUrl] = (0, import_react.useState)("");
	const [origin, setOrigin] = (0, import_react.useState)("");
	const [psiKey, setPsiKey] = (0, import_react.useState)("");
	const [psiUrl, setPsiUrl] = (0, import_react.useState)("");
	const [clearGsc, setClearGsc] = (0, import_react.useState)(false);
	const [clearPsi, setClearPsi] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(async () => {
		try {
			const [s, d] = await Promise.all([getSeoIntelligenceSettingsFn(), listSeoDashboardFn()]);
			setSettings(s);
			setDash(d);
			setSiteUrl(s.gscSiteUrl || "");
			setOrigin(s.siteOrigin || "");
			if (!s.gscConfigured && !s.psiConfigured) setShowSettings(true);
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Failed to load SEO Intelligence");
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [refresh]);
	async function run(label, fn) {
		setBusy(true);
		setMsg("");
		try {
			const r = await fn();
			setMsg(typeof r === "object" && r && "message" in r ? String(r.message) : `${label} done.`);
			await refresh();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : `${label} failed`);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "SEO Intelligence"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Search Console (optional), PageSpeed, internal audits, and content opportunities. Admin only — secrets never leave the server."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					onClick: () => setShowSettings((v) => !v),
					children: showSettings ? "Hide settings" : "Settings"
				})]
			}),
			showSettings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-3 rounded-xl border border-line bg-card p-4",
				onSubmit: (e) => {
					e.preventDefault();
					run("Save settings", () => saveSeoIntelligenceSettingsFn({ data: {
						gscServiceAccountJson: clearGsc ? "CLEAR" : saJson || void 0,
						gscSiteUrl: siteUrl,
						siteOrigin: origin,
						psiApiKey: clearPsi ? "CLEAR" : psiKey || void 0,
						clearGsc,
						clearPsi
					} }));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "GSC: paste service account JSON (Search Console access). PSI: optional API key. Site origin limits audit fetches (same-origin only)."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["GSC property URL", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: siteUrl,
							onChange: (e) => setSiteUrl(e.target.value),
							placeholder: "https://www.example.com/ or sc-domain:example.com"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["Site origin (audit allow-list)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: origin,
							onChange: (e) => setOrigin(e.target.value),
							placeholder: "https://www.example.com"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["Service account JSON", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass + " mt-1 w-full font-mono text-xs",
							rows: 4,
							value: saJson,
							onChange: (e) => setSaJson(e.target.value),
							placeholder: settings?.gscConfigured ? "(leave blank to keep existing)" : "{ ... }"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: clearGsc,
							onChange: (e) => setClearGsc(e.target.checked)
						}), "Remove saved service account"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["PageSpeed API key (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: psiKey,
							onChange: (e) => setPsiKey(e.target.value),
							placeholder: settings?.psiConfigured ? "••••••••" : ""
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: clearPsi,
							onChange: (e) => setClearPsi(e.target.checked)
						}), "Remove PSI key"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass + " bg-claret text-white",
						disabled: busy,
						children: "Save settings"
					}),
					settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: [
							"Status: GSC ",
							settings.gscConfigured ? `configured (${settings.gscServiceAccountEmail})` : "not set",
							" · PSI",
							" ",
							settings.psiConfigured ? "configured" : "not set",
							" · Last GSC sync ",
							settings.lastGscSyncAt || "—",
							" · Last audit ",
							settings.lastAuditAt || "—"
						]
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("GSC sync", () => syncGscFn()),
						children: "Sync Search Console"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("Audit", () => runInternalSeoAuditFn()),
						children: "Run internal audit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("Recommendations", () => generateSeoRecommendationsFn()),
						children: "Generate recommendations"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "URL for PageSpeed",
								value: psiUrl,
								onChange: (e) => setPsiUrl(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								disabled: busy || !psiUrl,
								onClick: () => void run("PSI mobile", () => runPageSpeedFn({ data: {
									url: psiUrl,
									strategy: "mobile"
								} })),
								children: "PSI mobile"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								disabled: busy || !psiUrl,
								onClick: () => void run("PSI desktop", () => runPageSpeedFn({ data: {
									url: psiUrl,
									strategy: "desktop"
								} })),
								children: "PSI desktop"
							})
						]
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			dash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Top queries"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2 max-h-64 overflow-auto text-xs",
							children: [(dash.topQueries || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1",
								children: [
									r.query,
									" · ",
									r.clicks,
									" clicks · pos ",
									Number(r.position).toFixed(1)
								]
							}, i)), !(dash.topQueries || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-mute",
								children: "Sync GSC to populate."
							}) : null]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Top pages"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-64 overflow-auto text-xs",
							children: (dash.topPages || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1 truncate",
								children: [
									r.page,
									" · ",
									r.clicks,
									" clicks"
								]
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3 md:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Audit issues"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-48 overflow-auto text-xs",
							children: (dash.issues || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: r.severity
									}),
									" · ",
									r.issue_type,
									" · ",
									r.url,
									" — ",
									r.detail
								]
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3 md:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Recommendations"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-48 overflow-auto text-xs",
							children: (dash.recommendations || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.query }),
									" — ",
									r.reason
								]
							}, r.id))
						})]
					})
				]
			}) : null
		]
	});
}
//#endregion
export { DeskSeoPage as component };

//# sourceMappingURL=seo-Dm3SPC0K.js.map
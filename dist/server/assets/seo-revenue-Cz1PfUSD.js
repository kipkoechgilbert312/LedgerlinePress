import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { S as syncBingWebmasterFn, _ as saveDigestSettingsFn, a as listGscDailyHistoryFn, b as seoRevenueSuiteOverviewFn, c as listSeoFixQueueFn, g as saveBingSeoSettingsFn, h as runScheduledSeoCrawlFn, i as listDiscoverDeskFn, m as recordGscDailyHistoryFn, p as recordCwvSampleFn, r as listCwvHistoryFn, t as generateProgrammaticPagesFn, v as saveProgrammaticTemplateFn, w as updateSeoFixItemFn, y as sendSeoDigestFn } from "./seo-revenue-suite-function-B5z_tZY7.js";
//#region src/routes/desk/seo-revenue.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SeoRevenueDesk() {
	const [ov, setOv] = (0, import_react.useState)(null);
	const [fix, setFix] = (0, import_react.useState)([]);
	const [daily, setDaily] = (0, import_react.useState)([]);
	const [discover, setDiscover] = (0, import_react.useState)(null);
	const [cwv, setCwv] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [bingKey, setBingKey] = (0, import_react.useState)("");
	const [bingSite, setBingSite] = (0, import_react.useState)("");
	const [cwvUrl, setCwvUrl] = (0, import_react.useState)("");
	const [counties, setCounties] = (0, import_react.useState)("Nairobi,Mombasa,Kisumu");
	const [topics, setTopics] = (0, import_react.useState)("jobs,business,news");
	async function refresh() {
		try {
			setOv(await seoRevenueSuiteOverviewFn());
			setFix(await listSeoFixQueueFn());
			setDaily(await listGscDailyHistoryFn());
			setDiscover(await listDiscoverDeskFn());
			setCwv(await listCwvHistoryFn({ data: {} }));
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Load failed");
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	async function run(label, fn) {
		setMsg("");
		try {
			const r = await fn();
			setMsg(typeof r === "object" ? JSON.stringify(r).slice(0, 200) : `${label} ok`);
			await refresh();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : `${label} failed`);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "SEO Revenue Suite"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-mute",
				children: [
					"Bing sync, scheduled crawls, fix queue, daily GSC history, digests, programmatic landings, CWV, Discover desk. Also see ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "text-claret underline",
						href: "/desk/seo",
						children: "SEO Intelligence"
					}),
					" and public",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "text-claret underline",
						href: "/seo-services",
						children: "/seo-services"
					}),
					"."
				]
			}),
			ov ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 text-sm sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-line p-3",
						children: ["Open fixes: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ov.openFixItems })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-line p-3",
						children: ["Email subs: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ov.emailSubscribers })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-line p-3",
						children: ["Local pages: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ov.programmaticPages })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-line p-3",
						children: ["PR pending: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ov.pendingPrOrders })]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Bing Webmaster"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "API key",
						value: bingKey,
						onChange: (e) => setBingKey(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Site URL",
						value: bingSite,
						onChange: (e) => setBingSite(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void run("Bing save", () => saveBingSeoSettingsFn({ data: {
								apiKey: bingKey,
								siteUrl: bingSite
							} })),
							children: "Save Bing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void run("Bing sync", () => syncBingWebmasterFn()),
							children: "Sync Bing"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void run("Crawl", () => runScheduledSeoCrawlFn()),
						children: "Run full crawl → fix queue"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void run("GSC daily", () => recordGscDailyHistoryFn()),
						children: "Build daily GSC history"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void run("Digest", () => sendSeoDigestFn()),
						children: "Send email digest now"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void run("Digest on", () => saveDigestSettingsFn({ data: { enabled: true } })),
						children: "Enable digests"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Programmatic landings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						value: counties,
						onChange: (e) => setCounties(e.target.value),
						placeholder: "Counties comma-separated"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						value: topics,
						onChange: (e) => setTopics(e.target.value),
						placeholder: "Topics comma-separated"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void run("Generate pages", async () => {
							const t = await saveProgrammaticTemplateFn({ data: {
								name: "County topic",
								pathPattern: "/local/{county}-{topic}",
								titleTemplate: "{topic} in {county} — news & services",
								h1Template: "{topic} in {county}",
								bodyTemplate: "<p>Coverage of {topic} for residents and businesses in {county}.</p><p>Find local updates, CareerBridge roles, and community reports on LedgerlinePress.</p>"
							} });
							return generateProgrammaticPagesFn({ data: {
								templateId: t.id,
								counties: counties.split(",").map((s) => s.trim()).filter(Boolean),
								topics: topics.split(",").map((s) => s.trim()).filter(Boolean)
							} });
						}),
						children: "Generate local pages"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Core Web Vitals sample"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " flex-1",
							value: cwvUrl,
							onChange: (e) => setCwvUrl(e.target.value),
							placeholder: "https://…"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void run("CWV", () => recordCwvSampleFn({ data: {
								url: cwvUrl,
								strategy: "mobile"
							} })),
							children: "Record CWV"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "max-h-32 overflow-auto text-xs",
						children: cwv.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							r.url,
							" · perf ",
							r.performance_score,
							" · LCP ",
							r.lcp_ms
						] }, r.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold",
					children: "Fix queue"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 max-h-48 overflow-auto text-xs",
					children: fix.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 border-b border-line py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							f.severity,
							" · ",
							f.issue_type,
							" · ",
							f.url
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-claret underline",
							onClick: () => void run("Fix", () => updateSeoFixItemFn({ data: {
								id: f.id,
								status: "fixed"
							} })),
							children: "Mark fixed"
						})]
					}, f.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold",
					children: "Daily GSC history"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "text-xs max-h-32 overflow-auto",
					children: daily.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						String(d.date).slice(0, 10),
						" · ",
						d.clicks,
						" clicks · ",
						d.impressions,
						" impr"
					] }, i))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold",
					children: "News / Discover desk"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "text-xs max-h-40 overflow-auto",
					children: (discover?.topPages || []).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						p.article_slug,
						" · ",
						p.clicks,
						" clicks"
					] }, i))
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm whitespace-pre-wrap text-teal-900",
				children: msg
			}) : null
		]
	});
}
//#endregion
export { SeoRevenueDesk as component };

//# sourceMappingURL=seo-revenue-Cz1PfUSD.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { a as adminSaveAlertProviderFn, c as adminSavePartnerFeedFn, f as processAlertQueueFn, i as adminReorderNavFn, l as adminSetFeaturePaymentFn, m as runAutoRenewFn, n as adminListFeatureRegistryFn, o as adminSaveFeatureRegistryFn, p as processEmailOutboxFn, r as adminListPartnerFeedsFn, s as adminSaveFeatureTermsFn, t as adminFetchPartnerFeedFn } from "./phase2-completion-function-BsnC7zKi.js";
import { l as listDailyRevenueSettingsFn, r as adminSetDailyRevenueSettingFn } from "./daily-revenue-function-C4A58Cb4.js";
//#region src/routes/desk/features.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DeskFeaturesPage() {
	const [features, setFeatures] = (0, import_react.useState)([]);
	const [nav, setNav] = (0, import_react.useState)([]);
	const [payments, setPayments] = (0, import_react.useState)([]);
	const [daily, setDaily] = (0, import_react.useState)([]);
	const [feeds, setFeeds] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [termKey, setTermKey] = (0, import_react.useState)("");
	const [termTitle, setTermTitle] = (0, import_react.useState)("");
	const [termSummary, setTermSummary] = (0, import_react.useState)("");
	const [feedName, setFeedName] = (0, import_react.useState)("");
	const [feedUrl, setFeedUrl] = (0, import_react.useState)("");
	async function reload() {
		const r = await adminListFeatureRegistryFn();
		setFeatures(r.features || []);
		setNav(r.nav || []);
		setPayments(r.payments || []);
		const d = await listDailyRevenueSettingsFn().catch(() => ({ settings: [] }));
		setDaily(d.settings || []);
		const f = await adminListPartnerFeedsFn().catch(() => ({ feeds: [] }));
		setFeeds(f.feeds || []);
	}
	(0, import_react.useEffect)(() => {
		reload().catch(() => void 0);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-8 space-y-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl",
					children: "Features control plane"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Enable features, reorder nav, payment methods, daily revenue, partners, runners."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/desk/offers",
							className: "underline text-teal-800",
							children: "Discounts & coupons"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/desk/daily-revenue",
							className: "underline text-teal-800",
							children: "Daily revenue"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/desk/polls",
							className: "underline text-teal-800",
							children: "Polls"
						})
					]
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-green-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Feature registry"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: features.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded border border-line p-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: f.label || f.key }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-mute",
						children: [" · ", f.href]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " text-xs",
							onClick: () => void adminSaveFeatureRegistryFn({ data: {
								key: f.key,
								enabled: !f.enabled
							} }).then(() => reload()).then(() => setMsg("Saved " + f.key)),
							children: f.enabled ? "Disable" : "Enable"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: btnClass + " text-xs",
							onClick: () => void adminSaveFeatureRegistryFn({ data: {
								key: f.key,
								navShow: !f.nav_show
							} }).then(() => reload()),
							children: ["Nav ", f.nav_show ? "on" : "off"]
						})]
					})]
				}, f.key))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Nav order"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-1",
				children: nav.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-8 text-mute",
							children: n.sort_order
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex-1",
							children: [
								n.label,
								" → ",
								n.href
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs underline",
							disabled: i === 0,
							onClick: () => {
								const items = nav.map((x, idx) => ({
									id: x.id,
									sortOrder: idx === i ? nav[i - 1].sort_order : idx === i - 1 ? n.sort_order : x.sort_order
								}));
								adminReorderNavFn({ data: { items } }).then(() => reload());
							},
							children: "↑"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs underline",
							disabled: i === nav.length - 1,
							onClick: () => {
								const items = nav.map((x, idx) => ({
									id: x.id,
									sortOrder: idx === i ? nav[i + 1].sort_order : idx === i + 1 ? n.sort_order : x.sort_order
								}));
								adminReorderNavFn({ data: { items } }).then(() => reload());
							},
							children: "↓"
						})
					]
				}, n.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Payment matrix"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-1 text-sm",
				children: payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between border-b border-line py-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						p.feature_key,
						" · ",
						p.method
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "underline",
						onClick: () => void adminSetFeaturePaymentFn({ data: {
							featureKey: p.feature_key,
							method: p.method,
							enabled: !p.enabled
						} }).then(() => reload()),
						children: p.enabled ? "On" : "Off"
					})]
				}, p.feature_key + p.method))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Daily revenue toggles"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: daily.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between text-sm rounded border border-line p-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.label || s.feature_key }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " text-xs",
						onClick: () => void adminSetDailyRevenueSettingFn({ data: {
							featureKey: s.feature_key,
							enabled: !s.enabled
						} }).then(() => reload()),
						children: s.enabled ? "Disable" : "Enable"
					})]
				}, s.feature_key))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Feature terms"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "feature key",
						value: termKey,
						onChange: (e) => setTermKey(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "title",
						value: termTitle,
						onChange: (e) => setTermTitle(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 2,
						placeholder: "summary",
						value: termSummary,
						onChange: (e) => setTermSummary(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void adminSaveFeatureTermsFn({ data: {
							featureKey: termKey,
							title: termTitle,
							summary: termSummary
						} }).then(() => setMsg("Terms saved")),
						children: "Save terms"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-xl",
					children: "SMS / WhatsApp provider"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "Paste API URL + key. Process queue from runners below."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass + " mt-2 text-sm",
					onClick: () => void adminSaveAlertProviderFn({ data: {
						smsEnabled: true,
						whatsappEnabled: true
					} }).then(() => setMsg("Provider flags enabled — set URLs in DB/settings as needed")),
					children: "Enable SMS + WhatsApp flags"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-xl",
					children: "Partner feeds"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 mt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Name",
							value: feedName,
							onChange: (e) => setFeedName(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " min-w-[16rem]",
							placeholder: "Feed URL",
							value: feedUrl,
							onChange: (e) => setFeedUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void adminSavePartnerFeedFn({ data: {
								name: feedName,
								feedUrl
							} }).then(() => reload()),
							children: "Add"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-1 text-sm",
					children: feeds.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							f.name,
							" · ",
							f.last_status || "—",
							" · ",
							f.item_count || 0,
							" items"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "underline",
							onClick: () => void adminFetchPartnerFeedFn({ data: { id: f.id } }).then(() => reload()),
							children: "Fetch"
						})]
					}, f.id))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Runners"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void processAlertQueueFn().then((r) => setMsg(`Alerts sent ${r.sent}/${r.processed}`)),
						children: "Process alert queue"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void processEmailOutboxFn().then((r) => setMsg(`Email processed ${r.processed}`)),
						children: "Process email outbox"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void runAutoRenewFn().then((r) => setMsg(`Auto-renew queued ${r.queued}`)),
						children: "Run auto-renew"
					})
				]
			})] })
		]
	});
}
//#endregion
export { DeskFeaturesPage as component };

//# sourceMappingURL=features-BW7TRatK.js.map
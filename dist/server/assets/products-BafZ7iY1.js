import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as listProductsFn, d as subscribeProductSyncPlanFn, f as syncStoreSourceFn, i as importCsvProductsFn, l as myProductSyncBillingFn, n as createManualProductFn, o as listProductSourcesFn, p as syncXmlFeedFn, r as disconnectProductSourceFn, s as listProductSyncPlansFn, t as connectProductSourceFn, u as productAnalyticsFn } from "./product-sync-function-CNu8CsTm.js";
//#region src/routes/dashboard/products.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, currency = "KES") {
	if (currency === "KES") return `KSh ${(cents / 100).toLocaleString()}`;
	return `${currency} ${(cents / 100).toLocaleString()}`;
}
function ProductsDashboard() {
	const [sources, setSources] = (0, import_react.useState)([]);
	const [products, setProducts] = (0, import_react.useState)([]);
	const [analytics, setAnalytics] = (0, import_react.useState)(null);
	const [q, setQ] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("catalogue");
	const [plans, setPlans] = (0, import_react.useState)([]);
	const [billing, setBilling] = (0, import_react.useState)(null);
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [sourceType, setSourceType] = (0, import_react.useState)("manual");
	const [srcName, setSrcName] = (0, import_react.useState)("");
	const [storeUrl, setStoreUrl] = (0, import_react.useState)("");
	const [feedUrl, setFeedUrl] = (0, import_react.useState)("");
	const [apiKey, setApiKey] = (0, import_react.useState)("");
	const [apiSecret, setApiSecret] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [desc, setDesc] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("");
	const [currency, setCurrency] = (0, import_react.useState)("KES");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [productUrl, setProductUrl] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [brand, setBrand] = (0, import_react.useState)("");
	const [csv, setCsv] = (0, import_react.useState)("external_id,name,description,brand,category,tags,price,currency,image_url,product_url,availability,sku\n");
	async function refresh() {
		try {
			const [s, p, a, pl, b] = await Promise.all([
				listProductSourcesFn(),
				listProductsFn({ data: {
					q: q || void 0,
					limit: 50
				} }),
				productAnalyticsFn({ data: { days: 30 } }).catch(() => null),
				listProductSyncPlansFn().catch(() => ({
					plans: [],
					settings: null
				})),
				myProductSyncBillingFn().catch(() => null)
			]);
			setSources(s.sources || []);
			setProducts(p.products || []);
			setAnalytics(a);
			setPlans(pl.plans || []);
			setBilling(b);
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Sign in required");
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-4xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-claret",
						children: "Dashboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold",
						children: "Products & store sync"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-mute",
						children: "Connect Shopify, WooCommerce, XML feeds, or import CSV. Link products into articles with relevance matching and click tracking."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-sm text-claret",
					children: "← Site"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex flex-wrap gap-2 border-b border-line pb-2 text-sm",
				children: [
					["catalogue", "Catalogue"],
					["connect", "Connect source"],
					["import", "Manual / CSV"],
					["analytics", "Analytics"],
					["billing", "Plans & pay"]
				].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(k),
					className: `rounded-full px-3 py-1 ${tab === k ? "bg-claret text-paper" : "border border-line text-ink"}`,
					children: label
				}, k))
			}),
			tab === "connect" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							[
								"shopify",
								"Shopify",
								"Store URL + Admin API access token"
							],
							[
								"woocommerce",
								"WooCommerce",
								"Store URL + consumer key/secret"
							],
							[
								"xml",
								"XML feed",
								"Public product feed URL (Google Merchant style)"
							],
							[
								"manual",
								"Manual",
								"Enter products one by one"
							],
							[
								"csv",
								"CSV upload",
								"Bulk import from spreadsheet"
							]
						].map(([k, title, sub]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSourceType(k),
							className: `rounded-xl border p-4 text-left ${sourceType === k ? "border-claret bg-claret/5" : "border-line bg-card"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: sub
							})]
						}, k))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-2 rounded-xl border border-line bg-card p-4",
						onSubmit: (e) => {
							e.preventDefault();
							connectProductSourceFn({ data: {
								name: srcName || sourceType,
								sourceType,
								storeUrl: storeUrl || void 0,
								feedUrl: feedUrl || void 0,
								apiKey: apiKey || void 0,
								apiSecret: apiSecret || void 0,
								consumerKey: apiKey || void 0,
								consumerSecret: apiSecret || void 0
							} }).then((r) => {
								setMsg(r.message);
								refresh();
							}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Source name",
								value: srcName,
								onChange: (e) => setSrcName(e.target.value)
							}),
							(sourceType === "shopify" || sourceType === "woocommerce") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded border border-line px-3 py-2 text-sm",
									placeholder: "Store URL (https://…)",
									value: storeUrl,
									onChange: (e) => setStoreUrl(e.target.value),
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded border border-line px-3 py-2 text-sm",
									placeholder: sourceType === "shopify" ? "Admin API access token" : "Consumer key",
									value: apiKey,
									onChange: (e) => setApiKey(e.target.value)
								}),
								sourceType === "woocommerce" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded border border-line px-3 py-2 text-sm",
									placeholder: "Consumer secret",
									value: apiSecret,
									onChange: (e) => setApiSecret(e.target.value)
								}) : null
							] }),
							sourceType === "xml" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Feed URL (https://…)",
								value: feedUrl,
								onChange: (e) => setFeedUrl(e.target.value),
								required: true
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-paper",
								children: "Connect source"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Connected sources"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									s.name,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-mute",
										children: [
											"· ",
											s.sourceType,
											" · ",
											s.productCount,
											" products · ",
											s.status
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [
									"Last sync: ",
									s.lastSyncAt ? String(s.lastSyncAt).slice(0, 16) : "never",
									" ",
									s.lastSyncStatus,
									" ",
									s.lastError ? `· ${s.lastError}` : ""
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-1",
								children: [
									s.sourceType === "xml" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "rounded border border-line px-2 py-1 text-xs",
										onClick: () => void syncXmlFeedFn({ data: { sourceId: s.id } }).then((r) => {
											setMsg(`Sync: +${r.imported} / ~${r.updated}`);
											refresh();
										}).catch((e) => setErr(e instanceof Error ? e.message : "Sync failed")),
										children: "Sync now"
									}) : null,
									s.sourceType === "shopify" || s.sourceType === "woocommerce" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "rounded border border-line px-2 py-1 text-xs",
										onClick: () => void syncStoreSourceFn({ data: { sourceId: s.id } }).then((r) => {
											setMsg(`Sync: +${r.imported} / ~${r.updated}`);
											refresh();
										}).catch((e) => setErr(e instanceof Error ? e.message : "Sync failed")),
										children: "Sync now"
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "rounded border border-line px-2 py-1 text-xs text-red-700",
										onClick: () => void disconnectProductSourceFn({ data: { sourceId: s.id } }).then(refresh),
										children: "Disconnect"
									})
								]
							})]
						}, s.id))
					})
				]
			}) : null,
			tab === "import" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 grid gap-6 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2 rounded-xl border border-line bg-card p-4",
					onSubmit: (e) => {
						e.preventDefault();
						createManualProductFn({ data: {
							name,
							description: desc,
							brand,
							category,
							priceCents: Math.round((Number(price) || 0) * 100),
							currency,
							imageUrl,
							productUrl
						} }).then(() => {
							setMsg("Product saved");
							setName("");
							setDesc("");
							setPrice("");
							refresh();
						}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Manual product"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Name",
							value: name,
							onChange: (e) => setName(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							rows: 3,
							placeholder: "Description",
							value: desc,
							onChange: (e) => setDesc(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Price",
							value: price,
							onChange: (e) => setPrice(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Currency (KES, USD…)",
							value: currency,
							onChange: (e) => setCurrency(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Brand",
							value: brand,
							onChange: (e) => setBrand(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Category",
							value: category,
							onChange: (e) => setCategory(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Image URL",
							value: imageUrl,
							onChange: (e) => setImageUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Product URL",
							value: productUrl,
							onChange: (e) => setProductUrl(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-paper",
							children: "Save product"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2 rounded-xl border border-line bg-card p-4",
					onSubmit: (e) => {
						e.preventDefault();
						importCsvProductsFn({ data: { csv } }).then((r) => {
							setMsg(r.message);
							refresh();
						}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Import failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "CSV import"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute",
							children: "Header required. Price as decimal (e.g. 65000) or major units."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "h-64 w-full rounded border border-line px-2 py-2 font-mono text-xs",
							value: csv,
							onChange: (e) => setCsv(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
							children: "Import CSV"
						})
					]
				})]
			}) : null,
			tab === "catalogue" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							listProductsFn({ data: {
								q: q || void 0,
								limit: 50
							} }).then((p) => setProducts(p.products || []));
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "flex-1 rounded border border-line px-3 py-2 text-sm",
							placeholder: "Search catalogue…",
							value: q,
							onChange: (e) => setQ(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-ink px-3 py-2 text-sm text-paper",
							children: "Search"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-3 sm:grid-cols-2",
						children: products.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "flex gap-3 rounded-xl border border-line bg-card p-3 text-sm",
							children: [p.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p.imageUrl,
								alt: "",
								className: "h-16 w-16 rounded object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-16 w-16 items-center justify-center rounded bg-paper",
								children: "📦"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold leading-snug",
										children: p.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-mute",
										children: [
											p.sourceName,
											" · ",
											p.category || "—",
											" · ",
											p.availability
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 font-semibold text-claret",
										children: money(p.priceCents, p.currency)
									})
								]
							})]
						}, p.id))
					}),
					!products.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-12 text-center text-sm text-mute",
						children: "No products yet. Connect a source or add manually."
					}) : null
				]
			}) : null,
			tab === "analytics" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 rounded-xl border border-line bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Last 30 days"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm",
						children: [
							"Clicks: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: analytics?.totalClicks ?? 0 }),
							" · Impressions:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: analytics?.totalImpressions ?? 0 })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute",
						children: "Clicks are not confirmed sales. Add merchant conversion tracking for revenue attribution."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-1 text-sm",
						children: (analytics?.byProduct || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between border-b border-line py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: r.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [r.clicks, " clicks"] })]
						}, r.productId))
					})
				]
			}) : null,
			tab === "billing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-card p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Your plan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-mute",
								children: [
									billing?.plan?.planName || "Free",
									billing?.plan?.endsAt ? ` · until ${String(billing.plan.endsAt).slice(0, 10)}` : "",
									billing?.settings?.billingEnabled === false ? " · Billing disabled (admin) — full access" : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-mute",
								children: [
									"Sources up to ",
									billing?.plan?.maxSources ?? "—",
									" · Products",
									" ",
									billing?.plan?.maxProducts === 0 ? "unlimited" : billing?.plan?.maxProducts ?? "—",
									" ",
									"· Placements used ",
									billing?.plan?.placementsUsed ?? 0,
									billing?.plan?.maxPlacements ? ` / ${billing.plan.maxPlacements}` : ""
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "rounded border border-line px-2 py-1.5",
							value: payMethod,
							onChange: (e) => setPayMethod(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mpesa",
									children: "M-Pesa"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "wallet",
									children: "Wallet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "pending",
									children: "Other / invoice"
								})
							]
						}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "rounded border border-line px-2 py-1.5",
							placeholder: "2547…",
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-xl border border-line bg-card p-4 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold",
									children: p.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-mute",
									children: p.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-lg font-bold text-claret",
									children: [
										(p.priceCents / 100).toLocaleString(),
										" ",
										p.currency,
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-normal text-mute",
											children: [
												" / ",
												p.durationDays,
												"d"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-2 space-y-0.5 text-[11px] text-mute",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [p.maxSources, " source(s)"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [p.maxProducts === 0 ? "Unlimited" : p.maxProducts, " products"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [p.maxPlacements === 0 ? "Unlimited" : p.maxPlacements, " placements / mo"] }),
										p.allowXml ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "XML feeds" }) : null,
										p.allowAutoMatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Auto-match" }) : null,
										p.allowShopify ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Shopify" }) : null,
										p.allowWoo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "WooCommerce" }) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "mt-3 w-full rounded bg-claret py-2 text-xs font-semibold text-paper",
									onClick: () => void subscribeProductSyncPlanFn({ data: {
										planId: p.id,
										payMethod,
										phone
									} }).then((r) => {
										setMsg(r.message);
										refresh();
									}).catch((e) => setErr(e instanceof Error ? e.message : "Payment failed")),
									children: payMethod === "mpesa" ? "Pay with M-Pesa" : "Subscribe"
								})
							]
						}, p.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: [
							"LedgerlinePress can disable billing or the whole product-sync module. Placement fee:",
							" ",
							billing?.settings?.placementFeeCents ? `${(billing.settings.placementFeeCents / 100).toLocaleString()} KES` : "—",
							" ",
							"via buyProductPlacementFn when over plan limits."
						]
					})
				]
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-emerald-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: err
			}) : null
		]
	});
}
//#endregion
export { ProductsDashboard as component };

//# sourceMappingURL=products-BafZ7iY1.js.map
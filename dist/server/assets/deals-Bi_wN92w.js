import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as listDealPackagesFn, f as redeemMarketDealFn, n as createMarketDealFn, s as listMarketDealsFn } from "./market-function-CiVgOYYH.js";
import { t as PageAd } from "./page-ad-pyF5nFXv.js";
//#region src/routes/market/deals.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(c) {
	return `${(c / 100).toLocaleString()} KES`;
}
function DealsPage() {
	const [deals, setDeals] = (0, import_react.useState)([]);
	const [packages, setPackages] = (0, import_react.useState)([]);
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [packageId, setPackageId] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [desc, setDesc] = (0, import_react.useState)("");
	const [orig, setOrig] = (0, import_react.useState)("");
	const [deal, setDeal] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		listMarketDealsFn().then((r) => setDeals(r.deals || []));
		listDealPackagesFn().then((r) => {
			setPackages(r.packages || []);
			if (r.packages?.[0]) setPackageId(r.packages[0].id);
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/market",
				className: "text-sm text-claret",
				children: "← Market"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Local deals & coupons"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Merchants pay for placement. Platform takes a percentage of each redemption."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "market",
				className: "my-6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "rounded border border-line px-2 py-1",
					value: payMethod,
					onChange: (e) => setPayMethod(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "mpesa",
						children: "M-Pesa"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "wallet",
						children: "Wallet"
					})]
				}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "rounded border border-line px-2 py-1",
					placeholder: "2547…",
					value: phone,
					onChange: (e) => setPhone(e.target.value)
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4",
				children: [deals.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
					className: "rounded-xl border border-line bg-card p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: d.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: d.shopName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-mute line-clamp-2",
								children: d.description
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-claret",
									children: money(d.dealPriceCents)
								}),
								d.originalPriceCents > d.dealPriceCents ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-mute line-through",
									children: money(d.originalPriceCents)
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "mt-2 rounded bg-claret px-3 py-1 text-sm text-white",
									onClick: () => void redeemMarketDealFn({ data: {
										dealId: d.id,
										payMethod,
										phone
									} }).then((r) => setMsg(r.message + (r.couponCode ? ` Code: ${r.couponCode}` : ""))).catch((e) => setErr(e instanceof Error ? e.message : "Failed")),
									children: "Redeem"
								})
							]
						})]
					})
				}, d.id)), !deals.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-mute",
					children: "No active deals."
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12 rounded-xl border border-line bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Merchants: place a deal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute",
						children: "Requires verified seller + active plan."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							createMarketDealFn({ data: {
								packageId,
								title,
								description: desc,
								originalPriceCents: Math.round((Number(orig) || 0) * 100),
								dealPriceCents: Math.round((Number(deal) || 0) * 100),
								couponCode: code,
								payMethod,
								phone
							} }).then((r) => {
								setMsg(r.message);
								listMarketDealsFn().then((x) => setDeals(x.deals || []));
							}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								value: packageId,
								onChange: (e) => setPackageId(e.target.value),
								children: packages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: p.id,
									children: [
										p.name,
										" — ",
										money(p.priceCents)
									]
								}, p.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Deal title",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								rows: 2,
								placeholder: "Description",
								value: desc,
								onChange: (e) => setDesc(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-1/2 rounded border border-line px-3 py-2 text-sm",
									placeholder: "Original price",
									value: orig,
									onChange: (e) => setOrig(e.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-1/2 rounded border border-line px-3 py-2 text-sm",
									placeholder: "Deal price",
									value: deal,
									onChange: (e) => setDeal(e.target.value),
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Coupon code (optional)",
								value: code,
								onChange: (e) => setCode(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
								children: "Pay & publish deal"
							})
						]
					})
				]
			}),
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
export { DealsPage as component };

//# sourceMappingURL=deals-Bi_wN92w.js.map
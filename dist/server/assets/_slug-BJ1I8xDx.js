import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as getMarketListingFn, t as buyMarketListingFn } from "./market-function-DcIPUp7A.js";
import { t as Route } from "./_slug-CAkbx19w.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
//#region src/routes/market/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents) {
	return `KSh ${(cents / 100).toLocaleString()}`;
}
function ListingDetail() {
	const { slug } = Route.useParams();
	const [listing, setListing] = (0, import_react.useState)(null);
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [img, setImg] = (0, import_react.useState)(0);
	const [qty, setQty] = (0, import_react.useState)(1);
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getMarketListingFn({ data: { idOrSlug: slug } }).then((r) => {
			setListing(r.listing);
			setSettings(r.settings);
		}).catch((e) => setErr(e instanceof Error ? e.message : "Not found"));
	}, [slug]);
	if (err && !listing) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: err
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/market",
			className: "mt-4 inline-block text-claret underline",
			children: "Back to Market"
		})]
	});
	if (!listing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-center text-mute",
		children: "Loading…"
	});
	const hasOffer = listing.compareAtCents > listing.priceCents;
	const images = listing.images?.length ? listing.images : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-paper pb-28 text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-card px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/market",
					className: "text-claret",
					children: "←"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "line-clamp-1 flex-1 text-sm font-medium",
					children: listing.title
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative bg-card",
				children: [
					images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						loading: "lazy",
						decoding: "async",
						src: images[img] || images[0],
						alt: "",
						className: "mx-auto max-h-[420px] w-full max-w-lg object-contain"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-64 items-center justify-center text-6xl",
						children: "📦"
					}),
					hasOffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute left-3 top-3 rounded bg-claret px-2 py-1 text-xs font-bold text-paper",
						children: [
							"-",
							listing.discountPercent,
							"% OFF"
						]
					}) : null,
					images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center gap-1.5 pb-3",
						children: images.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setImg(i),
							className: `h-1.5 w-1.5 rounded-full ${i === img ? "bg-claret" : "bg-line"}`
						}, i))
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-lg px-4 py-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold text-claret",
							children: money(listing.priceCents)
						}), hasOffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute line-through",
							children: money(listing.compareAtCents)
						}) : null]
					}),
					(listing.isPromotion || hasOffer) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs font-semibold text-claret",
						children: "【Promotion】 Limited offer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-lg font-semibold leading-snug",
						children: listing.title
					}),
					(listing.ratingCount > 0 || listing.ratingAvg > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-brass",
						children: ["★".repeat(Math.min(5, Math.round(listing.ratingAvg || 5))), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-1 text-mute",
							children: [
								"(",
								listing.ratingCount,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-1.5",
						children: [
							listing.sellerVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded bg-brass/15 px-2 py-0.5 text-[11px] font-semibold text-brass",
								children: "Verified seller"
							}) : null,
							listing.badgeText ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded bg-claret/10 px-2 py-0.5 text-[11px] font-semibold text-claret",
								children: listing.badgeText
							}) : null,
							listing.brandName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded border border-line px-2 py-0.5 text-[11px]",
								children: listing.brandName
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-brass",
						children: [
							"⚡ ",
							listing.fulfilledBy || listing.shopName,
							listing.locationName ? ` · ${listing.locationName}` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs capitalize text-mute",
						children: [
							listing.condition,
							" · ",
							listing.categoryName,
							" · ",
							listing.quantity,
							" left"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-5 rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-bold text-claret",
							children: "Description"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink",
							children: listing.description || "No description provided."
						})]
					}),
					settings?.adsEnabled !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "market",
						className: "mt-6"
					}) : null
				]
			}),
			listing.status === "active" && listing.quantity > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed bottom-0 left-0 right-0 z-20 border-t border-line bg-card px-3 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex flex-wrap items-center gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-1",
									children: ["Qty", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 1,
										max: listing.quantity,
										className: "w-14 rounded border border-line px-1 py-1",
										value: qty,
										onChange: (e) => setQty(Number(e.target.value) || 1)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "rounded border border-line px-2 py-1",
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
											children: "Other"
										})
									]
								}),
								payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "min-w-[100px] flex-1 rounded border border-line px-2 py-1",
									placeholder: "2547…",
									value: phone,
									onChange: (e) => setPhone(e.target.value)
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							className: "w-full rounded-full bg-claret py-3 text-sm font-bold text-paper disabled:opacity-50",
							onClick: () => {
								setBusy(true);
								setErr("");
								buyMarketListingFn({ data: {
									listingId: listing.id,
									quantity: qty,
									payMethod,
									phone
								} }).then((r) => setMsg(r.message)).catch((e) => setErr(e instanceof Error ? e.message : "Purchase failed")).finally(() => setBusy(false));
							},
							children: busy ? "Processing…" : `Buy now · ${money(listing.priceCents * qty)}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-center text-[10px] text-mute",
							children: [
								"Platform fee ~",
								((settings?.saleFeeBps || 1e3) / 100).toFixed(0),
								"% · seller paid the rest"
							]
						}),
						msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-center text-xs text-emerald-800",
							children: msg
						}) : null,
						err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-center text-xs text-red-700",
							children: err
						}) : null
					]
				})
			}) : null
		]
	});
}
//#endregion
export { ListingDetail as component };

//# sourceMappingURL=_slug-BJ1I8xDx.js.map
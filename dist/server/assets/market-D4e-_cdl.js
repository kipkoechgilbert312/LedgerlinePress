import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as listMarketListingsFn, s as listMarketDealsFn, u as marketSettingsFn } from "./market-function-DhBdm7uz.js";
import { t as PageAd } from "./page-ad-CtT_4hfD.js";
//#region src/routes/market/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents) {
	return `KSh ${(cents / 100).toLocaleString()}`;
}
function Stars({ avg, count }) {
	const full = Math.min(5, Math.round(avg || 0));
	if (!count && !avg) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-1 flex items-center gap-0.5 text-[11px] text-brass",
		children: [
			"★".repeat(full || 5),
			"☆".repeat(Math.max(0, 5 - (full || 5))),
			count ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "ml-1 text-mute",
				children: [
					"(",
					count,
					")"
				]
			}) : null
		]
	});
}
function ProductCard({ l }) {
	const hasOffer = l.compareAtCents > l.priceCents;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "flex flex-col overflow-hidden rounded-xl border border-line bg-card shadow-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/market/$slug",
			params: { slug: l.slug },
			className: "relative block",
			children: [
				l.images?.[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: l.images[0],
					alt: "",
					className: "aspect-square w-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex aspect-square items-center justify-center bg-paper text-4xl",
					children: "📦"
				}),
				hasOffer || l.isPromotion ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute left-2 top-2 rounded bg-claret px-1.5 py-0.5 text-[10px] font-bold text-paper",
					children: l.discountPercent ? `-${l.discountPercent}%` : "Offer"
				}) : null,
				l.isFeatured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-2 top-2 rounded bg-brass px-1.5 py-0.5 text-[10px] font-bold text-paper",
					children: "Featured"
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col p-2.5",
			children: [
				l.isPromotion || hasOffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-semibold text-claret",
					children: "【Promotion】"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "line-clamp-2 text-[13px] font-medium leading-snug text-ink",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/market/$slug",
						params: { slug: l.slug },
						className: "hover:text-claret",
						children: l.title
					})
				}),
				l.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 line-clamp-2 text-[11px] leading-snug text-mute",
					children: l.description
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-base font-bold text-ink",
					children: money(l.priceCents)
				}),
				hasOffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute line-through",
					children: money(l.compareAtCents)
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
					avg: l.ratingAvg,
					count: l.ratingCount
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1.5 flex flex-wrap gap-1",
					children: [l.badgeText || l.sellerVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded bg-brass/15 px-1.5 py-0.5 text-[10px] font-semibold text-brass",
						children: l.badgeText || "Verified"
					}) : null, l.brandName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded bg-claret/10 px-1.5 py-0.5 text-[10px] font-semibold text-claret",
						children: l.brandName
					}) : null]
				}),
				(l.fulfilledBy || l.shopName) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-[10px] text-brass",
					children: ["⚡ ", l.fulfilledBy || l.shopName]
				})
			]
		})]
	});
}
function MarketPage() {
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [listings, setListings] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [deals, setDeals] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	async function load() {
		setLoading(true);
		try {
			const [s, list, d] = await Promise.all([
				marketSettingsFn(),
				listMarketListingsFn({ data: {
					q: q || void 0,
					category: category || void 0,
					limit: 48
				} }),
				listMarketDealsFn()
			]);
			setSettings(s);
			setListings(list.listings || []);
			setCategories(list.categories || []);
			setDeals(d.deals || []);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [category]);
	if (settings && !settings.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl text-claret",
			children: "Market"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-mute",
			children: "Marketplace is currently closed."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-paper pb-20 text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky top-0 z-20 border-b border-line bg-card/95 px-3 py-2 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex flex-1 items-center gap-2 rounded-full border border-line bg-paper px-3 py-2",
						onSubmit: (e) => {
							e.preventDefault();
							load();
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-mute",
							children: "⌕"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full bg-transparent text-sm outline-none placeholder:text-mute",
							placeholder: "Search products, brands…",
							value: q,
							onChange: (e) => setQ(e.target.value)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/market/dashboard",
						className: "shrink-0 rounded-full bg-claret px-3 py-2 text-xs font-semibold text-paper",
						children: "Sell"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-3 py-4",
				children: [
					settings?.adsEnabled !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "market",
						className: "mb-4"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-5 gap-2 sm:grid-cols-5 md:grid-cols-10",
							children: categories.slice(0, 10).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setCategory(c.slug === category ? "" : c.slug),
								className: `flex flex-col items-center gap-1 rounded-xl p-2 text-center transition ${category === c.slug ? "bg-claret/10 ring-1 ring-claret" : "bg-card hover:bg-claret/5"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-paper text-2xl shadow-sm ring-1 ring-line",
									children: c.icon
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "line-clamp-2 text-[10px] font-medium leading-tight text-ink",
									children: c.name
								})]
							}, c.id))
						}), categories.length > 10 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex gap-2 overflow-x-auto pb-1",
							children: categories.slice(10).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setCategory(c.slug === category ? "" : c.slug),
								className: `shrink-0 rounded-full border px-3 py-1 text-xs ${category === c.slug ? "border-claret bg-claret text-paper" : "border-line bg-card text-ink"}`,
								children: [
									c.icon,
									" ",
									c.name
								]
							}, c.id))
						}) : null]
					}),
					deals.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-bold text-claret",
								children: "🔥 Today's offers"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/market/deals",
								className: "text-xs font-semibold text-claret",
								children: "See all →"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-3 overflow-x-auto pb-2",
							children: deals.slice(0, 10).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-36 shrink-0 overflow-hidden rounded-xl border border-line bg-card",
								children: [d.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: d.imageUrl,
									alt: "",
									className: "h-28 w-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-28 items-center justify-center bg-paper text-2xl",
									children: "🏷️"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "line-clamp-2 text-[11px] font-medium",
											children: d.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-sm font-bold text-claret",
											children: money(d.dealPriceCents)
										}),
										d.originalPriceCents > d.dealPriceCents ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-mute line-through",
											children: money(d.originalPriceCents)
										}) : null
									]
								})]
							}, d.id))
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex gap-3 overflow-x-auto border-b border-line text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCategory(""),
							className: `shrink-0 border-b-2 pb-2 ${!category ? "border-claret text-claret" : "border-transparent text-mute"}`,
							children: "All"
						}), categories.slice(0, 8).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCategory(c.slug),
							className: `shrink-0 border-b-2 pb-2 ${category === c.slug ? "border-claret text-claret" : "border-transparent text-mute"}`,
							children: c.name
						}, c.id))]
					}),
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-12 text-center text-sm text-mute",
						children: "Loading products…"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4",
						children: listings.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCard, { l }, l.id))
					}),
					!loading && !listings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "py-16 text-center text-sm text-mute",
						children: [
							"No products yet.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/market/sell",
								className: "font-semibold text-claret",
								children: "Start selling"
							})
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-lg items-stretch justify-around py-1.5 text-[10px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/market",
							className: "flex flex-col items-center gap-0.5 px-3 py-1 text-claret",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg",
								children: "⌂"
							}), "Home"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setCategory(""),
							className: "flex flex-col items-center gap-0.5 px-3 py-1 text-mute",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg",
								children: "▦"
							}), "Category"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/messages",
							className: "flex flex-col items-center gap-0.5 px-3 py-1 text-mute",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg",
								children: "💬"
							}), "Message"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/market/dashboard",
							className: "flex flex-col items-center gap-0.5 px-3 py-1 text-mute",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg",
								children: "🛒"
							}), "Sell"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/account",
							className: "flex flex-col items-center gap-0.5 px-3 py-1 text-mute",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg",
								children: "☺"
							}), "Account"]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { MarketPage as component };

//# sourceMappingURL=market-D4e-_cdl.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { d as myMarketDashboardFn, h as updateSellerProfileFn, l as listSellerPlansFn, m as subscribeSellerPlanFn, o as listMarketCategoriesFn, p as submitMarketVerificationFn, r as createMarketListingFn } from "./market-function-DhBdm7uz.js";
//#region src/routes/market/dashboard.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(c) {
	return `${(c / 100).toLocaleString()} KES`;
}
function SellerDashboard() {
	const [data, setData] = (0, import_react.useState)(null);
	const [plans, setPlans] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [err, setErr] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [idUrl, setIdUrl] = (0, import_react.useState)("");
	const [biz, setBiz] = (0, import_react.useState)("");
	const [shopName, setShopName] = (0, import_react.useState)("");
	const [shopBio, setShopBio] = (0, import_react.useState)("");
	const [payPhone, setPayPhone] = (0, import_react.useState)("");
	const [payTill, setPayTill] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [desc, setDesc] = (0, import_react.useState)("");
	const [cat, setCat] = (0, import_react.useState)("mc_electronics");
	const [price, setPrice] = (0, import_react.useState)("");
	const [compareAt, setCompareAt] = (0, import_react.useState)("");
	const [images, setImages] = (0, import_react.useState)("");
	const [location, setLocation] = (0, import_react.useState)("");
	async function refresh() {
		try {
			const [d, p, c] = await Promise.all([
				myMarketDashboardFn(),
				listSellerPlansFn(),
				listMarketCategoriesFn()
			]);
			setData(d);
			setPlans(p.plans || []);
			setCategories(c.categories || []);
			setShopName(d.shopName || "");
			setShopBio(d.shopBio || "");
			setPayPhone(d.payPhone || "");
			setPayTill(d.payTill || "");
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Sign in required");
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	if (err && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: err
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "/login",
			className: "mt-4 inline-block text-claret underline",
			children: "Sign in"
		})]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-center text-mute",
		children: "Loading…"
	});
	const subActive = data.subUntil && new Date(data.subUntil) > /* @__PURE__ */ new Date();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/market",
				className: "text-sm text-claret",
				children: "← Market"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Seller dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-mute",
				children: [
					"Verified: ",
					data.verified ? "Yes ✓" : data.verificationStatus || "No",
					" · Plan:",
					" ",
					subActive ? `active until ${String(data.subUntil).slice(0, 10)}` : "none"
				]
			}),
			!data.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 rounded-xl border border-line bg-card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Verify to sell"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 space-y-2",
					onSubmit: (e) => {
						e.preventDefault();
						submitMarketVerificationFn({ data: {
							fullName,
							idDocumentUrl: idUrl,
							businessName: biz
						} }).then((r) => setMsg(r.message)).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Full legal name",
							value: fullName,
							onChange: (e) => setFullName(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Shop / business name",
							value: biz,
							onChange: (e) => setBiz(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "ID document image URL",
							value: idUrl,
							onChange: (e) => setIdUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-white",
							children: "Submit verification"
						})
					]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 rounded-xl border border-line bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Shop & payout details"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute",
						children: "Buyers pay the platform; your net (after fee) is credited to your wallet. You can also publish till/phone for off-platform notes."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							updateSellerProfileFn({ data: {
								shopName,
								shopBio,
								payMethod: "wallet",
								payPhone,
								payTill
							} }).then(() => setMsg("Shop profile saved.")).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Shop name",
								value: shopName,
								onChange: (e) => setShopName(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								rows: 2,
								placeholder: "About your shop",
								value: shopBio,
								onChange: (e) => setShopBio(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "M-Pesa phone (display)",
								value: payPhone,
								onChange: (e) => setPayPhone(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Till number (optional)",
								value: payTill,
								onChange: (e) => setPayTill(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
								children: "Save"
							})
						]
					})
				]
			}),
			!subActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Seller plans"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2 text-sm",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid gap-3",
						children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-xl border border-line p-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: p.description
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: money(p.priceCents)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "mt-1 rounded bg-claret px-3 py-1 text-white",
									onClick: () => void subscribeSellerPlanFn({ data: {
										planId: p.id,
										payMethod,
										phone
									} }).then((r) => {
										setMsg(r.message);
										refresh();
									}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed")),
									children: "Subscribe"
								})]
							})]
						}, p.id))
					})
				]
			}) : null,
			data.verified && subActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-xl border border-line bg-card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "New listing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 space-y-2",
					onSubmit: (e) => {
						e.preventDefault();
						if (desc.trim().length < 20) {
							setErr("Every item must have a description (at least 20 characters).");
							return;
						}
						createMarketListingFn({ data: {
							title,
							description: desc,
							categoryId: cat,
							priceCents: Math.round((Number(price) || 0) * 100),
							compareAtCents: Math.round((Number(compareAt) || 0) * 100),
							isPromotion: Boolean(compareAt && Number(compareAt) > Number(price)),
							images: images.split("\n").map((u) => u.trim()).filter(Boolean),
							locationName: location,
							payMethod,
							phone
						} }).then((r) => {
							setMsg(r.message);
							setTitle("");
							setDesc("");
							setPrice("");
							setImages("");
							refresh();
						}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Product title",
							value: title,
							onChange: (e) => setTitle(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							rows: 5,
							placeholder: "Full description (required) — condition, specs, what is included, size, brand, defects if any",
							value: desc,
							onChange: (e) => setDesc(e.target.value),
							required: true,
							minLength: 20
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-mute",
							children: [
								"Every item must have a description (min 20 characters). ",
								desc.trim().length,
								"/20+"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							value: cat,
							onChange: (e) => setCat(e.target.value),
							children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c.id,
								children: [
									c.icon,
									" ",
									c.name
								]
							}, c.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Sale price (KES)",
							value: price,
							onChange: (e) => setPrice(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Original price before discount (optional)",
							value: compareAt,
							onChange: (e) => setCompareAt(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Location",
							value: location,
							onChange: (e) => setLocation(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							rows: 2,
							placeholder: "Image URLs (one per line) — real product photos",
							value: images,
							onChange: (e) => setImages(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-white",
							children: "Publish listing"
						})
					]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Your listings"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-2 text-sm",
					children: (data.listings || []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between border-b border-line py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							l.title,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-mute",
								children: [
									"(",
									l.status,
									")"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [money(l.priceCents), l.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/market/${l.slug}`,
							className: "ml-2 text-claret",
							children: "View"
						}) : null] })]
					}, l.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Recent orders"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: (data.orders || []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between border-b border-line py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							o.role,
							" · ",
							o.status
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [money(o.grossCents), o.role === "seller" ? ` · net ${money(o.netCents)}` : ""] })]
					}, o.id))
				})]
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
export { SellerDashboard as component };

//# sourceMappingURL=dashboard-CKdYLUL4.js.map
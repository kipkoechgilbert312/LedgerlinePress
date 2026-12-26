import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/service-offers-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var adminListServiceOffersFn = createServerFn({ method: "GET" }).handler(createSsrRpc("9e500f5185e3a0c8a1a8e4861c5e368630d0aca93852a45738803f71d474ad42"));
var adminUpsertCatalogPriceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d94096eac6a4b9d49cd3e9ab6eb67396e416238847efd51f6e107f19c1bb0011"));
var adminSaveDiscountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("092b597058c24f4e2814a23eb98690fe0822f8a84dac49cbdac79ebff9533fb5"));
var adminSaveCouponFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d4d3efc65d996e1317a22e20638cd11224807d6853836ccb0916a93f75e32b57"));
var adminSaveTrialFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("35f868d025c7704415b885c555c050cd9e7847e75b661a1af464450472599e03"));
var adminSaveFreeGrantFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("357ceec2fcfc1f7cd032583ea3a3f9dc575eb3ef979ae819939f445987df1818"));
var adminDeactivateOfferFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7f3dca99cc905eda82d4933e1280e1f357474d11b31526d1bf1720253235f9ed"));
//#endregion
//#region src/routes/desk/offers.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function DeskOffersPage() {
	const [catalog, setCatalog] = (0, import_react.useState)([]);
	const [discounts, setDiscounts] = (0, import_react.useState)([]);
	const [coupons, setCoupons] = (0, import_react.useState)([]);
	const [trials, setTrials] = (0, import_react.useState)([]);
	const [freeGrants, setFreeGrants] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [svc, setSvc] = (0, import_react.useState)("premium");
	const [dType, setDType] = (0, import_react.useState)("percent");
	const [dVal, setDVal] = (0, import_react.useState)("20");
	const [dName, setDName] = (0, import_react.useState)("Launch offer");
	const [dEnd, setDEnd] = (0, import_react.useState)("");
	const [cCode, setCCode] = (0, import_react.useState)("");
	const [cType, setCType] = (0, import_react.useState)("percent");
	const [cVal, setCVal] = (0, import_react.useState)("15");
	const [cSvc, setCSvc] = (0, import_react.useState)("");
	const [cEnd, setCEnd] = (0, import_react.useState)("");
	const [tDays, setTDays] = (0, import_react.useState)("7");
	const [tSvc, setTSvc] = (0, import_react.useState)("premium");
	const [fSvc, setFSvc] = (0, import_react.useState)("premium");
	const [fUser, setFUser] = (0, import_react.useState)("");
	const [fEnd, setFEnd] = (0, import_react.useState)("");
	async function reload() {
		const r = await adminListServiceOffersFn();
		setCatalog(r.catalog || []);
		setDiscounts(r.discounts || []);
		setCoupons(r.coupons || []);
		setTrials(r.trials || []);
		setFreeGrants(r.freeGrants || []);
		if (!svc && r.catalog?.[0]) setSvc(r.catalog[0].service_key);
	}
	(0, import_react.useEffect)(() => {
		reload().catch(() => void 0);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-8 space-y-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl",
					children: "Discounts, coupons & trials"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Admin-only: % or fixed discounts with end date, coupon codes, free trials, free access. Checkout shows original price struck through and the discounted amount."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/desk/features",
					className: "text-sm text-teal-800 underline",
					children: "Features"
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-green-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl",
				children: "Services catalog"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-1 text-sm",
				children: catalog.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-2 border-b border-line py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-40 font-medium",
							children: c.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "text-xs text-mute",
							children: c.service_key
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-28",
							type: "number",
							defaultValue: Number(c.base_price_cents || 0) / 100,
							onBlur: (e) => void adminUpsertCatalogPriceFn({ data: {
								serviceKey: c.service_key,
								basePriceCents: Math.round(parseFloat(e.target.value || "0") * 100)
							} }).then(() => setMsg("Price updated"))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-mute",
							children: "KES"
						}),
						c.is_premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] bg-amber-100 text-amber-900 px-1 rounded",
							children: "premium"
						}) : null,
						c.requires_deposit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] bg-slate-100 px-1 rounded",
							children: "deposit"
						}) : null
					]
				}, c.service_key))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl",
						children: "New discount (period offer)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: inputClass,
								value: svc,
								onChange: (e) => setSvc(e.target.value),
								children: catalog.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.service_key,
									children: c.label
								}, c.service_key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Offer name",
								value: dName,
								onChange: (e) => setDName(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: dType,
								onChange: (e) => setDType(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "percent",
										children: "Percent off"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "fixed",
										children: "Fixed KES off"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "free",
										children: "Make free"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "number",
								value: dVal,
								onChange: (e) => setDVal(e.target.value),
								placeholder: dType === "fixed" ? "KES" : "%",
								disabled: dType === "free"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "datetime-local",
								value: dEnd,
								onChange: (e) => setDEnd(e.target.value),
								title: "Ends at"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void adminSaveDiscountFn({ data: {
							serviceKey: svc,
							name: dName,
							discountType: dType,
							discountValue: dType === "fixed" ? Math.round(parseFloat(dVal || "0") * 100) : parseInt(dVal || "0", 10),
							endsAt: dEnd ? new Date(dEnd).toISOString() : null,
							active: true
						} }).then(() => {
							setMsg("Discount saved");
							return reload();
						}),
						children: "Save discount"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm space-y-1 max-h-40 overflow-y-auto",
						children: discounts.filter((d) => d.active).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								d.service_key,
								": ",
								d.name || d.discount_type,
								" ",
								d.discount_type === "percent" ? `${d.discount_value}%` : d.discount_type === "free" ? "FREE" : `KSh ${d.discount_value / 100}`,
								d.ends_at ? ` · until ${new Date(d.ends_at).toLocaleString()}` : ""
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs underline",
								onClick: () => void adminDeactivateOfferFn({ data: {
									kind: "discount",
									id: d.id
								} }).then(() => reload()),
								children: "Off"
							})]
						}, d.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl",
						children: "Coupon codes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "CODE",
								value: cCode,
								onChange: (e) => setCCode(e.target.value.toUpperCase())
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: cSvc,
								onChange: (e) => setCSvc(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Any service"
								}), catalog.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.service_key,
									children: c.label
								}, c.service_key))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: cType,
								onChange: (e) => setCType(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "percent",
										children: "Percent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "fixed",
										children: "Fixed KES"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "free",
										children: "Free"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "number",
								value: cVal,
								onChange: (e) => setCVal(e.target.value),
								disabled: cType === "free"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "datetime-local",
								value: cEnd,
								onChange: (e) => setCEnd(e.target.value)
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void adminSaveCouponFn({ data: {
							code: cCode,
							serviceKey: cSvc,
							discountType: cType,
							discountValue: cType === "fixed" ? Math.round(parseFloat(cVal || "0") * 100) : parseInt(cVal || "0", 10),
							endsAt: cEnd ? new Date(cEnd).toISOString() : null,
							name: cCode
						} }).then((r) => {
							setMsg("Coupon " + r.code);
							return reload();
						}),
						children: "Create coupon"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm space-y-1 max-h-40 overflow-y-auto",
						children: coupons.filter((c) => c.active).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.code }),
								" · ",
								c.service_key || "any",
								" · ",
								c.discount_type,
								" ",
								c.discount_value,
								c.ends_at ? ` · until ${new Date(c.ends_at).toLocaleDateString()}` : "",
								" · used ",
								c.used_count
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs underline",
								onClick: () => void adminDeactivateOfferFn({ data: {
									kind: "coupon",
									id: c.id
								} }).then(() => reload()),
								children: "Off"
							})]
						}, c.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl",
						children: "Trial period"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: inputClass,
								value: tSvc,
								onChange: (e) => setTSvc(e.target.value),
								children: catalog.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.service_key,
									children: c.label
								}, c.service_key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-24",
								type: "number",
								value: tDays,
								onChange: (e) => setTDays(e.target.value),
								title: "Days"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								onClick: () => void adminSaveTrialFn({ data: {
									serviceKey: tSvc,
									trialDays: parseInt(tDays || "7", 10),
									name: `${tDays}-day trial`
								} }).then(() => {
									setMsg("Trial offer saved");
									return reload();
								}),
								children: "Offer trial"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm space-y-1",
						children: trials.filter((t) => t.active).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								t.service_key,
								": ",
								t.trial_days,
								" days · started ",
								t.started_count
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs underline",
								onClick: () => void adminDeactivateOfferFn({ data: {
									kind: "trial",
									id: t.id
								} }).then(() => reload()),
								children: "Off"
							})]
						}, t.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl",
						children: "Free access grant"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Leave user ID empty for sitewide free while active."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: inputClass,
								value: fSvc,
								onChange: (e) => setFSvc(e.target.value),
								children: catalog.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.service_key,
									children: c.label
								}, c.service_key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "User ID (optional)",
								value: fUser,
								onChange: (e) => setFUser(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "datetime-local",
								value: fEnd,
								onChange: (e) => setFEnd(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								onClick: () => void adminSaveFreeGrantFn({ data: {
									serviceKey: fSvc,
									userId: fUser || "",
									name: "Complimentary access",
									endsAt: fEnd ? new Date(fEnd).toISOString() : null
								} }).then(() => {
									setMsg("Free grant saved");
									return reload();
								}),
								children: "Grant free"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm space-y-1",
						children: freeGrants.filter((g) => g.active).map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								g.service_key,
								" · ",
								g.user_id || "everyone",
								g.ends_at ? ` · until ${new Date(g.ends_at).toLocaleDateString()}` : ""
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs underline",
								onClick: () => void adminDeactivateOfferFn({ data: {
									kind: "free",
									id: g.id
								} }).then(() => reload()),
								children: "Off"
							})]
						}, g.id))
					})
				]
			})
		]
	});
}
//#endregion
export { DeskOffersPage as component };

//# sourceMappingURL=offers-DKWwpBMF.js.map
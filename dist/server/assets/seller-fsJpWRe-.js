import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
import { a as sellerSetTrackingFn, i as sellerSaveProductFn, n as saveSellerPayoutFn, o as submitSellerVerificationFn, r as sellerMiniShopDashboardFn } from "./minishop-complete-function-D3ZO__7O.js";
//#region src/routes/market/seller.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SellerHub() {
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [title, setTitle] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("");
	const [desc, setDesc] = (0, import_react.useState)("");
	const [disc, setDisc] = (0, import_react.useState)("0");
	const [deliveryMode, setDeliveryMode] = (0, import_react.useState)("free");
	const [deliveryFee, setDeliveryFee] = (0, import_react.useState)("0");
	const [deliveryNote, setDeliveryNote] = (0, import_react.useState)("We deliver countrywide");
	async function load() {
		setData(await sellerMiniShopDashboardFn().catch(() => null));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const verified = !!data?.profile?.market_verified;
	const s = data?.stats || {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Seller dashboard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-mute",
					children: [
						data?.profile?.market_shop_name || "Your shop",
						" ·",
						" ",
						verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-teal-800",
							children: "Verified"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-amber-700",
							children: "Verification required to list"
						})
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/market",
					className: "text-sm underline",
					children: "Mini shop"
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: [
					"overview",
					"verify",
					"products",
					"orders",
					"payout"
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rounded-full px-3 py-1 text-xs capitalize " + (tab === t ? "bg-claret text-white" : "bg-muted"),
					onClick: () => setTab(t),
					children: t
				}, t))
			}),
			tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
				children: [
					["Products", s.products],
					["Views", s.views],
					["Clicks", s.clicks],
					["Shares", s.shares]
				].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-semibold tabular-nums",
						children: v ?? 0
					})]
				}, String(k)))
			}) : null,
			tab === "verify" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "LedgerlinePress reviews business details, KRA PIN, registration, and ID when enabled."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SellerVerifyForm, { onDone: (m) => {
					setMsg(m);
					load();
				} })]
			}) : null,
			tab === "products" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-3",
				children: [!verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-amber-800",
					children: "Complete verification before listing."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Product title",
						value: title,
						onChange: (e) => setTitle(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: inputClass + " min-h-[80px]",
						placeholder: "Description",
						value: desc,
						onChange: (e) => setDesc(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Price (KES)",
							value: price,
							onChange: (e) => setPrice(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Discount %",
							value: disc,
							onChange: (e) => setDisc(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass,
						value: deliveryMode,
						onChange: (e) => setDeliveryMode(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "none",
								children: "No delivery info"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "free",
								children: "Free delivery"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "paid",
								children: "Buyer pays delivery fee"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "seller_arranged",
								children: "Seller arranges"
							})
						]
					}),
					deliveryMode === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Delivery fee (KES)",
						value: deliveryFee,
						onChange: (e) => setDeliveryFee(e.target.value)
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Delivery note e.g. countrywide",
						value: deliveryNote,
						onChange: (e) => setDeliveryNote(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void sellerSaveProductFn({ data: {
							title,
							description: desc,
							priceCents: Math.round(Number(price) * 100) || 0,
							discountPercent: Number(disc) || 0,
							deliveryMode,
							deliveryFeeCents: Math.round(Number(deliveryFee) * 100) || 0,
							deliveryNote,
							imagesJson: "[]"
						} }).then(() => {
							setMsg("Product saved");
							setTitle("");
							return load();
						}).catch((e) => setMsg(e?.message || "Failed")),
						children: "Save product"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 text-sm space-y-1",
					children: (data?.products || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "border-b py-1 flex justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							p.title,
							" · ",
							(p.price_cents / 100).toFixed(0),
							" KES",
							p.discount_percent ? ` (−${p.discount_percent}%)` : ""
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-mute",
							children: [
								p.views,
								"v · ",
								p.clicks,
								"c · ",
								p.shares,
								"s"
							]
						})]
					}, p.id))
				})]
			}) : null,
			tab === "orders" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-3",
				children: [(data?.orders || []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderShipCard, {
					order: o,
					onDone: () => {
						setMsg("Tracking saved");
						load();
					}
				}, o.id)), !data?.orders?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "No orders yet."
				}) : null]
			}) : null,
			tab === "payout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "Buyers pay LedgerlinePress. We credit your M-Pesa phone, till, or paybill after the platform fee — not a direct buyer-to-you checkout."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutForm, {
					profile: data?.profile,
					onDone: () => {
						setMsg("Payout details saved");
						load();
					}
				})]
			}) : null
		]
	}) });
}
function SellerVerifyForm({ onDone }) {
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [businessName, setBusinessName] = (0, import_react.useState)("");
	const [kra, setKra] = (0, import_react.useState)("");
	const [reg, setReg] = (0, import_react.useState)("");
	const [loc, setLoc] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [idFront, setIdFront] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Full name",
				value: fullName,
				onChange: (e) => setFullName(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Business name",
				value: businessName,
				onChange: (e) => setBusinessName(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "KRA PIN",
				value: kra,
				onChange: (e) => setKra(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Business registration number",
				value: reg,
				onChange: (e) => setReg(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Business location",
				value: loc,
				onChange: (e) => setLoc(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Phone",
				value: phone,
				onChange: (e) => setPhone(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "ID document URL (front)",
				value: idFront,
				onChange: (e) => setIdFront(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass,
				onClick: () => void submitSellerVerificationFn({ data: {
					fullName,
					businessName,
					kraPin: kra,
					businessRegNo: reg,
					businessLocation: loc,
					phone,
					idFrontUrl: idFront
				} }).then((r) => onDone(r.message)).catch((e) => onDone(e?.message || "Failed")),
				children: "Submit verification"
			})
		]
	});
}
function PayoutForm({ profile, onDone }) {
	const [method, setMethod] = (0, import_react.useState)(profile?.market_pay_method || "mpesa_phone");
	const [phone, setPhone] = (0, import_react.useState)(profile?.market_pay_phone || "");
	const [till, setTill] = (0, import_react.useState)(profile?.market_pay_till || "");
	const [account, setAccount] = (0, import_react.useState)(profile?.market_pay_account || "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: inputClass,
				value: method,
				onChange: (e) => setMethod(e.target.value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "mpesa_phone",
						children: "M-Pesa phone"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "till",
						children: "Till number"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "paybill",
						children: "Paybill"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Phone",
				value: phone,
				onChange: (e) => setPhone(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Till / Paybill",
				value: till,
				onChange: (e) => setTill(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "Account (paybill)",
				value: account,
				onChange: (e) => setAccount(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass,
				onClick: () => void saveSellerPayoutFn({ data: {
					method,
					phone,
					till,
					account,
					paybill: till
				} }).then(onDone),
				children: "Save payout"
			})
		]
	});
}
function OrderShipCard({ order, onDone }) {
	const [courier, setCourier] = (0, import_react.useState)("");
	const [cphone, setCphone] = (0, import_react.useState)("");
	const [driver, setDriver] = (0, import_react.useState)("");
	const [dphone, setDphone] = (0, import_react.useState)("");
	const [vehicle, setVehicle] = (0, import_react.useState)("");
	const [track, setTrack] = (0, import_react.useState)(order.tracking_number || "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border rounded-xl p-3 text-sm space-y-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-medium",
				children: [
					order.order_number,
					" · ",
					order.status,
					" · ",
					(order.total_cents / 100).toFixed(0),
					" KES"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-mute",
				children: [
					"Ship to ",
					order.buyer_name,
					" · ",
					order.ship_address,
					" · ",
					order.buyer_phone
				]
			}),
			[
				"preparing",
				"paid_held",
				"in_transit"
			].includes(order.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid sm:grid-cols-2 gap-1 mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Courier",
						value: courier,
						onChange: (e) => setCourier(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Courier phone",
						value: cphone,
						onChange: (e) => setCphone(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Driver",
						value: driver,
						onChange: (e) => setDriver(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Driver phone",
						value: dphone,
						onChange: (e) => setDphone(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Vehicle reg",
						value: vehicle,
						onChange: (e) => setVehicle(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Tracking number",
						value: track,
						onChange: (e) => setTrack(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void sellerSetTrackingFn({ data: {
							orderId: order.id,
							courierName: courier,
							courierPhone: cphone,
							driverName: driver,
							driverPhone: dphone,
							vehicleReg: vehicle,
							trackingNumber: track,
							markInTransit: true
						} }).then(onDone),
						children: "Save tracking & notify buyer"
					})
				]
			}) : null
		]
	});
}
//#endregion
export { SellerHub as component };

//# sourceMappingURL=seller-fsJpWRe-.js.map
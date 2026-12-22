import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as listVirtualGoodsFn, r as equipVirtualGoodFn, s as myInventoryFn, t as buyVirtualGoodFn } from "./pro-monetization-function-Cp-L55MF.js";
//#region src/routes/shop.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(c) {
	return `${(c / 100).toLocaleString()} KES`;
}
function ShopPage() {
	const [goods, setGoods] = (0, import_react.useState)([]);
	const [items, setItems] = (0, import_react.useState)([]);
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	async function refresh() {
		const g = await listVirtualGoodsFn();
		setGoods(g.goods || []);
		try {
			const inv = await myInventoryFn();
			setItems(inv.items || []);
		} catch {}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-semibold",
				children: "Badges & virtual goods"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Buy profile flair, badges, and gifts. Pay with M-Pesa or wallet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-3 text-sm",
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
							children: "Other"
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
				className: "mt-6 grid gap-3 sm:grid-cols-2",
				children: goods.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl",
							children: g.icon
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-semibold",
							children: g.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute",
							children: g.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-semibold",
							children: money(g.priceCents)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-2 rounded bg-claret px-3 py-1.5 text-sm font-semibold text-white",
							onClick: () => void buyVirtualGoodFn({ data: {
								goodId: g.id,
								payMethod,
								phone
							} }).then((r) => {
								setMsg(r.message);
								refresh();
							}).catch((e) => setErr(e instanceof Error ? e.message : "Failed")),
							children: "Buy"
						})
					]
				}, g.id))
			}),
			items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Your inventory"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2",
					children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							it.icon,
							" ",
							it.name,
							" ×",
							it.qty,
							it.equipped ? " · equipped" : ""
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-claret",
							onClick: () => void equipVirtualGoodFn({ data: {
								goodId: it.goodId,
								equipped: !it.equipped
							} }).then(refresh),
							children: it.equipped ? "Unequip" : "Equip"
						})]
					}, it.goodId))
				})]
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
export { ShopPage as component };

//# sourceMappingURL=shop-E8ZSk-oi.js.map
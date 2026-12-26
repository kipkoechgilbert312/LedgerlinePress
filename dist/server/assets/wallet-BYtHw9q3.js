import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { n as SiteFrame } from "./site-frame-kg0iOQk3.js";
//#region src/lib/news/platform-payments-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var getMyWalletFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7ccca3247db3a58b58dd59f832339bd1cade14a033ad3cfbe1e8ff7de6d2cfd0"));
var saveMyWithdrawDestinationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("21faeeef739fad8d6abc938d743d12e3d5949f3bae14cc0b67b924b85f64d402"));
var requestWalletWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9355aaa2e54b6a6325de98187d3b6aa269fcbcb3387746568b1ca2a48ed76445"));
var startWalletDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ee3cb057029d180d7821604b1fb9243a77b4436751c7803da13c3290577f2a6a"));
//#endregion
//#region src/routes/wallet/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function WalletPage() {
	const [data, setData] = (0, import_react.useState)(null);
	const [amount, setAmount] = (0, import_react.useState)("");
	const [dep, setDep] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [method, setMethod] = (0, import_react.useState)("mpesa_phone");
	const [phone, setPhone] = (0, import_react.useState)("");
	async function load() {
		const d = await getMyWalletFn().catch(() => null);
		setData(d);
		if (d?.withdrawProfile) {
			setMethod(d.withdrawProfile.withdraw_method || "mpesa_phone");
			setPhone(d.withdrawProfile.withdraw_phone || "");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const avail = Number(data?.wallet?.available_cents || 0);
	const minW = Number(data?.policy?.withdraw_min_cents || 1);
	const feeBps = Number(data?.policy?.withdraw_fee_bps || 0);
	const feeFlat = Number(data?.policy?.withdraw_fee_flat_cents || 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "Wallet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute",
				children: "All website payments go through LedgerlinePress first. Your balance is paid out only when you withdraw to your preferred method. Personal pay-me details are not shown to others unless LedgerlinePress authorizes direct receive."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Available"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-3xl font-semibold tabular-nums",
						children: [(avail / 100).toFixed(2), " KES"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[10px] text-mute mt-1",
						children: [
							"Withdraw min ",
							minW,
							" cents · fee ",
							feeBps,
							" bps + ",
							feeFlat,
							" cents (if set)"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Withdraw destination"
					}),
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
								value: "airtel",
								children: "Airtel Money"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "till",
								children: "Till (LedgerlinePress pays you)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "paybill",
								children: "Paybill"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "bank",
								children: "Bank"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Phone / number",
						value: phone,
						onChange: (e) => setPhone(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void saveMyWithdrawDestinationFn({ data: {
							method,
							phone: method === "airtel" ? void 0 : phone,
							airtelPhone: method === "airtel" ? phone : void 0
						} }).then((r) => setMsg(r.message)),
						children: "Save destination"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Withdraw"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Amount in KES (supports cents e.g. 0.50)",
						value: amount,
						onChange: (e) => setAmount(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => {
							requestWalletWithdrawFn({ data: { amountCents: Math.round(Number(amount) * 100) } }).then((r) => {
								setMsg(r.message + ` Net ${(r.netCents / 100).toFixed(2)} after fee.`);
								return load();
							}).catch((e) => setMsg(e?.message || "Failed"));
						},
						children: "Withdraw"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Deposit to wallet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Amount KES",
						value: dep,
						onChange: (e) => setDep(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void startWalletDepositFn({ data: { amountCents: Math.round(Number(dep) * 100) } }).then((r) => setMsg(`Deposit ${r.depositId}: pay LedgerlinePress ${(r.amountCents / 100).toFixed(2)} KES — ${r.message}`)).catch((e) => setMsg(e?.message || "Failed")),
						children: "Start deposit"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Recent ledger"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 text-xs space-y-1",
				children: (data?.ledger || []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					l.kind,
					" ",
					(l.amount_cents / 100).toFixed(2),
					" · ",
					l.note
				] }, l.id))
			})] })
		]
	}) });
}
//#endregion
export { WalletPage as component };

//# sourceMappingURL=wallet-BYtHw9q3.js.map
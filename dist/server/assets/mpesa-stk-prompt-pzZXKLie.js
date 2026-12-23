import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { Vn as promptMpesaStkFn } from "./api-functions-xwkr_C8_.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
//#region src/components/mpesa-stk-prompt.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* User enters M-Pesa number → STK push prompt on phone.
* Only works when admin enabled STK for featureKey.
*/
function MpesaStkPrompt({ featureKey, amountCents, refId, description, onPrompted }) {
	const { user } = useCurrentUserState();
	const [phone, setPhone] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-mute",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/join",
				className: "font-semibold text-claret",
				children: "Register"
			}),
			" ",
			"or",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "font-semibold text-claret",
				children: "sign in"
			}),
			" ",
			"to pay with M-Pesa."
		]
	});
	async function pay(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const res = await promptMpesaStkFn({ data: {
				featureKey,
				amountCents,
				phone,
				refId,
				description
			} });
			setMsg(res.message);
			onPrompted?.({
				intentId: res.intentId,
				message: res.message
			});
		} catch (ex) {
			setErr(String(ex?.message || ex));
		} finally {
			setBusy(false);
		}
	}
	const kes = (amountCents / 100).toLocaleString();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: pay,
		className: "space-y-3 rounded-xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/payment-logos/mpesa.svg",
					alt: "M-Pesa",
					className: "h-8 rounded",
					width: 100,
					height: 32
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-ink",
					children: "STK prompt on your phone"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-mute",
				children: [
					"Amount: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["KSh ", kes] }),
					". Enter the number that will receive the payment prompt."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				placeholder: "07XX XXX XXX or 2547…",
				value: phone,
				onChange: (e) => setPhone(e.target.value),
				required: true,
				inputMode: "tel"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				className: btnClass,
				disabled: busy || amountCents < 100,
				children: busy ? "Sending prompt…" : `Prompt KSh ${kes} on my phone`
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-green-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-claret",
				children: err
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-mute",
				children: "Only services enabled by LedgerlinePress accept M-Pesa prompts. After you enter your PIN, access unlocks when payment is confirmed."
			})
		]
	});
}
//#endregion
export { MpesaStkPrompt as t };

//# sourceMappingURL=mpesa-stk-prompt-pzZXKLie.js.map
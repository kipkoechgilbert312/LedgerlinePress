import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as Route } from "./claim-BWS-ssfG.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
//#region src/lib/news/claim-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var submitClaimFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("91aae0676705badc1b4a7c9c740641229cc0b3f5ec98a3f52248dc0cb3f723e1"));
//#endregion
//#region src/routes/claim.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function ClaimPage() {
	const { chrome, today } = Route.useLoaderData();
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)("");
	const [method, setMethod] = (0, import_react.useState)("mpesa");
	const [code, setCode] = (0, import_react.useState)("");
	const [screenshot, setScreenshot] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		today,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: "Payment claim"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-mute",
				children: "Paid for a sponsored ad or top-up but it did not reflect? Submit the transaction code and a screenshot. LedgerlinePress will verify and credit the correct account."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-8 max-w-lg space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					setBusy(true);
					setError("");
					setNote("");
					submitClaimFn({ data: {
						email,
						phone,
						amountCents: Math.round(Number(amount) * 100) || 0,
						method,
						transactionCode: code,
						screenshotUrl: screenshot,
						message
					} }).then((res) => {
						setBusy(false);
						if (!res.ok) setError(res.error);
						else {
							setNote(res.message);
							setCode("");
							setScreenshot("");
							setMessage("");
						}
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Email",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Phone",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "2547XXXXXXXX"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Amount (KES)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							value: amount,
							onChange: (e) => setAmount(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Method",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: method,
							onChange: (e) => setMethod(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mpesa",
									children: "M-Pesa"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "bank",
									children: "Bank"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "paypal",
									children: "PayPal"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Transaction / receipt code",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							required: true,
							value: code,
							onChange: (e) => setCode(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Screenshot URL (upload elsewhere and paste link for now)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: screenshot,
							onChange: (e) => setScreenshot(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Message",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: inputClass,
							rows: 3,
							value: message,
							onChange: (e) => setMessage(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						disabled: busy,
						children: "Submit claim"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-claret",
						children: error
					}) : null,
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: note
					}) : null
				]
			})
		]
	});
}
//#endregion
export { ClaimPage as component };

//# sourceMappingURL=claim-DuBj7ma8.js.map
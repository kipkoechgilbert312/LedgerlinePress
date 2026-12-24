import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { a as submitPaymentVerificationFn } from "./career-staff-function-1onTXGdh.js";
import { i as withdrawalPolicyFn, n as listManualPaymentMethodsFn, r as submitManualPaymentProofFn } from "./manual-payments-function-Co24kIIF.js";
import { t as PaymentMethodBadges } from "./payment-method-badges-CQZSCyJA.js";
import { t as MpesaStkPrompt } from "./mpesa-stk-prompt-BTrWCnqW.js";
//#region src/components/payment-verify-form.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Payment options: STK / gateways when configured, plus LedgerlinePress manual methods
* (Till, Paybill, Pochi, PayPal, bank, Bybit, Cashia, …) with hardened proof upload.
*/
function PaymentOptionsPanel({ featureKey, amountCents, refId, description }) {
	const [method, setMethod] = (0, import_react.useState)("paypal");
	const [proofRef, setProofRef] = (0, import_react.useState)("");
	const [proofUrl, setProofUrl] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [manual, setManual] = (0, import_react.useState)([]);
	const [policy, setPolicy] = (0, import_react.useState)(null);
	const [manualId, setManualId] = (0, import_react.useState)("");
	const [proofMime, setProofMime] = (0, import_react.useState)("");
	const [proofBytes, setProofBytes] = (0, import_react.useState)(0);
	const [fileName, setFileName] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		listManualPaymentMethodsFn({ data: { enabledOnly: true } }).then((r) => {
			setManual(r.methods || []);
			setPolicy(r.policy);
			if (r.methods?.[0]) setManualId(r.methods[0].id);
		}).catch(() => {});
		withdrawalPolicyFn().then(setPolicy).catch(() => {});
	}, []);
	const forceManual = policy?.manualPaymentOnly || policy?.manualPaymentMode;
	async function submitVerify(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const r = await submitPaymentVerificationFn({ data: {
				featureKey,
				refId,
				amountCents,
				methodCode: method,
				proofRef,
				proofUrl,
				payerNote: note,
				country
			} });
			setMsg(r.message);
		} catch (err) {
			setMsg(String(err?.message || err));
		} finally {
			setBusy(false);
		}
	}
	async function submitManual(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const m = manual.find((x) => x.id === manualId);
			const r = await submitManualPaymentProofFn({ data: {
				featureKey,
				refId,
				methodId: manualId,
				methodCode: m?.code || "",
				amountCents,
				transactionCode: proofRef,
				proofUrl: proofUrl || void 0,
				proofMime: proofMime || void 0,
				proofBytes: proofBytes || void 0,
				fileName: fileName || void 0,
				payerNote: note
			} });
			setMsg(r.message);
		} catch (err) {
			setMsg(String(err?.message || err));
		} finally {
			setBusy(false);
		}
	}
	function onFile(file) {
		if (!file) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp",
			"image/gif",
			"application/pdf"
		].includes(file.type)) {
			setMsg("Only JPG, PNG, WebP, GIF, or PDF files are allowed.");
			return;
		}
		if (file.size > 4194304) {
			setMsg("File too large (max 4 MB).");
			return;
		}
		if (/\.(exe|js|php|sh|bat|cmd|dll|jar|html|htm)$/i.test(file.name)) {
			setMsg("That file type is not allowed.");
			return;
		}
		setFileName(file.name);
		setProofMime(file.type);
		setProofBytes(file.size);
		const reader = new FileReader();
		reader.onload = () => {
			const result = String(reader.result || "");
			if (!/^data:image\/(jpeg|png|webp|gif);base64,/i.test(result) && !/^data:application\/pdf;base64,/i.test(result)) {
				setMsg("Could not read a safe image/PDF proof.");
				return;
			}
			setProofUrl(result);
		};
		reader.readAsDataURL(file);
	}
	const selected = manual.find((m) => m.id === manualId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			!forceManual ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentMethodBadges, { featureKey }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MpesaStkPrompt, {
				featureKey,
				amountCents,
				refId,
				description
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-amber-900 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2",
				children: "LedgerlinePress has enabled manual payment for this service. Use a method below and submit proof."
			}),
			manual.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-line p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Manual payment methods"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Pay using a method allowed by LedgerlinePress, then enter the transaction code and attach a clear screenshot or PDF receipt. Executable and script files are blocked."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: manual.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setManualId(m.id),
							className: `flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${manualId === m.id ? "border-claret bg-claret/10 text-claret" : "border-line"}`,
							children: [m.logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: m.logoUrl,
								alt: "",
								className: "h-4 w-4 object-contain"
							}) : null, m.label]
						}, m.id))
					}),
					selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-sand/40 p-3 text-xs space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: selected.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-mute whitespace-pre-wrap",
								children: selected.instructions
							}),
							selected.accountValue ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-mute",
									children: [selected.accountLabel || "Account", ":"]
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "font-mono",
									children: selected.accountValue
								})
							] }) : null,
							selected.accountValue2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-mute",
									children: [selected.accountLabel2 || "Detail", ":"]
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "font-mono",
									children: selected.accountValue2
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-mute",
								children: [
									"Amount: ",
									(amountCents / 100).toFixed(2),
									" · Ref: ",
									refId
								]
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitManual,
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-full",
								placeholder: "Transaction / confirmation code",
								value: proofRef,
								onChange: (e) => setProofRef(e.target.value),
								required: true,
								maxLength: 40,
								pattern: "[A-Za-z0-9\\\\-_./]+",
								title: "Letters and numbers only",
								autoComplete: "off"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs text-mute",
								children: ["Proof screenshot or PDF (optional but recommended)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp,image/gif,application/pdf",
									className: "mt-1 block w-full text-xs",
									onChange: (e) => onFile(e.target.files?.[0] || null)
								})]
							}),
							fileName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-mute",
								children: ["Attached: ", fileName]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " w-full",
								rows: 2,
								placeholder: "Note (optional)",
								value: note,
								onChange: (e) => setNote(e.target.value),
								maxLength: 400
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass,
								disabled: busy,
								children: busy ? "Submitting…" : "Submit secure proof"
							})
						]
					})
				]
			}) : null,
			!forceManual ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-dashed border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Other gateway methods"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute",
						children: "Pay with PayPal, bank, Paystack, etc., then submit your reference. Access unlocks after LedgerlinePress confirmation (STK usually auto-unlocks when enabled)."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitVerify,
						className: "mt-3 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: method,
								onChange: (e) => setMethod(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paypal",
										children: "PayPal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paystack",
										children: "Paystack"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "flutterwave",
										children: "Flutterwave"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "stripe",
										children: "Stripe"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bank",
										children: "Bank transfer"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "usdt",
										children: "USDT"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "other",
										children: "Other"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Payment reference / transaction ID",
								value: proofRef,
								onChange: (e) => setProofRef(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Proof image URL (optional)",
								value: proofUrl.startsWith("data:") ? "" : proofUrl,
								onChange: (e) => setProofUrl(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Your country",
								value: country,
								onChange: (e) => setCountry(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass,
								rows: 2,
								placeholder: "Note to LedgerlinePress",
								value: note,
								onChange: (e) => setNote(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass,
								disabled: busy,
								children: busy ? "Submitting…" : "Submit for verification"
							})
						]
					})
				]
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-green-800",
				children: msg
			}) : null
		]
	});
}
//#endregion
export { PaymentOptionsPanel as t };

//# sourceMappingURL=payment-verify-form-BzrRJPtV.js.map
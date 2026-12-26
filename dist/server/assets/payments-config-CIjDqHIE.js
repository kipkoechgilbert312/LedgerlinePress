import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { i as savePaymentGatewayFn, n as paymentGatewaysAdminFn } from "./payment-gateways-DXaZ2tUF.js";
import { n as listManualPaymentMethodsFn, t as adminSaveManualPaymentMethodFn } from "./manual-payments-function-CQ8VthoA.js";
//#region src/routes/desk/payments-config.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PaymentsConfigPage() {
	const [gateways, setGateways] = (0, import_react.useState)([]);
	const [manual, setManual] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [focusGateway, setFocusGateway] = (0, import_react.useState)(null);
	const [edit, setEdit] = (0, import_react.useState)({});
	const [manualForm, setManualForm] = (0, import_react.useState)({
		key: "mpesa_till",
		name: "M-Pesa Till",
		instructions: "",
		accountNumber: "",
		logoUrl: ""
	});
	async function load() {
		try {
			setGateways(await paymentGatewaysAdminFn());
			setManual(await listManualPaymentMethodsFn({ data: {} }).catch(() => []) || []);
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Failed to load");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-8 p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rounded-3xl border border-line bg-card p-6 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Payment methods & API keys"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl text-sm text-mute",
					children: "All gateways are already wired in LedgerlinePress. Your only job is to enable methods and paste keys from each provider (Daraja, PayPal, Stripe, Flutterwave, Paystack, etc.). Secrets never display after save."
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-900",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-card p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-ink",
						children: "Card & wallet rails"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute",
						children: "One-click enable and jump to API keys. Full gateway list is below."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex items-center gap-2 rounded-xl border border-[#635BFF]/40 bg-[#635BFF] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5851e0]",
								onClick: () => {
									const g = gateways.find((x) => x.code === "stripe");
									setFocusGateway("stripe");
									setEdit((prev) => ({
										...prev,
										stripe: {
											...prev.stripe || {},
											enabled: true,
											mode: prev.stripe?.mode || g?.mode || "sandbox"
										}
									}));
									savePaymentGatewayFn({ data: {
										code: "stripe",
										enabled: true,
										publicKey: edit.stripe?.publicKey ?? g?.publicKey,
										secretKey: edit.stripe?.secretKey || void 0,
										mode: edit.stripe?.mode ?? g?.mode ?? "sandbox",
										countries: g?.countries || []
									} }).then(() => {
										setMsg("Stripe enabled. Paste publishable + secret keys below, then Save Stripe.");
										return load();
									}).catch((err) => setMsg(err instanceof Error ? err.message : "Stripe enable failed"));
									requestAnimationFrame(() => {
										document.getElementById("gateway-stripe")?.scrollIntoView({
											behavior: "smooth",
											block: "center"
										});
									});
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base",
									"aria-hidden": true,
									children: "▣"
								}), "Stripe"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex items-center gap-2 rounded-xl border border-[#003087]/30 bg-[#FFC439] px-5 py-3 text-sm font-semibold text-[#003087] shadow-sm hover:bg-[#f5b820]",
								onClick: () => {
									const g = gateways.find((x) => x.code === "paypal");
									setFocusGateway("paypal");
									setEdit((prev) => ({
										...prev,
										paypal: {
											...prev.paypal || {},
											enabled: true,
											mode: prev.paypal?.mode || g?.mode || "sandbox"
										}
									}));
									savePaymentGatewayFn({ data: {
										code: "paypal",
										enabled: true,
										publicKey: edit.paypal?.publicKey ?? g?.publicKey,
										secretKey: edit.paypal?.secretKey || void 0,
										mode: edit.paypal?.mode ?? g?.mode ?? "sandbox",
										countries: g?.countries || []
									} }).then(() => {
										setMsg("PayPal enabled. Paste Client ID + Secret below, then Save PayPal.");
										return load();
									}).catch((err) => setMsg(err instanceof Error ? err.message : "PayPal enable failed"));
									requestAnimationFrame(() => {
										document.getElementById("gateway-paypal")?.scrollIntoView({
											behavior: "smooth",
											block: "center"
										});
									});
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base",
									"aria-hidden": true,
									children: "▶"
								}), "PayPal"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#gateway-stripe",
								className: "inline-flex items-center rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink hover:border-ink/40",
								onClick: () => setFocusGateway("stripe"),
								children: "Configure Stripe keys →"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#gateway-paypal",
								className: "inline-flex items-center rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink hover:border-ink/40",
								onClick: () => setFocusGateway("paypal"),
								children: "Configure PayPal keys →"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: gateways.map((g) => {
					const e = edit[g.code] || {
						enabled: g.enabled,
						publicKey: g.publicKey || "",
						secretKey: "",
						mode: g.mode || "sandbox",
						countries: Array.isArray(g.countries) ? g.countries.join(", ") : ""
					};
					const isFocus = focusGateway === g.code;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: `gateway-${g.code}`,
						className: "rounded-2xl border bg-card p-5 shadow-sm " + (isFocus ? "border-claret ring-2 ring-claret/30" : "border-line"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-semibold text-ink",
										children: g.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-mute",
										children: g.instructions
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-[11px]",
										children: [
											"Status:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: g.enabled ? "text-teal-800" : "text-mute",
												children: g.enabled ? "Enabled" : "Disabled"
											}),
											g.secretKeySet ? " · Secret on file" : " · No secret yet",
											g.mode ? ` · ${g.mode}` : ""
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: e.enabled ?? g.enabled,
										onChange: (ev) => setEdit({
											...edit,
											[g.code]: {
												...e,
												enabled: ev.target.checked
											}
										})
									}), "Enable"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid gap-2 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										placeholder: "Public / client key",
										value: e.publicKey ?? g.publicKey ?? "",
										onChange: (ev) => setEdit({
											...edit,
											[g.code]: {
												...e,
												publicKey: ev.target.value
											}
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										placeholder: g.secretKeySet ? "Secret (leave blank to keep)" : "Secret / API key",
										type: "password",
										autoComplete: "off",
										value: e.secretKey ?? "",
										onChange: (ev) => setEdit({
											...edit,
											[g.code]: {
												...e,
												secretKey: ev.target.value
											}
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: inputClass,
										value: e.mode ?? g.mode ?? "sandbox",
										onChange: (ev) => setEdit({
											...edit,
											[g.code]: {
												...e,
												mode: ev.target.value
											}
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "sandbox",
											children: "Sandbox"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "live",
											children: "Live"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										placeholder: "Countries ISO (comma) empty=all",
										value: e.countries ?? (Array.isArray(g.countries) ? g.countries.join(",") : ""),
										onChange: (ev) => setEdit({
											...edit,
											[g.code]: {
												...e,
												countries: ev.target.value
											}
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: btnClass + " mt-3 text-paper " + (g.code === "stripe" ? "bg-[#635BFF] hover:bg-[#5851e0]" : g.code === "paypal" ? "bg-[#003087] hover:bg-[#00266b]" : "bg-claret"),
								onClick: () => {
									const cur = edit[g.code] || {};
									savePaymentGatewayFn({ data: {
										code: g.code,
										enabled: cur.enabled ?? g.enabled,
										publicKey: cur.publicKey,
										secretKey: cur.secretKey || void 0,
										mode: cur.mode ?? g.mode,
										countries: typeof cur.countries === "string" ? cur.countries.split(",").map((s) => s.trim()).filter(Boolean) : g.countries
									} }).then(() => {
										setMsg(`${g.name} saved.`);
										setEdit({
											...edit,
											[g.code]: {
												...cur,
												secretKey: ""
											}
										});
										return load();
									}).catch((err) => setMsg(err instanceof Error ? err.message : "Save failed"));
								},
								children: ["Save ", g.name]
							})
						]
					}, g.code);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Manual payment methods"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute mt-1",
						children: "Till, Paybill, Pochi, bank, PayPal address, etc. Users upload proof."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Key e.g. mpesa_till",
								value: manualForm.key,
								onChange: (e) => setManualForm({
									...manualForm,
									key: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Display name",
								value: manualForm.name,
								onChange: (e) => setManualForm({
									...manualForm,
									name: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Account / till number",
								value: manualForm.accountNumber,
								onChange: (e) => setManualForm({
									...manualForm,
									accountNumber: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Logo URL (optional)",
								value: manualForm.logoUrl,
								onChange: (e) => setManualForm({
									...manualForm,
									logoUrl: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " sm:col-span-2",
								placeholder: "Pay instructions shown to users",
								rows: 2,
								value: manualForm.instructions,
								onChange: (e) => setManualForm({
									...manualForm,
									instructions: e.target.value
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " mt-3",
						onClick: () => {
							adminSaveManualPaymentMethodFn({ data: manualForm }).then(() => {
								setMsg("Manual method saved.");
								return load();
							}).catch((err) => setMsg(err instanceof Error ? err.message : "Failed"));
						},
						children: "Save manual method"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 text-xs text-mute",
						children: manual.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							m.name || m.key,
							" · ",
							m.accountNumber || m.account_number || ""
						] }, m.key || m.id))
					})
				]
			})
		]
	});
}
//#endregion
export { PaymentsConfigPage as component };

//# sourceMappingURL=payments-config-CIjDqHIE.js.map
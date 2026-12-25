import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { t as createOrderFn } from "./services-DMyYWEmh.js";
import { r as money } from "./format-BnNr5na0.js";
import { t as Route } from "./_slug-CPpear1V.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/services/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ServiceOrderPage() {
	const { service, chrome } = Route.useLoaderData();
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [brief, setBrief] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [orderId, setOrderId] = (0, import_react.useState)("");
	if (!service) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-3xl",
			children: "Service not found"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/services",
			className: "mt-4 inline-block text-claret",
			children: "All services"
		})]
	});
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const order = await createOrderFn({ data: {
				serviceId: service.id,
				customerName: name,
				customerEmail: email,
				customerPhone: phone,
				brief
			} });
			setOrderId(order.id);
			setMsg(`Order placed (${order.id.slice(0, 8)}…). Status: ${order.status}. Pay ${money(order.amountCents, order.currency)} via the payment details on the site, then the desk will confirm.`);
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Could not place order.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/services",
					className: "text-sm text-mute",
					children: "← Services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-4xl",
					children: service.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: service.summary
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 font-serif text-3xl tabular-nums",
					children: money(service.priceCents, service.currency)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "story-body mt-6 whitespace-pre-wrap text-sm",
					children: service.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-10 space-y-4 border border-line p-5",
					onSubmit: (e) => void submit(e),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: "Place order"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Full name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								required: true,
								value: name,
								onChange: (e) => setName(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Email",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								className: inputClass,
								required: true,
								value: email,
								onChange: (e) => setEmail(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Phone (M-Pesa / WhatsApp)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: phone,
								onChange: (e) => setPhone(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Brief / instructions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass,
								rows: 6,
								required: true,
								value: brief,
								onChange: (e) => setBrief(e.target.value),
								placeholder: "Describe what you need. For CV revamp, paste or describe your current CV and target roles."
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							disabled: busy,
							children: busy ? "Submitting…" : "Submit order"
						}),
						msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-green-800",
							children: msg
						}) : null,
						err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-claret",
							children: err
						}) : null,
						orderId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-mute",
							children: ["Reference the order ID when paying: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: orderId })]
						}) : null
					]
				})
			]
		})
	});
}
//#endregion
export { ServiceOrderPage as component };

//# sourceMappingURL=_slug-CZ_73-Ml.js.map
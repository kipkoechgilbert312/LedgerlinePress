import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { d as submitLeadFn } from "./daily-revenue-function-CcvRK-NA.js";
import { t as Route } from "./_formId-BdADU4rH.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/routes/leads/$formId.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LeadFormPage() {
	const { chrome, form, formId } = Route.useLoaderData();
	const [name, setName] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	async function submit(e) {
		e.preventDefault();
		try {
			await submitLeadFn({ data: {
				formId,
				payload: {
					name,
					phone,
					message
				}
			} });
			setMsg("Submitted. You will be contacted soon.");
			setName("");
			setPhone("");
			setMessage("");
		} catch (err) {
			setMsg(err?.message || "Failed");
		}
	}
	if (!form) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-md px-3 py-16 text-center text-mute",
			children: ["Form not found. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "underline",
				children: "Home"
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-md px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl",
					children: form.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-full",
							required: true,
							placeholder: "Your name",
							value: name,
							onChange: (e) => setName(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " w-full",
							required: true,
							placeholder: "Phone",
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass + " w-full",
							rows: 3,
							placeholder: "Message",
							value: message,
							onChange: (e) => setMessage(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							children: form.cta_label || "Submit"
						})
					]
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: msg
				}) : null
			]
		})
	});
}
//#endregion
export { LeadFormPage as component };

//# sourceMappingURL=_formId-Cf_lVF3L.js.map
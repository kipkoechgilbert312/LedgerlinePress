import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { t as createTenderFn } from "./tenders-function-BZBL2Krg.js";
//#region src/routes/tenders/new.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NewTender() {
	const nav = useNavigate();
	const [title, setTitle] = (0, import_react.useState)("");
	const [organization, setOrganization] = (0, import_react.useState)("");
	const [organizationType, setOrganizationType] = (0, import_react.useState)("government");
	const [summary, setSummary] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [referenceCode, setReferenceCode] = (0, import_react.useState)("");
	const [locationName, setLocationName] = (0, import_react.useState)("");
	const [budgetText, setBudgetText] = (0, import_react.useState)("");
	const [closingAt, setClosingAt] = (0, import_react.useState)("");
	const [docs, setDocs] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/tenders",
				className: "text-sm text-claret",
				children: "← Tenders"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Post a tender / RFP"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-6 space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					setBusy(true);
					const documentUrls = docs.split("\n").map((l) => l.trim()).filter(Boolean).map((url) => ({ url }));
					createTenderFn({ data: {
						title,
						organization,
						organizationType,
						summary,
						body,
						referenceCode,
						locationName,
						budgetText,
						closingAt: closingAt || void 0,
						documentUrls,
						publish: true
					} }).then((r) => nav({
						to: "/tenders/$slug",
						params: { slug: r.slug }
					})).catch((err) => setError(err instanceof Error ? err.message : "Failed")).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Title",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Issuing organization",
						value: organization,
						onChange: (e) => setOrganization(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						value: organizationType,
						onChange: (e) => setOrganizationType(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "government",
								children: "Government"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "corporate",
								children: "Corporate"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "ngo",
								children: "NGO"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Reference code",
						value: referenceCode,
						onChange: (e) => setReferenceCode(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						rows: 2,
						placeholder: "Short summary",
						value: summary,
						onChange: (e) => setSummary(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						rows: 6,
						placeholder: "Full description / scope",
						value: body,
						onChange: (e) => setBody(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Location",
						value: locationName,
						onChange: (e) => setLocationName(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Budget (text)",
						value: budgetText,
						onChange: (e) => setBudgetText(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "datetime-local",
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						value: closingAt,
						onChange: (e) => setClosingAt(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						rows: 2,
						placeholder: "Document URLs (one per line)",
						value: docs,
						onChange: (e) => setDocs(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "w-full rounded-lg bg-claret py-2.5 text-sm font-semibold text-white disabled:opacity-50",
						children: busy ? "Publishing…" : "Publish tender"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-red-700",
						children: error
					}) : null
				]
			})
		]
	});
}
//#endregion
export { NewTender as component };

//# sourceMappingURL=new-CKtDhBUB.js.map
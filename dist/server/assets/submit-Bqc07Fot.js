import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { i as submitPressReleaseFn, n as listPressPackagesFn } from "./press-wire-function-CiP6yOhF.js";
//#region src/routes/press/submit.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SubmitPress() {
	const nav = useNavigate();
	const [packages, setPackages] = (0, import_react.useState)([]);
	const [packageId, setPackageId] = (0, import_react.useState)("");
	const [companyName, setCompanyName] = (0, import_react.useState)("");
	const [contactEmail, setContactEmail] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [summary, setSummary] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		listPressPackagesFn().then((r) => {
			setPackages(r.packages || []);
			if (r.packages?.[0]) setPackageId(r.packages[0].id);
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/press",
				className: "text-sm text-claret",
				children: "← Press wire"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Submit press release"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Choose a package and pay with M-Pesa or wallet. Releases may be reviewed before publishing."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-6 space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					setBusy(true);
					setErr("");
					submitPressReleaseFn({ data: {
						packageId,
						companyName,
						contactEmail,
						title,
						summary,
						body,
						payMethod,
						phone
					} }).then((r) => {
						setMsg(r.message);
						if (r.status === "published") nav({
							to: "/press/$slug",
							params: { slug: r.slug }
						});
					}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed")).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						value: packageId,
						onChange: (e) => setPackageId(e.target.value),
						required: true,
						children: packages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: p.id,
							children: [
								p.name,
								" — ",
								(p.priceCents / 100).toLocaleString(),
								" ",
								p.currency
							]
						}, p.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Company name",
						value: companyName,
						onChange: (e) => setCompanyName(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Contact email",
						type: "email",
						value: contactEmail,
						onChange: (e) => setContactEmail(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Headline",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						rows: 2,
						placeholder: "Summary",
						value: summary,
						onChange: (e) => setSummary(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						rows: 10,
						placeholder: "Full release body",
						value: body,
						onChange: (e) => setBody(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 text-sm",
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
									children: "Other / invoice"
								})
							]
						}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "rounded border border-line px-2 py-1.5",
							placeholder: "2547…",
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "w-full rounded-lg bg-claret py-2.5 text-sm font-semibold text-white disabled:opacity-50",
						children: busy ? "Processing…" : "Pay & submit"
					})
				]
			}),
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
export { SubmitPress as component };

//# sourceMappingURL=submit-Bqc07Fot.js.map
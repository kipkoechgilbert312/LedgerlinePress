import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { ci as saveCoverLetterFn } from "./api-functions-C3AETgS6.js";
import { r as money } from "./format-BEqQbOKL.js";
import { t as Route } from "./cover-letter-49-s5CM7.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
//#region src/routes/services/cover-letter.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CoverLetterPage() {
	const { chrome, settings } = Route.useLoaderData();
	const [title, setTitle] = (0, import_react.useState)("Cover letter");
	const [role, setRole] = (0, import_react.useState)("");
	const [company, setCompany] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (settings && settings.coverEnabled === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl",
				children: "Cover letters"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-mute",
				children: "This feature is disabled by LedgerlinePress."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/services",
				className: "mt-4 inline-block text-claret",
				children: "Services"
			})
		]
	});
	async function save() {
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const res = await saveCoverLetterFn({ data: {
				title,
				body,
				targetRole: role,
				company
			} });
			setMsg(res.message + (res.id ? ` (ID ${res.id.slice(0, 8)})` : ""));
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Save failed");
		} finally {
			setBusy(false);
		}
	}
	const price = settings ? settings.coverFree ? "Free" : money(settings.coverPriceCents, settings.currency) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/services",
				className: "text-sm text-mute",
				children: "← Services"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-4xl",
				children: "Cover letter"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-mute",
				children: [
					"Draft a cover letter on Ledgerline. LedgerlinePress may set this free or paid (",
					price,
					")."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 max-w-2xl space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Title",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: title,
							onChange: (e) => setTitle(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Target role",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: role,
							onChange: (e) => setRole(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Company",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: company,
							onChange: (e) => setCompany(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Letter body",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 12,
							value: body,
							onChange: (e) => setBody(e.target.value),
							placeholder: "Dear Hiring Manager,…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy || body.length < 20,
						onClick: () => void save(),
						children: "Save cover letter"
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-green-800",
						children: msg
					}) : null,
					err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-claret",
						children: err
					}) : null
				]
			})
		]
	});
}
//#endregion
export { CoverLetterPage as component };

//# sourceMappingURL=cover-letter-BHlktY8n.js.map
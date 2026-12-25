import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as submitSiteReportFn } from "./site-moderation-function-CObXEjII.js";
import { n as RequireAuthGate } from "./require-auth-action-4SCDlF8_.js";
//#region src/components/report-activity.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var REASONS = [
	{
		id: "scam",
		label: "Scam or fraud"
	},
	{
		id: "suspicious",
		label: "Suspicious activity"
	},
	{
		id: "harassment",
		label: "Harassment or threats"
	},
	{
		id: "impersonation",
		label: "Impersonation"
	},
	{
		id: "copied_content",
		label: "Copied from another website"
	},
	{
		id: "spam",
		label: "Spam"
	},
	{
		id: "other",
		label: "Other"
	}
];
function ReportActivityButton({ targetType, targetId, targetUrl, className = "", label = "Report" }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)("scam");
	const [details, setDetails] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "text-xs text-mute underline hover:text-claret",
			onClick: () => setOpen((v) => !v),
			children: label
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthGate, {
			fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-mute",
				children: "Sign in to submit a report to LedgerlinePress."
			}),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-2 space-y-2 rounded-xl border border-line bg-white p-3 text-sm shadow-sm",
				onSubmit: async (e) => {
					e.preventDefault();
					setBusy(true);
					setMsg("");
					try {
						const res = await submitSiteReportFn({ data: {
							targetType,
							targetId,
							targetUrl: targetUrl || (typeof window !== "undefined" ? window.location.href : ""),
							reason,
							details
						} });
						setMsg(res.message);
						setDetails("");
						setTimeout(() => setOpen(false), 2e3);
					} catch (err) {
						setMsg(err instanceof Error ? err.message : "Could not submit report");
					} finally {
						setBusy(false);
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-ink",
						children: "Report to LedgerlinePress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: inputClass + " w-full text-xs",
						value: reason,
						onChange: (e) => setReason(e.target.value),
						children: REASONS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: r.id,
							children: r.label
						}, r.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full text-xs",
						rows: 3,
						placeholder: "Describe what happened. Include links if content was copied from another site.",
						value: details,
						onChange: (e) => setDetails(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: btnClass + " text-xs bg-claret text-white",
							children: busy ? "Sending…" : "Submit report"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs text-mute underline",
							onClick: () => setOpen(false),
							children: "Cancel"
						})]
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-teal-800",
						children: msg
					}) : null
				]
			})
		}) : null]
	});
}
//#endregion
export { ReportActivityButton as t };

//# sourceMappingURL=report-activity-CP5LaBcs.js.map
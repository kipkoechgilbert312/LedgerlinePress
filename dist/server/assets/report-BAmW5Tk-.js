import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as submitSiteReportFn } from "./site-moderation-function-BAnrYc_y.js";
import { n as SiteFrame } from "./site-frame-kg0iOQk3.js";
//#region src/routes/report.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ReportPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "Report suspicious activity"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Anyone can report scams, impersonation, harassment, or content copied from another website. You do not need an account. LedgerlinePress reviews every report and may block accounts that break the rules."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportForm, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 rounded-xl border border-line bg-sand/40 p-4 text-sm text-mute",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-ink",
						children: "What we monitor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 list-inside list-disc space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Requests for payment to get a job or shortlist" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Scam, fraud, and suspicious contact patterns" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Comments that identify posts as copied from another website" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Harassment, threats, and impersonation" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2",
						children: "Automated checks flag matching comments for LedgerlinePress staff. Human review decides any block."
					})
				]
			})
		]
	}) });
}
function ReportForm() {
	const [targetType, setTargetType] = (0, import_react.useState)("other");
	const [targetId, setTargetId] = (0, import_react.useState)("");
	const [targetUrl, setTargetUrl] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("scam");
	const [details, setDetails] = (0, import_react.useState)("");
	const [reporterName, setReporterName] = (0, import_react.useState)("");
	const [reporterEmail, setReporterEmail] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [isError, setIsError] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-6 space-y-3 rounded-2xl border border-line p-4",
		onSubmit: async (e) => {
			e.preventDefault();
			setBusy(true);
			setMsg("");
			setIsError(false);
			try {
				const res = await submitSiteReportFn({ data: {
					targetType,
					targetId,
					targetUrl,
					reason,
					details,
					reporterName,
					reporterEmail
				} });
				setMsg(res.message);
				setDetails("");
			} catch (err) {
				setIsError(true);
				setMsg(err instanceof Error ? err.message : "Could not submit the report. Please try again.");
			} finally {
				setBusy(false);
			}
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-xs font-semibold text-mute",
				children: "What are you reporting?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: inputClass + " mt-1 w-full",
				value: targetType,
				onChange: (e) => setTargetType(e.target.value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "user",
						children: "A member / account"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "post",
						children: "A post or story"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "comment",
						children: "A comment"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "profile",
						children: "A HeartBridge profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "job",
						children: "A job listing"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "other",
						children: "Something else"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-xs font-semibold text-mute",
				children: "Page URL (if known)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass + " mt-1 w-full",
				value: targetUrl,
				onChange: (e) => setTargetUrl(e.target.value),
				placeholder: "https://…"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-xs font-semibold text-mute",
				children: "ID or username (optional)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass + " mt-1 w-full",
				value: targetId,
				onChange: (e) => setTargetId(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-xs font-semibold text-mute",
				children: "Reason"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: inputClass + " mt-1 w-full",
				value: reason,
				onChange: (e) => setReason(e.target.value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "scam",
						children: "Scam or fraud"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "suspicious",
						children: "Suspicious activity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "harassment",
						children: "Harassment or threats"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "impersonation",
						children: "Impersonation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "copied_content",
						children: "Copied from another website"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "spam",
						children: "Spam"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "other",
						children: "Other"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-xs font-semibold text-mute",
				children: "Details"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: areaClass + " mt-1 w-full",
				rows: 5,
				value: details,
				onChange: (e) => setDetails(e.target.value),
				required: true,
				placeholder: "Explain what happened. If content was copied, include the original source URL."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-xs font-semibold text-mute",
					children: "Your name (optional)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass + " mt-1 w-full",
					value: reporterName,
					onChange: (e) => setReporterName(e.target.value),
					autoComplete: "name"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-xs font-semibold text-mute",
					children: "Your email (optional, for follow-up)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass + " mt-1 w-full",
					type: "email",
					value: reporterEmail,
					onChange: (e) => setReporterEmail(e.target.value),
					autoComplete: "email"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: busy,
				className: btnClass + " w-full bg-claret text-white",
				children: busy ? "Submitting…" : "Submit to LedgerlinePress"
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm " + (isError ? "text-red-800" : "text-teal-800"),
				children: msg
			}) : null
		]
	});
}
//#endregion
export { ReportPage as component };

//# sourceMappingURL=report-BAmW5Tk-.js.map
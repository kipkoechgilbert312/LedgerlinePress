import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { a as setPartnerApplicationStatusFn, i as runPublisherReadinessFn, n as getPublisherReadinessFn } from "./publisher-finance-function-BbKcLY-d.js";
//#region src/routes/desk.publisher-readiness.tsx?tsr-split=component
/**
* Publisher Readiness Centre — local compliance audit only.
* Never claims official AdSense/network approval.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PublisherReadinessPage() {
	const [report, setReport] = (0, import_react.useState)(null);
	const [history, setHistory] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	async function scan() {
		setErr("");
		try {
			const r = await runPublisherReadinessFn({ data: { partnerKey: "adsense" } });
			setReport(r);
			const h = await getPublisherReadinessFn();
			setHistory(h);
		} catch (e) {
			setErr(e.message);
		}
	}
	async function setStatus(status) {
		try {
			const res = await setPartnerApplicationStatusFn({ data: {
				partnerKey: "adsense",
				applicationStatus: status,
				note
			} });
			setErr(res.disclaimer);
			const h = await getPublisherReadinessFn();
			setHistory(h);
		} catch (e) {
			setErr(e.message);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Publisher Readiness Centre"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-slate-600",
				children: [
					"Whole-site compliance checks for advertising partners. A high local score means Ledgerline is better prepared for review — it is ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
					" an official approval from Google or any network. Reviews can take days to weeks."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					onClick: () => void scan(),
					children: "Run scan"
				})
			}),
			err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-amber-800",
				children: err
			}),
			report && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-lg font-semibold",
					children: [
						"Local score: ",
						report.score,
						"% · pass ",
						report.pass,
						" · fail ",
						report.fail,
						" · warn/manual ",
						report.warn
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 space-y-2",
					children: report.results.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded border border-slate-200 px-3 py-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: r.status === "pass" ? "text-green-700" : r.status === "fail" ? "text-red-700" : "text-amber-700",
								children: [
									"[",
									r.status,
									"]"
								]
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.checkKey }),
							" — ",
							r.detail,
							r.evidenceUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "ml-2 text-teal-800 underline",
								href: r.evidenceUrl,
								target: "_blank",
								rel: "noreferrer",
								children: "evidence"
							})
						]
					}, r.checkKey))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-xl border border-slate-200 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Application workflow (internal only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "mt-2 w-full rounded border px-2 py-1 text-sm",
						placeholder: "Note",
						value: note,
						onChange: (e) => setNote(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [
							"not_applied",
							"pending",
							"approved",
							"rejected",
							"appealed"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void setStatus(s),
							children: ["Mark ", s]
						}, s))
					}),
					history?.partnerStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "mt-3 overflow-auto rounded bg-slate-50 p-2 text-xs",
						children: JSON.stringify(history.partnerStatus, null, 2)
					})
				]
			})
		]
	});
}
//#endregion
export { PublisherReadinessPage as component };

//# sourceMappingURL=desk.publisher-readiness-BQqlJnQG.js.map
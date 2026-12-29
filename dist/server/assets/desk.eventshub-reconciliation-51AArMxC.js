import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { m as statementReconciliationFn, u as reconciliationReportFn } from "./eventshub-completion-function-DvpmC88A.js";
//#region src/routes/desk.eventshub-reconciliation.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var money = (c) => `KES ${(Number(c || 0) / 100).toLocaleString()}`;
function Reconciliation() {
	const [report, setReport] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		reconciliationReportFn().then((r) => setReport(r)).catch((e) => setErr(e?.message || "Could not run the report."));
	}, []);
	const download = () => {
		if (!report) return;
		const blob = new Blob([report.csv], { type: "text/csv" });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = "eventshub-reconciliation.csv";
		a.click();
		URL.revokeObjectURL(a.href);
	};
	const [stmt, setStmt] = (0, import_react.useState)(null);
	const [stmtErr, setStmtErr] = (0, import_react.useState)("");
	const checkStatement = (file) => {
		if (!file) return;
		setStmtErr("");
		file.text().then((csv) => statementReconciliationFn({ data: { csv } })).then((r) => setStmt(r)).catch((e) => setStmtErr(e?.message || "The statement could not be checked."));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl font-bold",
					children: "EventsHub reconciliation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-3xl text-sm text-neutral-600",
					children: "Balance and pending must equal sales, less refunds, less payouts paid. Any difference, negative balance or paid booking without a ticket is listed. This compares the ledger with itself. It does not read the M-Pesa statement, so check payments against the statement separately."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: download,
					disabled: !report,
					className: "rounded-md bg-neutral-900 px-3 py-2 text-sm font-bold text-white disabled:opacity-50",
					children: "Download CSV"
				})]
			}),
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800",
				children: err
			}) : null,
			!report && !err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-neutral-500",
				children: "Running the report…"
			}) : null,
			report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-4 grid gap-2 text-sm sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-md bg-neutral-100 p-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "Sales (net):"
								}),
								" ",
								money(report.totals.salesNetCents)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-md bg-neutral-100 p-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "Refunds:"
								}),
								" ",
								money(report.totals.refundsNetCents)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-md bg-neutral-100 p-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "Payouts paid:"
								}),
								" ",
								money(report.totals.payoutsPaidCents)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-md p-2 " + (report.totals.discrepancyCount ? "bg-rose-50" : "bg-emerald-50"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "Issues:"
								}),
								" ",
								report.totals.discrepancyCount
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[900px] text-left text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-neutral-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1",
									children: "Organiser"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sales" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Refunds" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Paid out" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Balance" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Pending" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Expected" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Actual" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Refund due" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Issues" })
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [report.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t " + (r.discrepancies.length ? "bg-rose-50" : ""),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1",
									children: r.name || r.organizerId
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.salesNetCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.refundsNetCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.payoutsPaidCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.balanceCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.pendingCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.expectedCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.actualCents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.refundDue || 0 }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.discrepancies.map((d) => d.message).join(" ") || "None" })
							]
						}, r.organizerId)), !report.rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 10,
							className: "py-4 text-neutral-500",
							children: "No organisers yet."
						}) }) : null] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8 rounded-2xl border border-neutral-200 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Check against an M-Pesa statement"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-neutral-600",
							children: "Upload the M-Pesa statement CSV for the period. Each paid EventsHub booking is matched by receipt and amount, and money on the statement with no booking is listed."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: ".csv,text/csv",
							"aria-label": "M-Pesa statement CSV",
							className: "mt-2 text-sm",
							onChange: (e) => checkStatement(e.target.files?.[0])
						}),
						stmtErr ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "mt-2 text-sm text-rose-800",
							children: stmtErr
						}) : null,
						stmt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 space-y-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									stmt.statementRows,
									" credits on the statement, ",
									stmt.bookingsChecked,
									" paid bookings checked. ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [stmt.matched, " matched."] })
								] }),
								stmt.amountMismatches.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold text-rose-800",
									children: [
										"Amount differs (",
										stmt.amountMismatches.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "ml-4 list-disc text-xs",
									children: stmt.amountMismatches.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										x.receipt,
										": booked KES ",
										x.expectedKes,
										", statement KES ",
										x.statementKes
									] }, x.bookingId))
								})] }) : null,
								stmt.missingFromStatement.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold text-rose-800",
									children: [
										"Paid in EventsHub, not on the statement (",
										stmt.missingFromStatement.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "ml-4 list-disc text-xs",
									children: stmt.missingFromStatement.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										x.receipt || "no receipt",
										" · ",
										x.eventTitle,
										" · ",
										x.status
									] }, x.id))
								})] }) : null,
								stmt.unrecordedCredits.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold text-rose-800",
									children: [
										"On the statement, no EventsHub booking (",
										stmt.unrecordedCredits.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "ml-4 list-disc text-xs",
									children: stmt.unrecordedCredits.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										x.receipt,
										" · KES ",
										x.amountKes,
										" · ",
										x.date
									] }, x.receipt))
								})] }) : null,
								!stmt.amountMismatches.length && !stmt.missingFromStatement.length && !stmt.unrecordedCredits.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-emerald-800",
									children: "Everything agrees."
								}) : null
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs text-neutral-500",
					children: "\"Refund due\" bookings were paid after the event filled. They were not credited, so refund them from the M-Pesa side and mark them in the audit notes."
				})
			] }) : null
		]
	});
}
//#endregion
export { Reconciliation as component };

//# sourceMappingURL=desk.eventshub-reconciliation-51AArMxC.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as listAdminFinanceFn, d as resolveRefundDueFn, n as decideRefundFn, r as decideWithdrawalFn } from "./eventshub-completion-function-DusOtHTz.js";
//#region src/routes/desk.eventshub-finance.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var money = (c) => `KES ${(Number(c || 0) / 100).toLocaleString()}`;
function EventsHubFinance() {
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const load = () => listAdminFinanceFn().then((d) => setData(d)).catch((e) => setMsg(e?.message || "Could not load."));
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const act = (p, ok) => p.then(() => {
		setMsg(ok);
		return load();
	}).catch((e) => setMsg(e?.message || "Action failed."));
	const ask = (label) => window.prompt(label) ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl font-bold",
				children: "EventsHub payouts and refunds"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-3xl text-sm text-neutral-600",
				children: "Approve a payout, then send the money and record its reference. A refund needs the reference of the money sent back. Every decision is recorded in the audit trail."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-3 rounded-md bg-neutral-100 p-2 text-sm",
				children: msg
			}) : null,
			!data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-neutral-500",
				children: "Loading…"
			}) : null,
			data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Payout requests"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "mt-2 w-full text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-xs uppercase text-neutral-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1",
									children: "Organiser"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Method" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Destination" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reference" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [data.withdrawals.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1",
									children: w.organizer_name || w.organizer_id
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(w.amount_cents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: w.method }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-xs",
									children: w.destination
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: w.status }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-xs",
									children: w.provider_ref || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "space-x-2 whitespace-nowrap",
									children: [w.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										onClick: () => void act(decideWithdrawalFn({ data: {
											withdrawalId: w.id,
											action: "approve"
										} }), "Payout approved."),
										children: "Approve"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-rose-700 underline",
										onClick: () => {
											const note = ask("Reason for rejecting (optional)");
											act(decideWithdrawalFn({ data: {
												withdrawalId: w.id,
												action: "reject",
												note
											} }), "Payout rejected. Funds returned to the organiser.");
										},
										children: "Reject"
									})] }) : null, w.status === "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										onClick: () => {
											const ref = ask("Payment reference of the money sent");
											if (ref) act(decideWithdrawalFn({ data: {
												withdrawalId: w.id,
												action: "mark_paid",
												providerRef: ref
											} }), "Payout marked paid.");
										},
										children: "Mark paid"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-rose-700 underline",
										onClick: () => void act(decideWithdrawalFn({ data: {
											withdrawalId: w.id,
											action: "reject"
										} }), "Payout rejected. Funds returned to the organiser."),
										children: "Reject"
									})] }) : null]
								})
							]
						}, w.id)), !data.withdrawals.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 7,
							className: "py-4 text-neutral-500",
							children: "No payout requests."
						}) }) : null] })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Paid but no place (refund due)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-neutral-600",
							children: "These were paid after the event had filled, so the organiser was not credited. Refund them through your M-Pesa channel, then record the reference here."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "mt-2 w-full text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "text-xs uppercase text-neutral-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1",
										children: "Event"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Attendee" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Receipt" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [(data.refundDue || []).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1",
										children: b.event_title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "text-xs",
										children: [
											b.attendee_name,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											b.attendee_email
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(b.amount_cents) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "text-xs",
										children: b.payment_ref || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										onClick: () => {
											const ref = ask("Reference of the refund you sent");
											if (!ref) return;
											const note = ask("Note (optional)");
											act(resolveRefundDueFn({ data: {
												registrationId: b.id,
												providerRef: ref,
												note
											} }), "Refund recorded.");
										},
										children: "Record refund sent"
									}) })
								]
							}, b.id)), !(data.refundDue || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 5,
								className: "py-4 text-neutral-500",
								children: "Nothing waiting."
							}) }) : null] })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Refund requests"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "mt-2 w-full text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-xs uppercase text-neutral-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1",
									children: "Event"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Attendee" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Requested by" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reference" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [data.refunds.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1",
									children: r.event_title || r.event_id
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "text-xs",
									children: [
										r.attendee_name,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										r.attendee_email
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(r.amount_cents) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-xs",
									children: r.requested_role
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.status }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-xs",
									children: r.provider_ref || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "space-x-2 whitespace-nowrap",
									children: r.status === "requested" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										onClick: () => {
											const ref = ask("Refund payment reference (the money sent back)");
											if (ref) act(decideRefundFn({ data: {
												requestId: r.id,
												action: "approve",
												providerRef: ref
											} }), "Refund recorded and places released.");
										},
										children: "Approve and record refund"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-rose-700 underline",
										onClick: () => void act(decideRefundFn({ data: {
											requestId: r.id,
											action: "reject"
										} }), "Refund rejected."),
										children: "Reject"
									})] }) : null
								})
							]
						}, r.id)), !data.refunds.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 7,
							className: "py-4 text-neutral-500",
							children: "No refund requests."
						}) }) : null] })]
					})]
				})
			] }) : null
		]
	});
}
//#endregion
export { EventsHubFinance as component };

//# sourceMappingURL=desk.eventshub-finance-Di31KiMr.js.map
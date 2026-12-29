import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { r as bookingStatusView } from "./event-booking-rules-Dk1NdC9q.js";
import { u as refundEligibility } from "./eventshub-rules-BiQ_WOuW.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
import { a as guestTicketHistoryFn, c as myTicketHistoryFn, d as requestRefundFn } from "./eventshub-completion-function-DvpmC88A.js";
//#region src/routes/events.tickets.tsx?tsr-split=component
/**
* Attendee ticket history (EventsHub). Signed-in readers see their own tickets. Guests
* prove a booking with their email and a ticket code or M-Pesa receipt. Refunds can be
* requested by the account that made the booking.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TicketsPage() {
	const { user, isPending } = useCurrentUserState();
	const [mine, setMine] = (0, import_react.useState)(null);
	const [guest, setGuest] = (0, import_react.useState)(null);
	const [email, setEmail] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [receipt, setReceipt] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		myTicketHistoryFn().then((g) => setMine(Array.isArray(g) ? g : [])).catch((e) => setMsg(e?.message || "Could not load your tickets."));
	}, [user?.id, isPending]);
	const refund = (registrationId) => {
		const reason = window.prompt("Why do you want a refund? (optional)") ?? "";
		requestRefundFn({ data: {
			registrationId,
			by: "attendee",
			reason
		} }).then(() => setMsg("Refund requested. The organiser and EventsHub will review it.")).catch((e) => setMsg(e?.message || "Refund could not be requested."));
	};
	const renderGroups = (groups, canRefund) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4 space-y-4",
		children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-slate-200 bg-white p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold text-slate-900",
					children: g.eventTitle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500",
					children: g.eventStartsAt ? new Date(g.eventStartsAt).toLocaleString() : ""
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 divide-y divide-slate-100 text-sm",
					children: g.tickets.map((t) => {
						const eligible = canRefund && t.registrationId && refundEligibility({
							registrationStatus: t.registrationStatus,
							refundStatus: t.refundStatus || "",
							eventStartsAt: g.eventStartsAt ? Date.parse(g.eventStartsAt) : null,
							now: Date.now(),
							ticketStatuses: [t.status]
						}).ok;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono",
									children: t.code
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs uppercase text-slate-600",
									children: t.status === "valid" ? "valid" : t.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-slate-600",
									children: bookingStatusView(t.registrationStatus, t.refundStatus || "").label
								}),
								eligible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-xs font-semibold text-rose-700 underline",
									onClick: () => refund(t.registrationId),
									children: "Request refund"
								}) : null
							]
						}, t.code);
					})
				})
			]
		}, g.eventId))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl font-bold text-slate-900",
				children: "My tickets"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-slate-600",
				children: "Your tickets and bookings, grouped by event."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-3 text-sm text-indigo-800",
				children: msg
			}) : null,
			user ? mine === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-slate-500",
				children: "Loading…"
			}) : mine.length ? renderGroups(mine, true) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-slate-600",
				children: "No tickets on this account yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm text-slate-600",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "font-semibold text-indigo-700 underline",
					children: "Sign in"
				}), " to see every ticket booked with your account."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-2xl border border-slate-200 bg-white p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-slate-900",
						children: "Find a booking without signing in"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-slate-600",
						children: "Enter the email you booked with, and either a ticket code or the M-Pesa receipt for a paid booking."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 grid gap-2 sm:grid-cols-3",
						onSubmit: (e) => {
							e.preventDefault();
							setMsg("");
							guestTicketHistoryFn({ data: {
								email,
								code,
								receipt
							} }).then((g) => setGuest(Array.isArray(g) ? g : [])).catch((ex) => setMsg(ex?.message || "Lookup failed."));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								required: true,
								type: "email",
								placeholder: "Email",
								value: email,
								onChange: (e) => setEmail(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Ticket code",
								value: code,
								onChange: (e) => setCode(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "M-Pesa receipt",
								value: receipt,
								onChange: (e) => setReceipt(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " sm:col-span-3",
								children: "Find my tickets"
							})
						]
					}),
					guest !== null ? guest.length ? renderGroups(guest, false) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-slate-600",
						children: "No booking matches those details."
					}) : null,
					guest !== null && guest.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-slate-600",
						children: "To request a refund, sign in with the account you booked with, or contact the organiser."
					}) : null
				]
			})
		]
	}) });
}
//#endregion
export { TicketsPage as component };

//# sourceMappingURL=events.tickets-YqD_FYrc.js.map
import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
import { r as adminModerateEventFn } from "./eventshub-function-BBKQIYZm.js";
//#region src/lib/news/events-admin-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var str = (v, max = 200) => typeof v === "string" ? v.slice(0, max) : "";
var adminListEventsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	status: str(d?.status, 20),
	query: str(d?.query, 80)
})).handler(createSsrRpc("ea9c88db859b3689b73c6c3eef786f22bbbd4d60dc2e2c114bd17d03f4f5bf59"));
var adminEventDetailFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ eventId: str(d?.eventId, 120) })).handler(createSsrRpc("005cbf714229402728044282a5e99fc8e5cafde90490459ec45c7ab30dcf407d"));
var adminCancelEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: str(d?.eventId, 120),
	reason: str(d?.reason, 500)
})).handler(createSsrRpc("492d00866e1db6d75dc6c4ece523b3dec2778bb610a3e92adc62916dad9300cc"));
var adminExportAttendeesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ eventId: str(d?.eventId, 120) })).handler(createSsrRpc("b7b4b44a336d355f9a1afacdc0f6caea3ea7a7cc03e96fd53a8f171607bc111e"));
var adminUpdateEventTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: str(d?.eventId, 120),
	refundPolicy: str(d?.refundPolicy, 2e3),
	directionsUrl: str(d?.directionsUrl, 500),
	bookingDeadline: str(d?.bookingDeadline, 40)
})).handler(createSsrRpc("ae9027f4d3a70ef72648e01b3cddfe8b24cd8e4618dd46966ab71f3d8dcb92e4"));
//#endregion
//#region src/routes/desk.eventshub-events.tsx?tsr-split=component
/**
* Desk: EventsHub events management. Every event with its numbers, filters, one event in
* detail (categories, bookings, refunds), approve/reject/feature, cancellation with refunds,
* and an attendee export. Admins only; every change is audited.
*/
var import_jsx_runtime = require_jsx_runtime();
var STATUSES = [
	"all",
	"pending",
	"published",
	"rejected",
	"cancelled",
	"archived",
	"draft"
];
var kes = (cents) => `KES ${(Number(cents || 0) / 100).toLocaleString("en-KE")}`;
function StatusPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rounded-full px-2 py-0.5 text-[11px] font-bold ${{
			published: "bg-emerald-100 text-emerald-800",
			pending: "bg-amber-100 text-amber-900",
			rejected: "bg-rose-100 text-rose-800",
			cancelled: "bg-slate-200 text-slate-800",
			draft: "bg-slate-100 text-slate-600",
			archived: "bg-slate-100 text-slate-500"
		}[status] || "bg-slate-100"}`,
		children: status
	});
}
function EventsManagement() {
	const [status, setStatus] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const [events, setEvents] = (0, import_react.useState)(null);
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const load = () => adminListEventsFn({ data: {
		status,
		query
	} }).then((r) => setEvents(Array.isArray(r) ? r : [])).catch((e) => setMsg(e?.message || "Could not load events."));
	(0, import_react.useEffect)(() => {
		load();
	}, [status]);
	const open = (id) => adminEventDetailFn({ data: { eventId: id } }).then((d) => setDetail(d)).catch((e) => setMsg(e?.message || "Could not open the event."));
	const act = async (fn, ok) => {
		setBusy(true);
		try {
			await fn();
			setMsg(ok);
			await load();
			if (detail) await open(detail.event.id);
		} catch (e) {
			setMsg(e?.message || "Action failed.");
		} finally {
			setBusy(false);
		}
	};
	const moderate = (id, action) => {
		const note = action === "reject" ? window.prompt("Reason for rejecting (the organiser sees it)") ?? "" : "";
		return act(() => adminModerateEventFn({ data: {
			id,
			action,
			note
		} }), `Event ${action === "feature" ? "featured" : action === "unfeature" ? "unfeatured" : action + "d"}.`);
	};
	const cancel = (id) => {
		const reason = window.prompt("Reason for cancelling. Every paid attendee gets a refund request, and attendees see this reason.") ?? "";
		if (!reason.trim()) return;
		if (!window.confirm("Cancel this event? This cannot be undone.")) return;
		return act(() => adminCancelEventFn({ data: {
			eventId: id,
			reason
		} }), "Event cancelled. Refund requests are waiting in EventsHub finance.");
	};
	const exportCsv = async (id, title) => {
		const csv = await adminExportAttendeesFn({ data: { eventId: id } });
		const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = `attendees-${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-7xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl font-bold",
				children: "EventsHub events"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-neutral-600",
				children: "Every event, its bookings and money, with the actions an administrator needs. Each action is recorded in the audit trail."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-end gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Status", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "ml-2 rounded border px-2 py-1",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s,
							children: s
						}, s))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex items-end gap-2",
					onSubmit: (e) => {
						e.preventDefault();
						load();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Search", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "ml-2 rounded border px-2 py-1",
							placeholder: "Title, organiser or slug",
							value: query,
							onChange: (e) => setQuery(e.target.value)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "rounded border px-3 py-1 text-sm",
						children: "Search"
					})]
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-3 rounded-md bg-neutral-100 p-2 text-sm",
				children: msg
			}) : null,
			!events ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-neutral-500",
				children: "Loading…"
			}) : null,
			events ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[1000px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-neutral-500",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2",
									children: "Event"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Organiser" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Starts" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Tickets sold" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Revenue" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Pending pay" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Checked in" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Refunds open" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Flags" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b align-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2 font-medium",
								children: [
									e.title,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-neutral-500",
										children: [e.isFree ? "Free" : kes(e.priceCents), e.capacity ? ` · capacity ${e.capacity}` : ""]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.organizer || "—" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "whitespace-nowrap",
								children: e.startsAt ? new Date(e.startsAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { status: e.status }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.ticketsSold }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: kes(e.revenueCents) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.pendingPayments }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.checkedIn }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: e.refundsOpen ? "font-bold text-rose-700" : "",
								children: e.refundsOpen
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "space-x-1",
								children: [e.featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-indigo-100 px-1",
									children: "featured"
								}) : null, e.editorPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-amber-100 px-1",
									children: "pick"
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "space-x-2 whitespace-nowrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										onClick: () => void open(e.id),
										children: "Details"
									}),
									e.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										disabled: busy,
										onClick: () => void moderate(e.id, "approve"),
										children: "Approve"
									}) : null,
									e.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-rose-700 underline",
										disabled: busy,
										onClick: () => void moderate(e.id, "reject"),
										children: "Reject"
									}) : null,
									e.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline",
										disabled: busy,
										onClick: () => void moderate(e.id, e.featured ? "unfeature" : "feature"),
										children: e.featured ? "Unfeature" : "Feature"
									}) : null
								]
							})
						]
					}, e.id)), !events.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 11,
						className: "py-6 text-neutral-500",
						children: "No events match."
					}) }) : null] })]
				})
			}) : null,
			detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-2xl border p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl font-bold",
							children: detail.event.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-neutral-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { status: detail.event.status }),
								" · ",
								detail.event.organizer || "No organiser name",
								" · ",
								detail.event.startsAt ? new Date(detail.event.startsAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }) : ""
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "rounded border px-3 py-1 text-sm",
									onClick: () => void exportCsv(detail.event.id, detail.event.title),
									children: "Export attendees (CSV)"
								}),
								detail.event.status !== "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "rounded border border-rose-300 px-3 py-1 text-sm text-rose-800",
									disabled: busy,
									onClick: () => void cancel(detail.event.id),
									children: "Cancel event"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "rounded border px-3 py-1 text-sm",
									onClick: () => setDetail(null),
									children: "Close"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2",
						onSubmit: (e) => {
							e.preventDefault();
							const f = new FormData(e.currentTarget);
							act(() => adminUpdateEventTermsFn({ data: {
								eventId: detail.event.id,
								refundPolicy: String(f.get("refundPolicy") || ""),
								directionsUrl: String(f.get("directionsUrl") || ""),
								bookingDeadline: String(f.get("bookingDeadline") || "")
							} }), "Terms saved. Attendees see them before paying.");
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold sm:col-span-2",
								children: "Booking terms shown to attendees"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs sm:col-span-2",
								children: ["Refund policy", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									name: "refundPolicy",
									defaultValue: detail.event.refundPolicy,
									rows: 3,
									className: "mt-1 w-full rounded border px-2 py-1 text-sm",
									placeholder: "Leave empty to show the standard policy."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs",
								children: ["Directions (https link)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "directionsUrl",
									defaultValue: detail.event.directionsUrl,
									className: "mt-1 w-full rounded border px-2 py-1 text-sm",
									placeholder: "https://maps.google.com/..."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs",
								children: ["Booking closes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "bookingDeadline",
									type: "datetime-local",
									defaultValue: detail.event.bookingDeadline ? detail.event.bookingDeadline.slice(0, 16) : "",
									className: "mt-1 w-full rounded border px-2 py-1 text-sm"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: busy,
									className: "rounded bg-neutral-900 px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50",
									children: "Save terms"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-6 font-semibold",
						children: "Ticket categories"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "mt-2 w-full text-left text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-neutral-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1",
									children: "Name"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Price" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sold" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Capacity" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Per buyer" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "On sale" })
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [detail.types.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1",
									children: t.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.priceCents ? kes(t.priceCents) : "Free" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.sold }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.capacity ?? "No limit" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.maxPerBuyer }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.enabled ? "Yes" : "No" })
							]
						}, t.id)), !detail.types.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "py-2 text-neutral-500",
							children: "No ticket categories. The event uses its default price."
						}) }) : null] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "mt-6 font-semibold",
						children: [
							"Bookings (",
							detail.bookings.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[900px] text-left text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "text-neutral-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1",
										children: "Reference"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Attendee" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Tickets" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Subtotal" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Fee" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Checked in" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Receipt" })
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [detail.bookings.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1 font-mono",
										children: b.bookingRef || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
										b.name,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-neutral-500",
											children: b.email
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: b.tickets }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: kes(b.subtotalCents) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: kes(b.feeCents) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: b.statusLabel }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: b.checkedIn }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "font-mono",
										children: b.paymentRef || "—"
									})
								]
							}, b.id)), !detail.bookings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 8,
								className: "py-2 text-neutral-500",
								children: "No bookings yet."
							}) }) : null] })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "mt-6 font-semibold",
						children: [
							"Refund requests (",
							detail.refunds.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 space-y-1 text-xs",
						children: [detail.refunds.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							kes(r.amountCents),
							" · ",
							r.status,
							" · requested by ",
							r.requestedBy,
							" · ",
							r.reason || "no reason",
							r.providerRef ? ` · ref ${r.providerRef}` : ""
						] }, r.id)), !detail.refunds.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-neutral-500",
							children: "None."
						}) : null]
					})
				]
			}) : null
		]
	});
}
//#endregion
export { EventsManagement as component };

//# sourceMappingURL=desk.eventshub-events-QKI0tiyL.js.map
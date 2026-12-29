import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { g as registerForEventFn, l as getPublicEventFn } from "./eventshub-function-BBKQIYZm.js";
import { c as ticketSelection, i as bookingTotals, t as availability } from "./event-booking-rules-Dk1NdC9q.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { t as Route } from "./_slug-Hv-4exVH.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
import { t as usePageHref } from "./use-page-href-B0Q-uCTy.js";
import { n as bookingStatusFn, p as startPaidBookingFn } from "./eventshub-completion-function-DvpmC88A.js";
import { r as recordEventViewFn } from "./events-discovery-function-BHHJZBRA.js";
//#region src/components/event-view-recorder.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var TOKEN_KEY = "ll-eh-viewer";
var DWELL_MS = 4e3;
function deviceToken() {
	try {
		let t = window.localStorage.getItem(TOKEN_KEY);
		if (!t || !/^[A-Za-z0-9_-]{16,80}$/.test(t)) {
			t = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9_-]/g, "");
			window.localStorage.setItem(TOKEN_KEY, t);
		}
		return t;
	} catch {
		return null;
	}
}
function EventViewRecorder({ eventId }) {
	(0, import_react.useEffect)(() => {
		let consent = null;
		try {
			consent = window.localStorage.getItem("ll-cookie-consent");
		} catch {
			consent = null;
		}
		if (consent !== "all") return;
		const token = deviceToken();
		if (!token) return;
		let timer = null;
		const start = () => {
			if (timer || document.visibilityState !== "visible") return;
			timer = setTimeout(() => {
				recordEventViewFn({ data: {
					eventId,
					token
				} }).catch(() => null);
			}, DWELL_MS);
		};
		const stop = () => {
			if (timer) clearTimeout(timer);
			timer = null;
		};
		const onVis = () => document.visibilityState === "visible" ? start() : stop();
		start();
		document.addEventListener("visibilitychange", onVis);
		return () => {
			stop();
			document.removeEventListener("visibilitychange", onVis);
		};
	}, [eventId]);
	return null;
}
//#endregion
//#region src/components/event-booking-panel.tsx
/**
* Booking panel for an event page (EventsHub homepage booking procedure, sections 2-6, 8).
* Ticket categories with their own availability, quantity, a total that includes the
* service fee, attendee details, a refund-policy tick, M-Pesa payment that stays pending
* until verified, and a status that the buyer can follow and retry safely.
*/
var import_jsx_runtime = require_jsx_runtime();
var POLL_MS = 4e3;
var POLL_MAX = 45;
var DEFAULT_POLICY = "Tickets are non-refundable except where the organiser cancels the event or the refund policy above applies. The service fee is never refundable.";
var kes = (cents) => `KES ${(cents / 100).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
function toneClass(tone) {
	return {
		confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
		pending: "bg-amber-50 text-amber-900 ring-amber-200",
		failed: "bg-rose-50 text-rose-800 ring-rose-200",
		refund: "bg-sky-50 text-sky-900 ring-sky-200",
		refunded: "bg-slate-100 text-slate-800 ring-slate-200",
		cancelled: "bg-slate-100 text-slate-700 ring-slate-200"
	}[tone] || "bg-slate-100 text-slate-800 ring-slate-200";
}
function EventBookingPanel({ event }) {
	const { user } = useCurrentUserState();
	const storageKey = `ll-booking-${event.id}`;
	const types = (0, import_react.useMemo)(() => event.ticketTypes?.length ? event.ticketTypes : [{
		id: "",
		name: "Admission",
		priceCents: Number(event.priceCents) || 0,
		capacity: null,
		sold: 0,
		maxPerBuyer: 10,
		salesStart: null,
		salesEnd: null
	}], [event.ticketTypes, event.priceCents]);
	const isPaid = event.isFree === false && Number(event.priceCents) > 0 || types.some((t) => t.priceCents > 0);
	const [typeId, setTypeId] = (0, import_react.useState)(types[0]?.id || "");
	const [qty, setQty] = (0, import_react.useState)(1);
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [mpesa, setMpesa] = (0, import_react.useState)("");
	const [agreed, setAgreed] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)(null);
	const polls = (0, import_react.useRef)(0);
	const selected = types.find((t) => t.id === typeId) || types[0];
	const remainingType = selected && selected.capacity !== null ? selected.capacity - selected.sold : null;
	const now = Date.now();
	const eventState = availability({
		now,
		startsAt: Date.parse(event.startsAt),
		bookingDeadline: event.bookingDeadline ? Date.parse(event.bookingDeadline) : null,
		eventCapacity: Number(event.capacity) || 0,
		registrationCount: Number(event.registrationCount) || 0,
		reserved: Number(event.reservedPlaces) || 0,
		typeRemaining: remainingType,
		salesOpen: true
	});
	const sel = selected ? ticketSelection({
		enabled: true,
		salesStart: selected.salesStart ? Date.parse(selected.salesStart) : null,
		salesEnd: selected.salesEnd ? Date.parse(selected.salesEnd) : null,
		now,
		quantity: qty,
		maxPerBuyer: selected.maxPerBuyer,
		remaining: remainingType
	}) : {
		ok: false,
		reason: "Choose a ticket."
	};
	const totals = bookingTotals(selected?.priceCents || 0, qty, Number(event.serviceFeePct) || 0);
	const bookable = eventState.state === "available" || eventState.state === "limited";
	(0, import_react.useEffect)(() => {
		if (user) {
			setName((v) => v || user.displayName || "");
			setEmail((v) => v || user.primaryEmail || "");
		}
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		try {
			const ref = window.localStorage.getItem(storageKey);
			if (ref) setStatus((s) => s || { bookingRef: ref });
		} catch {}
	}, [storageKey]);
	(0, import_react.useEffect)(() => {
		if (!status?.bookingRef) return;
		let cancelled = false;
		const tick = () => {
			if (cancelled) return;
			polls.current += 1;
			bookingStatusFn({ data: { bookingRef: status.bookingRef } }).then((s) => {
				if (cancelled || !s) return;
				setStatus(s);
				if (s.tone !== "pending" || polls.current >= POLL_MAX) try {
					if (s.tone === "confirmed" || s.tone === "failed" || s.tone === "cancelled" || s.tone === "refunded") window.localStorage.removeItem(storageKey);
				} catch {}
				else timer = setTimeout(tick, POLL_MS);
			}).catch(() => {
				if (!cancelled) timer = setTimeout(tick, POLL_MS * 2);
			});
		};
		let timer = setTimeout(tick, 0);
		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [status?.bookingRef]);
	async function submit(e) {
		e.preventDefault();
		setMsg("");
		if (!agreed) return setMsg("Please accept the refund policy to continue.");
		if (!sel.ok) return setMsg(sel.reason);
		if (!bookable) return setMsg(eventState.reason);
		setBusy(true);
		try {
			if (!isPaid) {
				const r = await registerForEventFn({ data: {
					eventId: event.id,
					name,
					email,
					phone
				} });
				setMsg(r?.message || "Registration received.");
			} else {
				const r = await startPaidBookingFn({ data: {
					eventId: event.id,
					ticketTypeId: selected?.id || "",
					name,
					email,
					phone: mpesa || phone,
					tickets: qty
				} });
				try {
					window.localStorage.setItem(storageKey, r.bookingRef);
				} catch {}
				polls.current = 0;
				setStatus({
					bookingRef: r.bookingRef,
					eventTitle: event.title,
					status: "Pending payment",
					tone: "pending",
					tickets: [],
					canRetry: false,
					totals: r.totals
				});
				setMsg(r.message);
			}
		} catch (ex) {
			setMsg(ex?.message || "Booking failed. Please try again.");
		} finally {
			setBusy(false);
		}
	}
	const input = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none";
	const stateTone = eventState.state === "available" ? "bg-emerald-50 text-emerald-800" : eventState.state === "limited" ? "bg-amber-50 text-amber-900" : "bg-rose-50 text-rose-800";
	if (event.status === "cancelled") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "book",
		className: "mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-serif text-xl font-semibold text-rose-900",
			children: "This event has been cancelled"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-sm text-rose-900",
			children: [
				"Bookings are closed. Paid bookings are refunded through the organiser's approved refund process. See ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/events/tickets",
					className: "font-semibold underline",
					children: "My tickets"
				}),
				" for your booking status."
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "book",
		className: "mt-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-xl font-semibold text-slate-900",
					children: isPaid ? "Book tickets" : "Register"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-3 py-1 text-xs font-bold ${stateTone}`,
					children: eventState.reason
				})]
			}),
			event.bookingDeadline ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-slate-500",
				children: [
					"Booking closes ",
					new Date(event.bookingDeadline).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }),
					"."
				]
			}) : null,
			status?.bookingRef && status.status ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `mt-4 rounded-xl p-4 ring-1 ${toneClass(status.tone)}`,
				role: "status",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-bold",
						children: status.status
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm",
						children: ["Booking reference ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono font-bold tracking-widest",
							children: status.bookingRef
						})]
					}),
					status.tone === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: "Enter your M-Pesa PIN on your phone to confirm. Keep this page open, or check back later with your reference."
					}) : null,
					status.tone === "confirmed" && status.tickets?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 space-y-1 text-sm",
						children: [status.tickets.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "font-mono",
							children: [
								t.code,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-sans",
									children: t.checkedIn ? "· used" : "· valid"
								})
							]
						}, t.code)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "pt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/events/tickets",
								className: "font-semibold underline",
								children: "Open My tickets"
							})
						})]
					}) : null,
					status.canRetry ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: "The payment did not go through. You can try again below. No money was taken twice."
					}) : null
				]
			}) : null,
			eventState.state === "sold_out" || eventState.state === "sales_closed" || eventState.state === "event_started" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800",
				children: eventState.reason
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "mt-4 space-y-4",
				children: [
					isPaid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-semibold text-slate-900",
							children: "Ticket category"
						}), types.map((t) => {
							const left = t.capacity === null ? null : t.capacity - t.sold;
							const soldOut = left !== null && left <= 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: `flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 ${typeId === t.id ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"} ${soldOut ? "opacity-60" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "radio",
										name: "ticket",
										value: t.id,
										checked: typeId === t.id,
										disabled: soldOut,
										onChange: () => {
											setTypeId(t.id);
											setQty(1);
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-semibold text-slate-900",
										children: t.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-xs text-slate-500",
										children: [
											soldOut ? "Sold out" : left !== null && left <= 10 ? `Only ${left} left` : "Available",
											" · up to ",
											t.maxPerBuyer,
											" per booking"
										]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-slate-900",
									children: t.priceCents > 0 ? kes(t.priceCents) : "Free"
								})]
							}, t.id || t.name);
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: isPaid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-1 block font-semibold text-slate-900",
								children: "Quantity"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: input,
								value: qty,
								onChange: (e) => setQty(Number(e.target.value)),
								children: Array.from({ length: Math.max(1, Math.min(selected?.maxPerBuyer || 10, remainingType ?? 10)) }, (_, i) => i + 1).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: n,
									children: n
								}, n))
							})]
						}) : null
					}),
					isPaid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-slate-50 p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Tickets (",
									qty,
									")"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: kes(totals.subtotalCents) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Service fee", Number(event.serviceFeePct) ? ` (${event.serviceFeePct}%)` : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: kes(totals.feeCents) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: kes(totals.totalCents) })]
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								required: true,
								placeholder: "Full name",
								value: name,
								onChange: (e) => setName(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								required: true,
								type: "email",
								placeholder: "Email for your tickets",
								value: email,
								onChange: (e) => setEmail(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								placeholder: "Phone (optional)",
								value: phone,
								onChange: (e) => setPhone(e.target.value)
							}),
							isPaid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								required: true,
								placeholder: "M-Pesa number, for example 0712 345 678",
								value: mpesa,
								onChange: (e) => setMpesa(e.target.value)
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-2 text-xs text-slate-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "mt-0.5",
							checked: agreed,
							onChange: (e) => setAgreed(e.target.checked)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["I have read the refund policy: ", event.refundPolicy || DEFAULT_POLICY] })]
					}),
					!sel.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-rose-700",
						children: sel.reason
					}) : null,
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-sm text-indigo-800",
						children: msg
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy || !sel.ok || !bookable || !agreed || status?.tone === "pending",
						className: "w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50",
						children: busy ? "Working…" : isPaid ? `Pay ${kes(totals.totalCents)} with M-Pesa` : event.registrationLabel || "Register free"
					}),
					status?.canRetry ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-xs text-slate-500",
						children: "Retrying creates a new payment request for the same booking."
					}) : null
				]
			})
		]
	});
}
//#endregion
//#region src/routes/event/$slug.tsx?tsr-split=component
/**
* Public event detail + registration.
*/
function EventDetailPage() {
	const shareUrl = encodeURIComponent(usePageHref(""));
	const { slug } = Route.useParams();
	const [event, setEvent] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getPublicEventFn({ data: { slug } }).then((e) => {
			if (!e) setErr("Event not found or not published.");
			else setEvent(e);
		}).catch(() => setErr("Could not load event."));
	}, [slug]);
	if (err) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: err
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/events",
			className: "mt-4 inline-block text-indigo-700 underline",
			children: "Back to Events"
		})]
	}) });
	if (!event) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-mute",
		children: "Loading…"
	}) });
	const when = event.startsAt ? new Date(event.startsAt).toLocaleString(void 0, {
		dateStyle: "full",
		timeStyle: "short"
	}) : "";
	const price = event.isFree || !event.priceCents ? "Free" : `${event.currency || "KES"} ${(event.priceCents / 100).toLocaleString()}`;
	const shareText = encodeURIComponent(`${event.title} — ${when}`);
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "Event",
		name: event.title,
		startDate: event.startsAt,
		endDate: event.endsAt || void 0,
		eventAttendanceMode: event.isOnline ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
		location: event.isOnline ? {
			"@type": "VirtualLocation",
			url: event.onlineUrl || void 0
		} : {
			"@type": "Place",
			name: event.locationName,
			address: event.locationAddress || event.city
		},
		image: event.coverImage || void 0,
		offers: {
			"@type": "Offer",
			price: event.isFree ? 0 : (event.priceCents || 0) / 100,
			priceCurrency: event.currency || "KES",
			availability: "https://schema.org/InStock"
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
		}),
		event ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventViewRecorder, { eventId: event.id }) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl px-4 py-8 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/events",
					className: "text-sm font-semibold text-indigo-700 no-underline",
					children: "← Events"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm",
					children: [event.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: event.coverImage,
						alt: "",
						className: "aspect-[16/9] w-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/9] bg-gradient-to-br from-indigo-500 to-violet-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-orange-600",
								children: [
									event.category,
									event.isFeatured ? " · Featured" : "",
									event.isSponsored ? " · Sponsored" : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-serif text-3xl font-semibold text-slate-900",
								children: event.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "When:" }),
									" ",
									when || "Date to be confirmed"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Where:" }),
									" ",
									event.isOnline ? "Online" : [
										event.locationName,
										event.city,
										event.locationAddress
									].filter(Boolean).join(" · ")
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Admission:" }),
									" ",
									price,
									event.directionsUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: event.directionsUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "ml-3 text-sm font-semibold text-indigo-700 underline",
										children: "Get directions"
									}) : null
								]
							}),
							event.organizerName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Organizer:" }),
									" ",
									event.organizerName
								]
							}) : null,
							event.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed text-slate-700",
								children: event.description
							}) : null,
							Array.isArray(event.chiefGuests) && event.chiefGuests.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-100 bg-slate-50 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-indigo-700",
									children: [
										"Chief guest",
										event.chiefGuests.length > 1 ? "s" : "",
										" · portraits"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 flex flex-wrap gap-4",
									children: event.chiefGuests.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex max-w-[10rem] flex-col items-center text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-20 w-20 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white shadow",
												children: g.photoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: g.photoUrl,
													alt: g.name,
													className: "h-full w-full object-cover"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex h-full items-center justify-center text-lg font-bold text-slate-500",
													children: (g.name || "?").slice(0, 1)
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-sm font-semibold text-slate-900",
												children: g.name
											}),
											g.title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-500",
												children: g.title
											}) : null
										]
									}, i))
								})]
							}) : null,
							Array.isArray(event.gallery) && event.gallery.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
								children: "Event photos"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3",
								children: event.gallery.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: u,
									alt: `Event photo ${i + 1}`,
									className: "aspect-[4/3] w-full rounded-xl object-cover",
									loading: "lazy"
								}, i))
							})] }) : null,
							event.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "prose prose-sm max-w-none whitespace-pre-wrap text-slate-700",
								children: event.body
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2 pt-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "w-full text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: "Share this event"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										className: "rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white no-underline",
										href: `https://wa.me/?text=${shareText}%20${shareUrl}`,
										target: "_blank",
										rel: "noopener noreferrer",
										children: "WhatsApp"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										className: "rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 no-underline",
										href: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
										target: "_blank",
										rel: "noopener noreferrer",
										children: "X / Twitter"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										className: "rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 no-underline",
										href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
										target: "_blank",
										rel: "noopener noreferrer",
										children: "Facebook"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700",
										onClick: () => {
											const url = typeof window !== "undefined" ? window.location.href : "";
											navigator.clipboard?.writeText(url).then(() => setMsg("Link copied."));
										},
										children: "Copy link"
									})
								]
							})
						]
					})]
				}),
				event.status === "published" || event.status === "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventBookingPanel, { event }) : null
			]
		})
	] });
}
//#endregion
export { EventDetailPage as component };

//# sourceMappingURL=_slug-BlydN2hJ.js.map
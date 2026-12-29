/** Ticket subtotal, the service fee, and the total the visitor pays. Fee is rounded to the cent. */
function bookingTotals(unitCents, tickets, feePct) {
	const subtotalCents = Math.max(0, Math.round(unitCents)) * Math.max(0, Math.floor(tickets));
	const feeCents = unitCents > 0 && feePct > 0 ? Math.round(subtotalCents * feePct / 100) : 0;
	return {
		subtotalCents,
		feeCents,
		totalCents: subtotalCents + feeCents
	};
}
/**
* What the visitor is told about availability, with the reason. "Sold out" is only shown
* when the places really are gone; "limited" only when the count is genuinely low.
*/
function availability(input) {
	if (input.now >= input.startsAt) return {
		state: "event_started",
		remaining: null,
		reason: "This event has started, so booking is closed."
	};
	if (input.bookingDeadline !== null && input.now >= input.bookingDeadline) return {
		state: "sales_closed",
		remaining: null,
		reason: "The booking deadline has passed."
	};
	if (!input.salesOpen) return {
		state: "sales_closed",
		remaining: null,
		reason: "Ticket sales are closed for this event."
	};
	const candidates = [];
	let capacity = 0;
	if (input.eventCapacity > 0) {
		candidates.push(Math.max(0, input.eventCapacity - input.registrationCount - input.reserved));
		capacity = input.eventCapacity;
	}
	if (input.typeRemaining !== null) candidates.push(Math.max(0, input.typeRemaining));
	if (!candidates.length) return {
		state: "available",
		remaining: null,
		reason: "Tickets are available."
	};
	const remaining = Math.min(...candidates);
	if (remaining <= 0) return {
		state: "sold_out",
		remaining: 0,
		reason: "Sold out. No tickets are left."
	};
	if (remaining <= 10 || capacity > 0 && remaining / capacity <= .15) return {
		state: "limited",
		remaining,
		reason: `Only ${remaining} left.`
	};
	return {
		state: "available",
		remaining,
		reason: "Tickets are available."
	};
}
/** A ticket category selection is valid only if the category is on sale and the quantity fits. */
function ticketSelection(input) {
	if (!input.enabled) return {
		ok: false,
		reason: "That ticket is not available."
	};
	if (input.salesStart !== null && input.now < input.salesStart) return {
		ok: false,
		reason: "Sales for this ticket have not opened yet."
	};
	if (input.salesEnd !== null && input.now >= input.salesEnd) return {
		ok: false,
		reason: "Sales for this ticket have closed."
	};
	if (!Number.isInteger(input.quantity) || input.quantity < 1) return {
		ok: false,
		reason: "Choose at least one ticket."
	};
	if (input.quantity > input.maxPerBuyer) return {
		ok: false,
		reason: `You can book up to ${input.maxPerBuyer} tickets at a time.`
	};
	if (input.remaining !== null && input.quantity > input.remaining) return {
		ok: false,
		reason: input.remaining <= 0 ? "Sold out." : `Only ${input.remaining} left.`
	};
	return { ok: true };
}
/** The status names the procedure asks for, from the stored booking and refund states. */
function bookingStatusView(status, refundStatus = "") {
	if (refundStatus === "refunded" || refundStatus === "refunded_outside" || status === "refunded" || status === "refunded_outside") return {
		label: "Refunded",
		tone: "refunded"
	};
	if (refundStatus === "requested") return {
		label: "Refund requested",
		tone: "refund"
	};
	if (status === "cancelled") return {
		label: "Cancelled",
		tone: "cancelled"
	};
	if (status === "pending_payment") return {
		label: "Pending payment",
		tone: "pending"
	};
	if (status === "paid" || status === "registered") return {
		label: "Confirmed",
		tone: "confirmed"
	};
	if (status === "refund_due") return {
		label: "Confirmed, refund in progress",
		tone: "refund"
	};
	if (status === "payment_failed" || status === "payment_mismatch") return {
		label: "Failed",
		tone: "failed"
	};
	if (status === "expired") return {
		label: "Expired",
		tone: "failed"
	};
	return {
		label: "Unknown",
		tone: "pending"
	};
}
/** A failed or expired booking may be retried, only while sales are still open. */
function canRetry(status, state) {
	return (status === "payment_failed" || status === "expired") && (state === "available" || state === "limited");
}
/** Refuses a second payment request while an earlier one may still be waiting for the PIN. */
function paymentGuard(attemptAtMs, now) {
	if (attemptAtMs === null) return {
		blocked: false,
		waitSeconds: 0
	};
	const elapsed = (now - attemptAtMs) / 1e3;
	if (elapsed < 120) return {
		blocked: true,
		waitSeconds: Math.ceil(120 - elapsed)
	};
	return {
		blocked: false,
		waitSeconds: 0
	};
}
/** Human-readable booking reference: 8 characters with no look-alikes (no 0, O, 1, I). */
var REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function bookingReference(bytes) {
	if (bytes.length < 8) throw new Error("Need 8 random bytes for a booking reference.");
	let out = "";
	for (let i = 0; i < 8; i++) out += REF_ALPHABET[bytes[i] % 32];
	return out;
}
function isBookingReference(v) {
	return typeof v === "string" && /^[A-HJ-NP-Z2-9]{8}$/.test(v);
}
//#endregion
export { canRetry as a, ticketSelection as c, bookingTotals as i, bookingReference as n, isBookingReference as o, bookingStatusView as r, paymentGuard as s, availability as t };

//# sourceMappingURL=event-booking-rules-Dk1NdC9q.js.map
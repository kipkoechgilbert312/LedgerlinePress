//#region src/lib/news/eventshub-rules.ts
/** Allowed payout moves. A paid or rejected payout cannot change again. */
var WITHDRAWAL_MOVES = {
	pending: ["approved", "rejected"],
	approved: ["paid", "rejected"],
	rejected: [],
	paid: []
};
var REFUND_MOVES = {
	requested: ["approved", "rejected"],
	approved: ["refunded"],
	rejected: [],
	refunded: []
};
function canMove(moves, from, to) {
	return (moves[from] ?? []).includes(to);
}
/** The paid amount must match the booking. Anything else is held for review, never accepted. */
function paymentMatches(expectedCents, receivedKes) {
	if (!Number.isFinite(expectedCents) || !Number.isFinite(receivedKes)) return false;
	if (expectedCents <= 0) return false;
	return Math.abs(expectedCents - Math.round(receivedKes * 100)) <= 100;
}
/** Kenyan mobile number, accepted in the forms customers actually type. Returns 2547XXXXXXXX or null. */
function normalizeKenyanPhone(raw) {
	let n = String(raw || "").replace(/\D/g, "");
	if (/^0[17]\d{8}$/.test(n)) n = "254" + n.slice(1);
	if (!/^254[17]\d{8}$/.test(n)) return null;
	return n;
}
/**
* A refund can be requested only for a paid booking, before the event starts, when no
* ticket has been used at the door and no refund is already in progress.
*/
function refundEligibility(input) {
	if (input.registrationStatus !== "paid") return {
		ok: false,
		reason: "Only paid bookings can be refunded."
	};
	if (input.refundStatus && input.refundStatus !== "") return {
		ok: false,
		reason: "A refund is already in progress or complete."
	};
	if (input.eventStartsAt !== null && input.now >= input.eventStartsAt) return {
		ok: false,
		reason: "The event has started, so refunds are closed."
	};
	if (input.ticketStatuses.some((s) => s === "used")) return {
		ok: false,
		reason: "A ticket on this booking has already been used."
	};
	return { ok: true };
}
/**
* Reconciles one organiser. The ledger invariant is:
*   balance + pending  =  sales net  -  refunds net  -  payouts paid
* Any difference is reported, and so is any paid booking that has no ticket.
*/
function reconcileOrganiser(n) {
	const expectedCents = n.salesNetCents - n.refundsNetCents - n.payoutsPaidCents;
	const actualCents = n.balanceCents + n.pendingCents;
	const discrepancies = [];
	if (expectedCents !== actualCents) discrepancies.push({
		code: "ledger_mismatch",
		message: "Balance and pending do not match the ledger.",
		amountCents: actualCents - expectedCents
	});
	if (n.balanceCents < 0) discrepancies.push({
		code: "negative_balance",
		message: "Available balance is negative.",
		amountCents: n.balanceCents
	});
	if (n.paidTicketsWithoutTickets > 0) discrepancies.push({
		code: "paid_without_ticket",
		message: `${n.paidTicketsWithoutTickets} paid booking(s) have no ticket issued.`,
		amountCents: 0
	});
	return {
		expectedCents,
		actualCents,
		discrepancies
	};
}
/** CSV with quoting, so names and references containing commas or quotes stay in their column. */
function toCsv(rows) {
	return rows.map((r) => r.map((v) => {
		const s = v === null || v === void 0 ? "" : String(v);
		return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
	}).join(",")).join("\n");
}
/** Groups a reader's tickets by event, earliest event first. */
function groupTicketHistory(rows) {
	const map = /* @__PURE__ */ new Map();
	for (const r of rows) {
		if (!map.has(r.eventId)) map.set(r.eventId, {
			eventId: r.eventId,
			eventTitle: r.eventTitle,
			eventStartsAt: r.eventStartsAt,
			tickets: []
		});
		map.get(r.eventId).tickets.push(r);
	}
	return [...map.values()].sort((a, b) => a.eventStartsAt < b.eventStartsAt ? -1 : a.eventStartsAt > b.eventStartsAt ? 1 : 0);
}
/**
* Reads an M-Pesa statement exported as CSV. Columns are found by name, so the order does
* not matter. Only credits (money in) with a receipt and an amount are kept.
* Throws when the header has no receipt or amount column, rather than guessing.
*/
function parseMpesaStatement(csv) {
	const lines = String(csv || "").split(/\r?\n/).filter((l) => l.trim() !== "");
	if (lines.length < 2) return [];
	const splitLine = (line) => {
		const out = [];
		let cur = "";
		let q = false;
		for (let i = 0; i < line.length; i++) {
			const ch = line[i];
			if (q) {
				if (ch === "\"" && line[i + 1] === "\"") {
					cur += "\"";
					i++;
				} else if (ch === "\"") q = false;
				else cur += ch;
			} else if (ch === "\"") q = true;
			else if (ch === ",") {
				out.push(cur.trim());
				cur = "";
			} else cur += ch;
		}
		out.push(cur.trim());
		return out;
	};
	const header = splitLine(lines[0]).map((h) => h.toLowerCase());
	const find = (...names) => header.findIndex((h) => names.some((n) => h === n || h.includes(n)));
	const rIdx = find("receipt", "transaction id", "transaction");
	const aIdx = find("paid in", "credit", "amount");
	const dIdx = find("date", "time");
	if (rIdx < 0 || aIdx < 0) throw new Error("This does not look like an M-Pesa statement: a receipt and an amount column are needed.");
	const out = [];
	for (const line of lines.slice(1)) {
		const cells = splitLine(line);
		const receipt = (cells[rIdx] || "").trim().toUpperCase();
		const amount = Number(String(cells[aIdx] || "").replace(/[, ]/g, ""));
		if (!receipt || !Number.isFinite(amount) || amount <= 0) continue;
		out.push({
			receipt,
			amountKes: amount,
			date: dIdx >= 0 ? cells[dIdx] || "" : ""
		});
	}
	return out;
}
/** Matches the statement to paid bookings by receipt, then checks the amount. */
function matchStatement(statement, bookings) {
	const byReceipt = /* @__PURE__ */ new Map();
	for (const b of bookings) if (b.receipt) byReceipt.set(b.receipt.toUpperCase(), b);
	const seen = /* @__PURE__ */ new Set();
	const matched = [];
	const amountMismatches = [];
	const unrecordedCredits = [];
	for (const row of statement) {
		const b = byReceipt.get(row.receipt);
		if (!b) {
			unrecordedCredits.push(row);
			continue;
		}
		seen.add(b.receipt.toUpperCase());
		if (paymentMatches(b.expectedCents, row.amountKes)) matched.push({
			receipt: row.receipt,
			bookingId: b.id,
			amountKes: row.amountKes
		});
		else amountMismatches.push({
			receipt: row.receipt,
			bookingId: b.id,
			expectedKes: b.expectedCents / 100,
			statementKes: row.amountKes
		});
	}
	return {
		matched,
		missingFromStatement: bookings.filter((b) => b.receipt && !seen.has(b.receipt.toUpperCase())),
		unrecordedCredits,
		amountMismatches
	};
}
//#endregion
export { matchStatement as a, paymentMatches as c, toCsv as d, groupTicketHistory as i, reconcileOrganiser as l, WITHDRAWAL_MOVES as n, normalizeKenyanPhone as o, canMove as r, parseMpesaStatement as s, REFUND_MOVES as t, refundEligibility as u };

//# sourceMappingURL=eventshub-rules-BiQ_WOuW.js.map
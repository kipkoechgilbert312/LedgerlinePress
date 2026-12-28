/**
 * EventsHub money and state rules. Pure: no database, no network. The server
 * functions use these rules, and the tests check them without a database.
 */

export const WITHDRAWAL_STATES = ["pending", "approved", "rejected", "paid"] as const;
export type WithdrawalState = (typeof WITHDRAWAL_STATES)[number];

/** Allowed payout moves. A paid or rejected payout cannot change again. */
export const WITHDRAWAL_MOVES: Readonly<Record<WithdrawalState, readonly WithdrawalState[]>> = {
  pending: ["approved", "rejected"],
  approved: ["paid", "rejected"],
  rejected: [],
  paid: [],
};

export const REFUND_STATES = ["requested", "approved", "rejected", "refunded"] as const;
export type RefundState = (typeof REFUND_STATES)[number];

export const REFUND_MOVES: Readonly<Record<RefundState, readonly RefundState[]>> = {
  requested: ["approved", "rejected"],
  approved: ["refunded"],
  rejected: [],
  refunded: [],
};

export function canMove<S extends string>(moves: Readonly<Record<S, readonly S[]>>, from: S, to: S): boolean {
  return (moves[from] ?? []).includes(to);
}

/** Amount tolerance when matching an M-Pesa confirmation to a booking: one shilling. */
export const PAYMENT_TOLERANCE_CENTS = 100;

/** The paid amount must match the booking. Anything else is held for review, never accepted. */
export function paymentMatches(expectedCents: number, receivedKes: number): boolean {
  if (!Number.isFinite(expectedCents) || !Number.isFinite(receivedKes)) return false;
  if (expectedCents <= 0) return false;
  return Math.abs(expectedCents - Math.round(receivedKes * 100)) <= PAYMENT_TOLERANCE_CENTS;
}

/** Kenyan mobile number, accepted in the forms customers actually type. Returns 2547XXXXXXXX or null. */
export function normalizeKenyanPhone(raw: string): string | null {
  const digits = String(raw || "").replace(/\D/g, "");
  let n = digits;
  if (/^0[17]\d{8}$/.test(n)) n = "254" + n.slice(1);
  if (!/^254[17]\d{8}$/.test(n)) return null;
  return n;
}

export type RefundEligibility = { ok: true } | { ok: false; reason: string };

/**
 * A refund can be requested only for a paid booking, before the event starts, when no
 * ticket has been used at the door and no refund is already in progress.
 */
export function refundEligibility(input: {
  registrationStatus: string;
  refundStatus: string;
  eventStartsAt: number | null;
  now: number;
  ticketStatuses: string[];
}): RefundEligibility {
  if (input.registrationStatus !== "paid") return { ok: false, reason: "Only paid bookings can be refunded." };
  if (input.refundStatus && input.refundStatus !== "") return { ok: false, reason: "A refund is already in progress or complete." };
  if (input.eventStartsAt !== null && input.now >= input.eventStartsAt) return { ok: false, reason: "The event has started, so refunds are closed." };
  if (input.ticketStatuses.some((s) => s === "used")) return { ok: false, reason: "A ticket on this booking has already been used." };
  return { ok: true };
}

export type OrganiserNumbers = {
  salesNetCents: number;
  refundsNetCents: number;
  payoutsPaidCents: number;
  balanceCents: number;
  pendingCents: number;
  paidTicketsWithoutTickets: number;
};

export type Discrepancy = { code: string; message: string; amountCents: number };

/**
 * Reconciles one organiser. The ledger invariant is:
 *   balance + pending  =  sales net  -  refunds net  -  payouts paid
 * Any difference is reported, and so is any paid booking that has no ticket.
 */
export function reconcileOrganiser(n: OrganiserNumbers): { expectedCents: number; actualCents: number; discrepancies: Discrepancy[] } {
  const expectedCents = n.salesNetCents - n.refundsNetCents - n.payoutsPaidCents;
  const actualCents = n.balanceCents + n.pendingCents;
  const discrepancies: Discrepancy[] = [];
  if (expectedCents !== actualCents) {
    discrepancies.push({ code: "ledger_mismatch", message: "Balance and pending do not match the ledger.", amountCents: actualCents - expectedCents });
  }
  if (n.balanceCents < 0) discrepancies.push({ code: "negative_balance", message: "Available balance is negative.", amountCents: n.balanceCents });
  if (n.paidTicketsWithoutTickets > 0) {
    discrepancies.push({ code: "paid_without_ticket", message: `${n.paidTicketsWithoutTickets} paid booking(s) have no ticket issued.`, amountCents: 0 });
  }
  return { expectedCents, actualCents, discrepancies };
}

/** CSV with quoting, so names and references containing commas or quotes stay in their column. */
export function toCsv(rows: readonly (readonly (string | number | null | undefined)[])[]): string {
  return rows
    .map((r) =>
      r
        .map((v) => {
          const s = v === null || v === undefined ? "" : String(v);
          return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\n");
}

export type HistoryTicket = {
  eventId: string;
  eventTitle: string;
  eventStartsAt: string;
  code: string;
  status: string;
  registrationStatus: string;
  registrationId?: string;
  refundStatus?: string;
};

/** Groups a reader's tickets by event, earliest event first. */
export function groupTicketHistory(rows: readonly HistoryTicket[]): { eventId: string; eventTitle: string; eventStartsAt: string; tickets: HistoryTicket[] }[] {
  const map = new Map<string, { eventId: string; eventTitle: string; eventStartsAt: string; tickets: HistoryTicket[] }>();
  for (const r of rows) {
    if (!map.has(r.eventId)) map.set(r.eventId, { eventId: r.eventId, eventTitle: r.eventTitle, eventStartsAt: r.eventStartsAt, tickets: [] });
    map.get(r.eventId)!.tickets.push(r);
  }
  return [...map.values()].sort((a, b) => (a.eventStartsAt < b.eventStartsAt ? -1 : a.eventStartsAt > b.eventStartsAt ? 1 : 0));
}

/* ---------- M-Pesa statement reconciliation ---------- */

export type StatementRow = { receipt: string; amountKes: number; date: string };

/**
 * Reads an M-Pesa statement exported as CSV. Columns are found by name, so the order does
 * not matter. Only credits (money in) with a receipt and an amount are kept.
 * Throws when the header has no receipt or amount column, rather than guessing.
 */
export function parseMpesaStatement(csv: string): StatementRow[] {
  const lines = String(csv || "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length < 2) return [];
  const splitLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") {
        out.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const header = splitLine(lines[0]).map((h) => h.toLowerCase());
  const find = (...names: string[]) => header.findIndex((h) => names.some((n) => h === n || h.includes(n)));
  const rIdx = find("receipt", "transaction id", "transaction");
  const aIdx = find("paid in", "credit", "amount");
  const dIdx = find("date", "time");
  if (rIdx < 0 || aIdx < 0) throw new Error("This does not look like an M-Pesa statement: a receipt and an amount column are needed.");
  const out: StatementRow[] = [];
  for (const line of lines.slice(1)) {
    const cells = splitLine(line);
    const receipt = (cells[rIdx] || "").trim().toUpperCase();
    const amount = Number(String(cells[aIdx] || "").replace(/[, ]/g, ""));
    if (!receipt || !Number.isFinite(amount) || amount <= 0) continue;
    out.push({ receipt, amountKes: amount, date: dIdx >= 0 ? cells[dIdx] || "" : "" });
  }
  return out;
}

export type PaidBooking = { id: string; receipt: string; expectedCents: number; eventTitle: string; status: string };

export type StatementMatch = {
  matched: { receipt: string; bookingId: string; amountKes: number }[];
  /** Paid in EventsHub, but no matching credit on the statement. */
  missingFromStatement: PaidBooking[];
  /** Credit on the statement that EventsHub has no paid booking for. */
  unrecordedCredits: StatementRow[];
  /** Matched by receipt, but the amount differs. */
  amountMismatches: { receipt: string; bookingId: string; expectedKes: number; statementKes: number }[];
};

/** Matches the statement to paid bookings by receipt, then checks the amount. */
export function matchStatement(statement: readonly StatementRow[], bookings: readonly PaidBooking[]): StatementMatch {
  const byReceipt = new Map<string, PaidBooking>();
  for (const b of bookings) if (b.receipt) byReceipt.set(b.receipt.toUpperCase(), b);
  const seen = new Set<string>();
  const matched: StatementMatch["matched"] = [];
  const amountMismatches: StatementMatch["amountMismatches"] = [];
  const unrecordedCredits: StatementRow[] = [];
  for (const row of statement) {
    const b = byReceipt.get(row.receipt);
    if (!b) {
      unrecordedCredits.push(row);
      continue;
    }
    seen.add(b.receipt.toUpperCase());
    if (paymentMatches(b.expectedCents, row.amountKes)) matched.push({ receipt: row.receipt, bookingId: b.id, amountKes: row.amountKes });
    else amountMismatches.push({ receipt: row.receipt, bookingId: b.id, expectedKes: b.expectedCents / 100, statementKes: row.amountKes });
  }
  const missingFromStatement = bookings.filter((b) => b.receipt && !seen.has(b.receipt.toUpperCase()));
  return { matched, missingFromStatement, unrecordedCredits, amountMismatches };
}

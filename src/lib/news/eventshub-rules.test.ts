import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WITHDRAWAL_MOVES, REFUND_MOVES, canMove, paymentMatches, normalizeKenyanPhone, refundEligibility, reconcileOrganiser, toCsv, groupTicketHistory, type HistoryTicket } from "./eventshub-rules.ts";

describe("payout moves", () => {
  it("a payout goes pending, approved, paid, and a paid one cannot change", () => {
    assert.equal(canMove(WITHDRAWAL_MOVES, "pending", "approved"), true);
    assert.equal(canMove(WITHDRAWAL_MOVES, "approved", "paid"), true);
    assert.equal(canMove(WITHDRAWAL_MOVES, "paid", "rejected"), false);
    assert.equal(canMove(WITHDRAWAL_MOVES, "rejected", "approved"), false);
  });
  it("a payout cannot be paid without approval first", () => {
    assert.equal(canMove(WITHDRAWAL_MOVES, "pending", "paid"), false);
  });
});

describe("refund moves", () => {
  it("a refund is requested, approved, then refunded; nothing else", () => {
    assert.equal(canMove(REFUND_MOVES, "requested", "approved"), true);
    assert.equal(canMove(REFUND_MOVES, "approved", "refunded"), true);
    assert.equal(canMove(REFUND_MOVES, "requested", "refunded"), false);
    assert.equal(canMove(REFUND_MOVES, "refunded", "approved"), false);
  });
});

describe("payment amount matching", () => {
  it("accepts the booked amount, with a one-shilling tolerance", () => {
    assert.equal(paymentMatches(150000, 1500), true);
    assert.equal(paymentMatches(150000, 1501), true);
  });
  it("rejects a short or over payment", () => {
    assert.equal(paymentMatches(150000, 1000), false);
    assert.equal(paymentMatches(150000, 3000), false);
  });
  it("rejects a zero or missing expected amount", () => {
    assert.equal(paymentMatches(0, 0), false);
    assert.equal(paymentMatches(NaN, 100), false);
  });
});

describe("Kenyan mobile numbers", () => {
  it("accepts the common forms and returns 2547… or 2541…", () => {
    assert.equal(normalizeKenyanPhone("0712 345 678"), "254712345678");
    assert.equal(normalizeKenyanPhone("+254 112 345 678"), "254112345678");
    assert.equal(normalizeKenyanPhone("254712345678"), "254712345678");
  });
  it("rejects anything that is not a mobile number", () => {
    assert.equal(normalizeKenyanPhone("12345"), null);
    assert.equal(normalizeKenyanPhone("0212345678"), null);
    assert.equal(normalizeKenyanPhone(""), null);
  });
});

describe("refund eligibility", () => {
  const base = { registrationStatus: "paid", refundStatus: "", eventStartsAt: Date.parse("2027-01-10T10:00:00Z"), now: Date.parse("2027-01-01T10:00:00Z"), ticketStatuses: ["valid", "valid"] };
  it("allows a refund for a paid booking before the event", () => {
    assert.equal(refundEligibility(base).ok, true);
  });
  it("refuses an unpaid booking", () => {
    assert.equal(refundEligibility({ ...base, registrationStatus: "pending_payment" }).ok, false);
  });
  it("refuses once the event has started", () => {
    assert.equal(refundEligibility({ ...base, now: Date.parse("2027-01-10T11:00:00Z") }).ok, false);
  });
  it("refuses when a ticket has been used at the door", () => {
    assert.equal(refundEligibility({ ...base, ticketStatuses: ["valid", "used"] }).ok, false);
  });
  it("refuses a second refund for the same booking", () => {
    assert.equal(refundEligibility({ ...base, refundStatus: "requested" }).ok, false);
  });
});

describe("organiser reconciliation", () => {
  const clean = { salesNetCents: 100000, refundsNetCents: 10000, payoutsPaidCents: 40000, balanceCents: 30000, pendingCents: 20000, paidTicketsWithoutTickets: 0 };
  it("reports no discrepancy when the ledger balances", () => {
    const r = reconcileOrganiser(clean);
    assert.equal(r.expectedCents, 50000);
    assert.equal(r.actualCents, 50000);
    assert.deepEqual(r.discrepancies, []);
  });
  it("reports a mismatch with its size", () => {
    const r = reconcileOrganiser({ ...clean, balanceCents: 25000 });
    assert.equal(r.discrepancies[0].code, "ledger_mismatch");
    assert.equal(r.discrepancies[0].amountCents, -5000);
  });
  it("flags a negative balance and paid bookings without tickets", () => {
    const codes = reconcileOrganiser({ ...clean, balanceCents: -100, pendingCents: 50100, paidTicketsWithoutTickets: 2 }).discrepancies.map((d) => d.code);
    assert.ok(codes.includes("negative_balance"));
    assert.ok(codes.includes("paid_without_ticket"));
  });
});

describe("csv export", () => {
  it("quotes commas, quotes and newlines so each value stays in its column", () => {
    const out = toCsv([["name", "note"], ["Amina, Ltd", 'said "yes"\nthen left']]);
    assert.equal(out, 'name,note\n"Amina, Ltd","said ""yes""\nthen left"');
  });
  it("writes empty cells for null and undefined", () => {
    assert.equal(toCsv([[null, undefined, 0]]), ",,0");
  });
});

describe("ticket history", () => {
  const t = (eventId: string, title: string, starts: string, code: string): HistoryTicket => ({ eventId, eventTitle: title, eventStartsAt: starts, code, status: "valid", registrationStatus: "paid" });
  it("groups tickets by event, earliest event first", () => {
    const g = groupTicketHistory([t("b", "Later", "2027-03-01T00:00:00Z", "A"), t("a", "Sooner", "2027-01-01T00:00:00Z", "B"), t("a", "Sooner", "2027-01-01T00:00:00Z", "C")]);
    assert.deepEqual(g.map((x) => x.eventId), ["a", "b"]);
    assert.equal(g[0].tickets.length, 2);
  });
});

import { parseMpesaStatement, matchStatement } from "./eventshub-rules.ts";

describe("M-Pesa statement parsing", () => {
  it("finds the columns by name, in any order, and keeps only money in", () => {
    const csv = [
      "Date,Details,Paid in,Withdrawn,Receipt",
      '2027-01-03 10:00,"Customer, Amina",1500.00,,QAB12CDE34',
      "2027-01-03 11:00,Withdrawal,,500.00,QBB99ZZZ11",
      "2027-01-03 12:00,Business,2000,,QCC77YYY22",
    ].join("\n");
    const rows = parseMpesaStatement(csv);
    assert.deepEqual(rows.map((r) => [r.receipt, r.amountKes]), [["QAB12CDE34", 1500], ["QCC77YYY22", 2000]]);
  });
  it("refuses a file without a receipt or an amount column", () => {
    assert.throws(() => parseMpesaStatement("Date,Name\n2027-01-03,Amina"), /does not look like an M-Pesa statement/);
  });
  it("returns nothing for an empty file", () => {
    assert.deepEqual(parseMpesaStatement(""), []);
  });
});

describe("statement matching", () => {
  const bookings = [
    { id: "b1", receipt: "QAB12CDE34", expectedCents: 150000, eventTitle: "Expo", status: "paid" },
    { id: "b2", receipt: "QDD11AAA22", expectedCents: 50000, eventTitle: "Talk", status: "paid" },
    { id: "b3", receipt: "QEE33BBB44", expectedCents: 20000, eventTitle: "Meetup", status: "paid" },
  ];
  it("matches by receipt and amount, and lists both kinds of gap", () => {
    const statement = [
      { receipt: "QAB12CDE34", amountKes: 1500, date: "" },
      { receipt: "QDD11AAA22", amountKes: 400, date: "" },
      { receipt: "QZZ00ZZZ00", amountKes: 999, date: "" },
    ];
    const m = matchStatement(statement, bookings);
    assert.deepEqual(m.matched.map((x) => x.bookingId), ["b1"]);
    assert.deepEqual(m.amountMismatches.map((x) => x.bookingId), ["b2"]);
    assert.deepEqual(m.unrecordedCredits.map((x) => x.receipt), ["QZZ00ZZZ00"]);
    assert.deepEqual(m.missingFromStatement.map((x) => x.id), ["b3"]);
  });
  it("treats a receipt in lower case as the same receipt", () => {
    const m = matchStatement([{ receipt: "QAB12CDE34", amountKes: 1500, date: "" }], [{ ...bookings[0], receipt: "qab12cde34" }]);
    assert.equal(m.matched.length, 1);
  });
});

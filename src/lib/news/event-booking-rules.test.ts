import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { availability, bookingReference, bookingStatusView, bookingTotals, canRetry, isBookingReference, isHoldExpired, paymentGuard, ticketSelection, RESERVATION_MINUTES, RETRY_GUARD_SECONDS } from "./event-booking-rules.ts";

const NOW = Date.parse("2027-03-01T10:00:00Z");
const future = NOW + 5 * 86_400_000;
const open = { now: NOW, startsAt: future, bookingDeadline: null, eventCapacity: 0, registrationCount: 0, reserved: 0, typeRemaining: null, salesOpen: true };

describe("totals shown before payment", () => {
  it("shows the subtotal, the service fee and the total that is charged", () => {
    assert.deepEqual(bookingTotals(150000, 2, 5), { subtotalCents: 300000, feeCents: 15000, totalCents: 315000 });
  });
  it("charges no fee on a free ticket or when the fee is zero", () => {
    assert.equal(bookingTotals(0, 2, 5).feeCents, 0);
    assert.equal(bookingTotals(150000, 1, 0).feeCents, 0);
  });
  it("rounds the fee to the cent", () => {
    assert.equal(bookingTotals(33333, 1, 5).feeCents, 1667);
  });
});

describe("availability tells the truth, with a reason", () => {
  it("is available with no limit", () => {
    assert.equal(availability(open).state, "available");
  });
  it("is sold out only when the places really are gone", () => {
    const a = availability({ ...open, eventCapacity: 100, registrationCount: 100 });
    assert.equal(a.state, "sold_out");
    assert.equal(a.reason, "Sold out. No tickets are left.");
  });
  it("counts seats held for a pending payment as taken", () => {
    assert.equal(availability({ ...open, eventCapacity: 10, registrationCount: 5, reserved: 5 }).state, "sold_out");
  });
  it("is limited only when the count is genuinely low", () => {
    assert.equal(availability({ ...open, eventCapacity: 100, registrationCount: 95 }).state, "limited");
    assert.equal(availability({ ...open, eventCapacity: 100, registrationCount: 10 }).state, "available");
  });
  it("uses the smallest ticket category when that is the limit", () => {
    assert.equal(availability({ ...open, typeRemaining: 0 }).state, "sold_out");
  });
  it("closes after the event starts or the deadline passes", () => {
    assert.equal(availability({ ...open, startsAt: NOW - 1 }).state, "event_started");
    assert.equal(availability({ ...open, bookingDeadline: NOW - 1 }).state, "sales_closed");
  });
  it("closes when sales are switched off", () => {
    assert.equal(availability({ ...open, salesOpen: false }).state, "sales_closed");
  });
});

describe("ticket selection is checked before checkout", () => {
  const base = { enabled: true, salesStart: null, salesEnd: null, now: NOW, quantity: 2, maxPerBuyer: 4, remaining: 10 };
  it("accepts a valid quantity", () => {
    assert.equal(ticketSelection(base).ok, true);
  });
  it("refuses more than the per-buyer limit, or more than are left", () => {
    assert.equal(ticketSelection({ ...base, quantity: 5 }).ok, false);
    assert.equal(ticketSelection({ ...base, quantity: 3, remaining: 2 }).ok, false);
  });
  it("refuses a category that is off sale or outside its sales window", () => {
    assert.equal(ticketSelection({ ...base, enabled: false }).ok, false);
    assert.equal(ticketSelection({ ...base, salesEnd: NOW - 1 }).ok, false);
    assert.equal(ticketSelection({ ...base, salesStart: NOW + 1 }).ok, false);
  });
  it("refuses a zero or fractional quantity", () => {
    assert.equal(ticketSelection({ ...base, quantity: 0 }).ok, false);
    assert.equal(ticketSelection({ ...base, quantity: 1.5 }).ok, false);
  });
});

describe("status names follow the procedure", () => {
  it("maps each stored state to the name the visitor sees", () => {
    assert.equal(bookingStatusView("pending_payment").label, "Pending payment");
    assert.equal(bookingStatusView("paid").label, "Confirmed");
    assert.equal(bookingStatusView("registered").label, "Confirmed");
    assert.equal(bookingStatusView("payment_failed").label, "Failed");
    assert.equal(bookingStatusView("expired").label, "Expired");
    assert.equal(bookingStatusView("paid", "requested").label, "Refund requested");
    assert.equal(bookingStatusView("refunded").label, "Refunded");
    assert.equal(bookingStatusView("cancelled").label, "Cancelled");
  });
  it("retry is offered only for failed or expired bookings while sales are open", () => {
    assert.equal(canRetry("payment_failed", "available"), true);
    assert.equal(canRetry("expired", "limited"), true);
    assert.equal(canRetry("paid", "available"), false);
    assert.equal(canRetry("payment_failed", "sold_out"), false);
  });
});

describe("no double charge", () => {
  it("refuses a second payment request while the first may still be awaiting the PIN", () => {
    const g = paymentGuard(NOW - 30_000, NOW);
    assert.equal(g.blocked, true);
    assert.ok(g.waitSeconds > 0 && g.waitSeconds <= RETRY_GUARD_SECONDS);
  });
  it("allows a new attempt once the guard window has passed", () => {
    assert.equal(paymentGuard(NOW - (RETRY_GUARD_SECONDS + 1) * 1000, NOW).blocked, false);
  });
  it("a pending hold expires after the reservation window", () => {
    assert.equal(isHoldExpired(NOW - (RESERVATION_MINUTES - 1) * 60_000, NOW), false);
    assert.equal(isHoldExpired(NOW - (RESERVATION_MINUTES + 1) * 60_000, NOW), true);
    assert.equal(isHoldExpired(null, NOW), false);
  });
});

describe("booking references", () => {
  it("are eight characters from an alphabet with no look-alikes", () => {
    const ref = bookingReference(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]));
    assert.equal(ref.length, 8);
    assert.ok(isBookingReference(ref));
    assert.ok(!/[0O1I]/.test(ref));
  });
  it("rejects too few random bytes rather than producing a weak reference", () => {
    assert.throws(() => bookingReference(new Uint8Array([1, 2])));
  });
  it("accepts only a reference in the right shape", () => {
    assert.equal(isBookingReference("ABCD2345"), true);
    assert.equal(isBookingReference("abcd2345"), false);
    assert.equal(isBookingReference("A0O1I234"), false);
  });
});

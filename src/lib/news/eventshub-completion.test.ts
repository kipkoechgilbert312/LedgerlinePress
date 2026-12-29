/**
 * EventsHub completion checks. Money rules are unit-tested in eventshub-rules.test.ts.
 * These checks read the source to confirm the safety rules that a database test would
 * otherwise be needed for: admin-only actions, idempotent callbacks, scoped queries,
 * and proof required for guest ticket lookup.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const srv = readFileSync("src/lib/news/eventshub-completion.server.ts", "utf8");
const fns = readFileSync("src/lib/news/eventshub-completion-function.ts", "utf8");
const cb = readFileSync("src/routes/api/mpesa/stk-callback.ts", "utf8");
const page = readFileSync("src/routes/event/$slug.tsx", "utf8");

/** The body of one exported async function in the server module. */
function bodyOf(name: string): string {
  const start = srv.indexOf(`export async function ${name}(`);
  if (start < 0) return "";
  const next = srv.indexOf("\nexport async function", start + 10);
  return srv.slice(start, next < 0 ? undefined : next);
}

describe("paid bookings", () => {
  it("a paid event starts an M-Pesa payment, and the event page uses it", () => {
    assert.ok(bodyOf("startPaidBooking").includes("stkPush("));
    const panel = readFileSync("src/components/event-booking-panel.tsx", "utf8");
    assert.ok(panel.includes("startPaidBookingFn") && page.includes("EventBookingPanel"));
  });
  it("a booking is marked paid only from pending, so a repeated callback does nothing", () => {
    const body = bodyOf("handleEventStkResult");
    assert.ok(body.includes("where id = ${reg.id} and status in ('pending_payment', 'expired', 'payment_failed') returning id"));
    assert.ok(body.includes("if (!claimed[0]) return true;"));
  });
  it("a payment is accepted only when the amount matches the booking", () => {
    const body = bodyOf("handleEventStkResult");
    assert.ok(body.includes("paymentMatches(num(reg.amount_cents) + num(reg.service_fee_cents), input.amountKes)"));
    assert.ok(body.includes("booking_amount_mismatch"));
  });
  it("a paid booking that finds the event full is held for refund, not silently credited", () => {
    const body = bodyOf("handleEventStkResult");
    assert.ok(body.includes("refund_due"));
  });
  it("the M-Pesa callback hands EventsHub results to this handler", () => {
    assert.ok(cb.includes("handleEventStkResult"));
  });
  it("the callback records a failed payment without issuing a ticket", () => {
    const body = bodyOf("handleEventStkResult");
    assert.ok(body.includes("payment_failed"));
  });
});

describe("refunds", () => {
  it("a refund is recorded only with the provider reference", () => {
    const body = bodyOf("decideRefund");
    assert.ok(body.includes("Enter the payment reference of the refund before approving."));
  });
  it("approving a refund reverses the organiser's share and releases the places", () => {
    const body = bodyOf("decideRefund");
    assert.ok(body.includes("balance_cents = balance_cents - ${saleNet}"));
    assert.ok(body.includes("registration_count = greatest(0"));
    assert.ok(body.includes("status = 'refunded'"));
  });
  it("only admins decide refunds", () => {
    assert.ok(bodyOf("decideRefund").includes("await assertAdmin(input.adminId)"));
  });
  it("an attendee can refund only their own booking; an organiser only their own event", () => {
    const body = bodyOf("requestRefund");
    assert.ok(body.includes('input.by === "attendee" && text(reg.user_id) !== input.userId'));
    assert.ok(body.includes('input.by === "organiser" && text(reg.author_id) !== input.userId'));
  });
  it("refund eligibility is checked by the rules before a request is written", () => {
    const body = bodyOf("requestRefund");
    assert.ok(body.includes("refundEligibility("));
  });
});

describe("payouts", () => {
  it("a payout changes only from its current state (compare-and-set)", () => {
    const body = bodyOf("decideWithdrawal");
    assert.ok(body.includes("and status = 'approved' returning id"));
    assert.ok(body.includes("and status = ${text(w.status)} returning id"));
  });
  it("a payout cannot be marked paid without a provider reference", () => {
    assert.ok(bodyOf("decideWithdrawal").includes("Enter the payment reference before marking this payout paid."));
  });
  it("rejecting a payout returns the money to the organiser", () => {
    assert.ok(bodyOf("decideWithdrawal").includes("balance_cents = balance_cents + ${amount}"));
  });
  it("only admins decide payouts", () => {
    assert.ok(bodyOf("decideWithdrawal").includes("await assertAdmin(input.adminId)"));
  });
});

describe("reconciliation", () => {
  it("counts only money kinds, so ticket records are not double-counted", () => {
    const body = bodyOf("reconciliationReport");
    assert.ok(body.includes("l.kind = 'sale'") && body.includes("l.kind = 'refund'") && body.includes("l.kind = 'payout'"));
    assert.ok(!body.includes("'ticket_issued'"));
  });
  it("is admin-only", () => {
    assert.ok(bodyOf("reconciliationReport").includes("await assertAdmin(adminId)"));
  });
});

describe("ticket history", () => {
  it("a signed-in reader sees only their own bookings", () => {
    assert.ok(bodyOf("myTicketHistory").includes("where r.user_id = ${userId}"));
  });
  it("a guest needs both the email and a ticket code or receipt for the same booking", () => {
    const body = bodyOf("guestTicketHistory");
    assert.ok(body.includes("lower(r.attendee_email) = ${email}"));
    assert.ok(body.includes("if (!email.includes(\"@\") || (!code && !receipt))"));
  });
});

describe("audit trail", () => {
  it("moderation, payments, refunds and payouts are written to the audit log", () => {
    const eh = readFileSync("src/lib/news/eventshub.server.ts", "utf8");
    assert.ok(eh.includes("insert into event_audit_log"));
    for (const action of ["refund_approved", "payout_paid", "booking_paid", "moderation_note"]) {
      assert.ok(srv.includes(action) || eh.includes(action), action);
    }
  });
  it("notes and the audit list are admin-only", () => {
    assert.ok(bodyOf("addModerationNote").includes("await assertAdmin(input.adminId)"));
    assert.ok(bodyOf("listEventAudit").includes("await assertAdmin(input.adminId)"));
  });
});

describe("server functions", () => {
  it("every admin function is authenticated and not cached (POST)", () => {
    for (const name of ["decideRefundFn", "decideWithdrawalFn", "listAdminFinanceFn", "reconciliationReportFn", "addModerationNoteFn", "listEventAuditFn"]) {
      const start = fns.indexOf(`export const ${name}`);
      assert.ok(start >= 0, name);
      const block = fns.slice(start, fns.indexOf("export const", start + 10) < 0 ? undefined : fns.indexOf("export const", start + 10));
      assert.ok(block.includes("authMiddleware") && block.includes('method: "POST"'), name);
    }
  });
});

describe("remaining parts", () => {
  it("guest lookups are rate-limited per email before any query runs", () => {
    const body = bodyOf("guestTicketHistory");
    assert.ok(body.indexOf("checkRateLimit(") > 0);
    assert.ok(body.indexOf("checkRateLimit(") < body.indexOf("from event_registrations r"));
    assert.ok(body.includes("ticket-lookup:${email}"));
  });
  it("a refund-due booking is resolved only from refund_due, by an admin, with a reference", () => {
    const body = bodyOf("resolveRefundDue");
    assert.ok(body.includes("await assertAdmin(input.adminId)"));
    assert.ok(body.includes("where id = ${input.registrationId} and status = 'refund_due'"));
    assert.ok(body.includes("Enter the reference of the refund you sent."));
    assert.ok(!body.includes("insert into event_ledger"), "no ledger movement: the organiser was never credited");
  });
  it("the statement check is admin-only and bounded in size", () => {
    const body = bodyOf("statementReconciliation");
    assert.ok(body.includes("await assertAdmin(input.adminId)"));
    assert.ok(body.includes("2_000_000"));
  });
  it("the finance and reconciliation pages use the new functions", () => {
    const fin = readFileSync("src/routes/desk.eventshub-finance.tsx", "utf8");
    const rec = readFileSync("src/routes/desk.eventshub-reconciliation.tsx", "utf8");
    assert.ok(fin.includes("resolveRefundDueFn"));
    assert.ok(rec.includes("statementReconciliationFn"));
  });
});

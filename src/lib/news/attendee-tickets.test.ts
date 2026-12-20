import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { orderStatus, splitTickets, summary, ticketDocument, escapeHtml, type TicketRow } from "./attendee-tickets.ts";

const NOW = Date.parse("2026-06-15T12:00:00Z");
const row = (o: Partial<TicketRow>): TicketRow => ({
  orderId: "o1", eventSlug: "expo", eventTitle: "Expo", startsAtMs: Date.parse("2026-07-01T10:00:00Z"), endsAtMs: null,
  venue: "KICC", isOnline: false, quantity: 2, amountCents: 200000, currency: "KES", status: "paid",
  ticketCode: "TKT-ABCD1234", paymentRef: "ref", createdAtMs: NOW - 86400000, paidAtMs: NOW - 86000000, ...o,
});

describe("order status", () => {
  it("maps stored statuses to attendee meaning", () => {
    assert.equal(orderStatus("paid"), "paid");
    assert.equal(orderStatus("pending"), "pending");
    assert.equal(orderStatus("refunded"), "failed");
    assert.equal(orderStatus("weird"), "other");
  });
});

describe("splitting tickets", () => {
  it("shows only paid tickets as upcoming or past, soonest first", () => {
    const rows = [
      row({ orderId: "later", startsAtMs: Date.parse("2026-08-01T00:00:00Z") }),
      row({ orderId: "sooner", startsAtMs: Date.parse("2026-06-20T00:00:00Z") }),
      row({ orderId: "old", startsAtMs: Date.parse("2026-01-01T00:00:00Z") }),
      row({ orderId: "unpaid", status: "pending" }),
    ];
    const s = splitTickets(rows, NOW);
    assert.deepEqual(s.upcoming.map((r) => r.orderId), ["sooner", "later"]);
    assert.deepEqual(s.past.map((r) => r.orderId), ["old"]);
    assert.deepEqual(s.pending.map((r) => r.orderId), ["unpaid"]);
  });
  it("keeps events without a date in upcoming", () => {
    assert.equal(splitTickets([row({ startsAtMs: null })], NOW).upcoming.length, 1);
  });
});

describe("summary", () => {
  it("counts events, tickets and spend per currency from paid orders only", () => {
    const s = summary([row({ quantity: 2, amountCents: 200000 }), row({ orderId: "o2", eventSlug: "gala", quantity: 1, amountCents: 50000, currency: "USD" }), row({ orderId: "o3", status: "pending" })], NOW);
    assert.equal(s.eventsBooked, 2);
    assert.equal(s.ticketsHeld, 3);
    assert.equal(s.pendingPayments, 1);
    assert.deepEqual(s.spentByCurrency, { KES: 200000, USD: 50000 });
  });
});

describe("ticket document", () => {
  it("escapes event and attendee text so it cannot inject markup", () => {
    const html = ticketDocument(row({ eventTitle: "<script>alert(1)</script>" }), "Ann & <b>Bob</b>");
    assert.ok(!html.includes("<script>alert"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes("Ann &amp; &lt;b&gt;Bob&lt;/b&gt;"));
    assert.ok(html.includes("TKT-ABCD1234"));
  });
  it("escapes quotes", () => {
    assert.equal(escapeHtml(`a"b'c`), "a&quot;b&#39;c");
  });
});

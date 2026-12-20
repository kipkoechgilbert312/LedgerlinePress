/**
 * Attendee rules for paid and free event tickets. Pure: no database or framework.
 * An attendee sees their own tickets, payments and summary. They do not manage events.
 */

export type OrderStatus = "paid" | "pending" | "failed" | "other";

export function orderStatus(raw: string): OrderStatus {
  const s = String(raw || "").toLowerCase();
  if (s === "paid" || s === "confirmed" || s === "free") return "paid";
  if (s === "pending") return "pending";
  if (s === "failed" || s === "cancelled" || s === "refunded") return "failed";
  return "other";
}

export type TicketRow = {
  orderId: string;
  eventSlug: string;
  eventTitle: string;
  startsAtMs: number | null;
  endsAtMs: number | null;
  venue: string;
  isOnline: boolean;
  quantity: number;
  amountCents: number;
  currency: string;
  status: OrderStatus;
  ticketCode: string;
  paymentRef: string;
  createdAtMs: number;
  paidAtMs: number | null;
};

export function splitTickets(rows: TicketRow[], nowMs: number) {
  const usable = rows.filter((r) => r.status === "paid");
  const upcoming = usable.filter((r) => r.startsAtMs === null || r.startsAtMs >= nowMs).sort((a, b) => (a.startsAtMs ?? 0) - (b.startsAtMs ?? 0));
  const past = usable.filter((r) => r.startsAtMs !== null && r.startsAtMs < nowMs).sort((a, b) => (b.startsAtMs ?? 0) - (a.startsAtMs ?? 0));
  return { upcoming, past, pending: rows.filter((r) => r.status === "pending"), failed: rows.filter((r) => r.status === "failed") };
}

export function summary(rows: TicketRow[], nowMs: number) {
  const s = splitTickets(rows, nowMs);
  const paid = rows.filter((r) => r.status === "paid");
  const byCurrency: Record<string, number> = {};
  for (const r of paid) byCurrency[r.currency] = (byCurrency[r.currency] || 0) + r.amountCents;
  return {
    eventsBooked: new Set(paid.map((r) => r.eventSlug)).size,
    upcomingEvents: s.upcoming.length,
    pastEvents: s.past.length,
    ticketsHeld: paid.reduce((a, r) => a + r.quantity, 0),
    pendingPayments: s.pending.length,
    spentByCurrency: byCurrency,
  };
}

export function escapeHtml(v: string): string {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

/** A printable ticket. Every value is escaped, so event or attendee text cannot inject markup. */
export function ticketDocument(t: TicketRow, attendeeName: string): string {
  const when = t.startsAtMs ? new Date(t.startsAtMs).toUTCString() : "Date to be confirmed";
  const where = t.isOnline ? "Online" : t.venue || "Venue to be confirmed";
  return `<!doctype html><html><head><meta charset="utf-8"><title>Ticket ${escapeHtml(t.ticketCode)}</title>
<style>body{font-family:system-ui,sans-serif;background:#f5f8fc;padding:24px}.t{max-width:480px;margin:auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e2e8f0}
h1{font-size:22px;margin:0 0 6px;color:#07152d}.k{font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:.08em;margin-top:14px}
.v{font-size:15px;color:#0f172a}.code{font-family:ui-monospace,monospace;font-size:22px;letter-spacing:.12em;color:#12366a;margin-top:18px}</style></head>
<body><div class="t"><p class="k">LedgerlinePress event ticket</p><h1>${escapeHtml(t.eventTitle)}</h1>
<p class="k">Attendee</p><p class="v">${escapeHtml(attendeeName || "Attendee")}</p>
<p class="k">Date</p><p class="v">${escapeHtml(when)}</p>
<p class="k">Venue</p><p class="v">${escapeHtml(where)}</p>
<p class="k">Tickets</p><p class="v">${t.quantity}</p>
<p class="code">${escapeHtml(t.ticketCode)}</p>
<p class="k">Order</p><p class="v">${escapeHtml(t.orderId)}</p>
</div></body></html>`;
}

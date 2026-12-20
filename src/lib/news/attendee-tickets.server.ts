/** Server: an attendee's own tickets, payments and summary. Every query is scoped to the signed-in user. */
import { getSql } from "@/lib/db";
import { orderStatus, summary, splitTickets, ticketDocument, type TicketRow } from "./attendee-tickets";

const text = (v: unknown) => (v == null ? "" : String(v));
const int = (v: unknown) => Math.trunc(Number(v) || 0);
const pick = (r: any, ...keys: string[]) => {
  for (const k of keys) if (r[k] !== undefined && r[k] !== null) return r[k];
  return null;
};

async function myOrders(userId: string): Promise<TicketRow[]> {
  if (!userId) return [];
  const sql = await getSql();
  const rows = await sql.query(
    `select o.id as order_id, o.quantity, o.amount_cents, o.status as order_status, o.payment_ref,
            o.ticket_code, o.created_at as order_created_at, o.paid_at as order_paid_at,
            e.*
     from event_ticket_orders o
     left join events e on e.id = o.event_id
     where o.user_id = $1
     order by o.created_at desc
     limit 300`,
    [userId],
  );
  return (rows as any[]).map((r) => {
    const starts = pick(r, "starts_at", "startsAt");
    const ends = pick(r, "ends_at", "endsAt");
    return {
      orderId: text(r.order_id),
      eventSlug: text(pick(r, "slug") ?? ""),
      eventTitle: text(pick(r, "title") ?? "Event"),
      startsAtMs: starts ? new Date(starts).getTime() : null,
      endsAtMs: ends ? new Date(ends).getTime() : null,
      venue: [text(pick(r, "location_name", "locationName")), text(pick(r, "city"))].filter(Boolean).join(", "),
      isOnline: pick(r, "is_online", "isOnline") === true,
      quantity: int(r.quantity),
      amountCents: int(r.amount_cents),
      currency: text(pick(r, "currency") ?? "KES") || "KES",
      status: orderStatus(text(r.order_status)),
      ticketCode: text(r.ticket_code),
      paymentRef: text(r.payment_ref),
      createdAtMs: new Date(r.order_created_at).getTime(),
      paidAtMs: r.order_paid_at ? new Date(r.order_paid_at).getTime() : null,
    } as TicketRow;
  });
}

/** Everything the attendee dashboard needs, in one call. */
export async function attendeeDashboard(userId: string) {
  const rows = await myOrders(userId);
  const nowMs = Date.now();
  const s = splitTickets(rows, nowMs);
  return {
    summary: summary(rows, nowMs),
    upcoming: s.upcoming,
    past: s.past,
    payments: rows.map((r) => ({
      orderId: r.orderId,
      eventTitle: r.eventTitle,
      amountCents: r.amountCents,
      currency: r.currency,
      status: r.status,
      paymentRef: r.paymentRef,
      createdAtMs: r.createdAtMs,
      paidAtMs: r.paidAtMs,
    })),
  };
}

/** A ticket document for download. Only the order's owner can get it, and only once it is paid. */
export async function downloadTicket(userId: string, orderId: string) {
  if (!userId) throw new Error("Sign in to download your ticket.");
  const rows = await myOrders(userId);
  const t = rows.find((r) => r.orderId === orderId);
  if (!t) throw new Error("Ticket not found.");
  if (t.status !== "paid") throw new Error("This ticket is not paid yet. It becomes available after payment is confirmed.");
  const sql = await getSql();
  const who = await sql.query(`select display_name from profiles where user_id = $1 limit 1`, [userId]);
  return {
    filename: `ticket-${t.ticketCode || t.orderId}.html`,
    html: ticketDocument(t, text((who[0] as any)?.display_name)),
  };
}

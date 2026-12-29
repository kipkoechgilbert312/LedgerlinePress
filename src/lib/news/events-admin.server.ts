/**
 * Admin events management: every event with its numbers, one event in detail, cancellation
 * (which opens refunds for paid bookings), and an attendee export. Every function checks
 * the caller is an admin, and every change is audited.
 */
import { getSql } from "@/lib/db";
import { assertAdmin, logEventAudit } from "./eventshub.server.ts";
import { notifyAttendee } from "./eventshub-completion.server.ts";
import { CONFIRMED_STATUSES } from "./events-discovery.server.ts";
import { toCsv } from "./eventshub-rules.ts";
import { sanitizeQuestions } from "./booking-questions.ts";
import { bookingStatusView } from "./event-booking-rules.ts";

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const text = (v: unknown) => (v == null ? "" : String(v));

export const ADMIN_EVENT_STATUSES = ["all", "pending", "published", "rejected", "cancelled", "archived", "draft"] as const;

/** Every event with its counts, newest first. The filters are applied in SQL. */
export async function adminListEvents(input: { adminId: string; status?: string; query?: string }) {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const status = ADMIN_EVENT_STATUSES.includes((input.status || "all") as any) ? (input.status || "all") : "all";
  const q = String(input.query || "").trim().slice(0, 80);
  const rows = await sql`
    select e.id, e.title, e.slug, e.status, e.starts_at, e.is_free, e.price_cents, e.capacity, e.registration_count,
      e.is_featured, e.is_editor_pick, e.organizer_name, e.author_id, e.location_name,
      coalesce((select sum(r.tickets) from event_registrations r where r.event_id = e.id and r.status = any(${[...CONFIRMED_STATUSES]}::text[])), 0) as tickets_sold,
      coalesce((select sum(r.amount_cents) from event_registrations r where r.event_id = e.id and r.status = any(${[...CONFIRMED_STATUSES]}::text[])), 0) as revenue_cents,
      coalesce((select count(*) from event_registrations r where r.event_id = e.id and r.status = 'pending_payment'), 0) as pending_payments,
      coalesce((select count(*) from event_issued_tickets t where t.event_id = e.id and t.checked_in_at is not null), 0) as checked_in,
      coalesce((select count(*) from event_refund_requests rr where rr.event_id = e.id and rr.status = 'requested'), 0) as refunds_open
    from events e
    where (${status} = 'all' or e.status = ${status})
      and (${q} = '' or e.title ilike ${"%" + q + "%"} or e.organizer_name ilike ${"%" + q + "%"} or e.slug ilike ${"%" + q + "%"})
    order by e.starts_at desc
    limit 300`;
  return rows.map((r: Record<string, unknown>) => ({
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    status: text(r.status),
    startsAt: r.starts_at ? new Date(r.starts_at as string).toISOString() : "",
    isFree: !!r.is_free,
    priceCents: num(r.price_cents),
    capacity: num(r.capacity),
    registrationCount: num(r.registration_count),
    featured: !!r.is_featured,
    editorPick: !!r.is_editor_pick,
    organizer: text(r.organizer_name),
    locationName: text(r.location_name),
    ticketsSold: num(r.tickets_sold),
    revenueCents: num(r.revenue_cents),
    pendingPayments: num(r.pending_payments),
    checkedIn: num(r.checked_in),
    refundsOpen: num(r.refunds_open),
  }));
}

/** One event in full: categories, bookings with check-in counts, and refund requests. */
export async function adminEventDetail(input: { adminId: string; eventId: string }) {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const ev = (await sql`select * from events where id = ${input.eventId} limit 1`)[0];
  if (!ev) throw new Error("Event not found.");
  const types = await sql`select id, name, price_cents, capacity, sold, enabled, max_per_buyer from event_ticket_types where event_id = ${input.eventId} order by sort_order`;
  const bookings = await sql`
    select r.id, r.booking_ref, r.attendee_name, r.attendee_email, r.attendee_phone, r.tickets, r.amount_cents, r.service_fee_cents,
      r.status, r.refund_status, r.payment_ref, r.paid_at, r.created_at,
      coalesce((select count(*) from event_issued_tickets t where t.registration_id = r.id and t.checked_in_at is not null), 0) as checked_in
    from event_registrations r where r.event_id = ${input.eventId}
    order by r.created_at desc limit 500`;
  const refunds = await sql`
    select id, registration_id, amount_cents, reason, status, requested_role, provider_ref, created_at
    from event_refund_requests where event_id = ${input.eventId} order by created_at desc limit 200`;
  return {
    event: {
      id: text(ev.id),
      title: text(ev.title),
      status: text(ev.status),
      startsAt: ev.starts_at ? new Date(ev.starts_at).toISOString() : "",
      endsAt: ev.ends_at ? new Date(ev.ends_at).toISOString() : "",
      capacity: num(ev.capacity),
      registrationCount: num(ev.registration_count),
      isFree: !!ev.is_free,
      priceCents: num(ev.price_cents),
      organizer: text(ev.organizer_name),
      refundPolicy: text(ev.refund_policy),
      directionsUrl: text(ev.directions_url),
      bookingQuestions: sanitizeQuestions(ev.booking_questions),
      bookingDeadline: ev.booking_deadline ? new Date(ev.booking_deadline).toISOString() : "",
    },
    types: types.map((t: Record<string, unknown>) => ({ id: text(t.id), name: text(t.name), priceCents: num(t.price_cents), capacity: t.capacity == null ? null : num(t.capacity), sold: num(t.sold), enabled: !!t.enabled, maxPerBuyer: num(t.max_per_buyer) })),
    bookings: bookings.map((b: Record<string, unknown>) => ({
      id: text(b.id),
      bookingRef: text(b.booking_ref),
      name: text(b.attendee_name),
      email: text(b.attendee_email),
      phone: text(b.attendee_phone),
      tickets: num(b.tickets),
      subtotalCents: num(b.amount_cents),
      feeCents: num(b.service_fee_cents),
      status: text(b.status),
      statusLabel: bookingStatusView(text(b.status), text(b.refund_status)).label,
      refundStatus: text(b.refund_status),
      paymentRef: text(b.payment_ref),
      checkedIn: num(b.checked_in),
      createdAt: b.created_at ? new Date(b.created_at as string).toISOString() : "",
    })),
    refunds: refunds.map((r: Record<string, unknown>) => ({ id: text(r.id), registrationId: text(r.registration_id), amountCents: num(r.amount_cents), reason: text(r.reason), status: text(r.status), requestedBy: text(r.requested_role), providerRef: text(r.provider_ref) })),
  };
}

/**
 * Cancels an event. Unpaid holds are cancelled at once. Each paid booking gets a refund
 * request for an admin to approve with the provider's reference. Free registrations are
 * cancelled. Attendees see the new status in their ticket history.
 */
export async function adminCancelEvent(input: { adminId: string; eventId: string; reason: string }) {
  await assertAdmin(input.adminId);
  const reason = String(input.reason || "").trim().slice(0, 500);
  if (!reason) throw new Error("Give a reason for cancelling. Attendees are told.");
  const sql = await getSql();
  const ev = (await sql`select id, status from events where id = ${input.eventId} limit 1`)[0];
  if (!ev) throw new Error("Event not found.");
  if (ev.status === "cancelled") throw new Error("This event is already cancelled.");
  await sql`update events set status = 'cancelled' where id = ${input.eventId}`;
  await sql`update event_registrations set status = 'cancelled', cancelled_at = now() where event_id = ${input.eventId} and status in ('pending_payment', 'payment_failed', 'expired', 'registered')`;
  const paid = await sql`select id, amount_cents from event_registrations where event_id = ${input.eventId} and status = 'paid' and coalesce(refund_status, '') = ''`;
  for (const r of paid) {
    await sql`
      insert into event_refund_requests (id, registration_id, event_id, organizer_id, requested_by, requested_role, amount_cents, reason, status)
      select ${crypto.randomUUID()}, ${r.id}, ${input.eventId}, coalesce(author_id, ''), ${input.adminId}, 'event-cancelled', ${num(r.amount_cents)}, ${reason}, 'requested'
      from events where id = ${input.eventId}`;
    await sql`update event_registrations set refund_status = 'requested' where id = ${r.id}`;
  }
  await logEventAudit({ actorId: input.adminId, action: "event_cancelled", entity: "event", entityId: input.eventId, eventId: input.eventId, detail: { reason, paidBookingsForRefund: paid.length } });
  const attendees = await sql`select id from event_registrations where event_id = ${input.eventId} and status in ('cancelled', 'refund_due')`;
  const all = await sql`select id from event_registrations where event_id = ${input.eventId}`;
  for (const r of all) await notifyAttendee(text(r.id), "Event cancelled", `The organiser has cancelled this event. Reason: ${reason}. If you paid, your refund request is being processed and you will be told when it is sent.`).catch(() => null);
  void attendees;
  return { ok: true, refundRequests: paid.length };
}

/** Attendee list for one event as CSV. Contains personal data, so it is admin-only and audited. */
export async function adminExportAttendees(input: { adminId: string; eventId: string }) {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const rows = await sql`
    select r.booking_ref, r.attendee_name, r.attendee_email, r.attendee_phone, r.tickets, r.amount_cents, r.service_fee_cents,
      r.status, r.refund_status, r.payment_ref, r.paid_at, r.answers,
      coalesce((select count(*) from event_issued_tickets t where t.registration_id = r.id and t.checked_in_at is not null), 0) as checked_in
    from event_registrations r where r.event_id = ${input.eventId} order by r.created_at asc`;
  await logEventAudit({ actorId: input.adminId, action: "attendees_exported", entity: "event", entityId: input.eventId, eventId: input.eventId, detail: { rows: rows.length } });
  return toCsv([
    ["booking_ref", "name", "email", "phone", "tickets", "subtotal_kes", "service_fee_kes", "status", "refund", "receipt", "paid_at", "checked_in", "answers"],
    ...rows.map((r: Record<string, unknown>) => [text(r.booking_ref), text(r.attendee_name), text(r.attendee_email), text(r.attendee_phone), num(r.tickets), num(r.amount_cents) / 100, num(r.service_fee_cents) / 100, text(r.status), text(r.refund_status), text(r.payment_ref), r.paid_at ? new Date(r.paid_at as string).toISOString() : "", num(r.checked_in), JSON.stringify(r.answers || {})]),
  ]);
}

/** Admin: the terms attendees see before paying (refund policy, directions, booking deadline). Audited. */
export async function adminUpdateEventTerms(input: { adminId: string; eventId: string; refundPolicy: string; directionsUrl: string; bookingDeadline: string; bookingQuestions?: string }) {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const refundPolicy = String(input.refundPolicy || "").trim().slice(0, 2000);
  const directionsUrl = String(input.directionsUrl || "").trim().slice(0, 500);
  if (directionsUrl && !/^https:\/\//i.test(directionsUrl)) throw new Error("Directions must be a secure https:// link.");
  let deadline: string | null = null;
  if (input.bookingDeadline) {
    const t = Date.parse(input.bookingDeadline);
    if (!Number.isFinite(t)) throw new Error("Booking deadline is not a valid date.");
    deadline = new Date(t).toISOString();
  }
  let questions: unknown = [];
  if (input.bookingQuestions) {
    try {
      questions = JSON.parse(input.bookingQuestions);
    } catch {
      throw new Error("The booking questions could not be read. Check them and try again.");
    }
  }
  const cleanQuestions = sanitizeQuestions(questions);
  const done = await sql`
    update events set refund_policy = ${refundPolicy}, directions_url = ${directionsUrl}, booking_deadline = ${deadline},
      booking_questions = ${JSON.stringify(cleanQuestions)}::jsonb
    where id = ${input.eventId} returning id`;
  if (!done[0]) throw new Error("Event not found.");
  await logEventAudit({ actorId: input.adminId, action: "event_terms_updated", entity: "event", entityId: input.eventId, eventId: input.eventId, detail: { hasRefundPolicy: !!refundPolicy, deadline, questions: cleanQuestions.length } });
  return { ok: true };
}

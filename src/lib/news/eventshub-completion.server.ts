/**
 * EventsHub completion (server): paid bookings through M-Pesa, refunds, payout approvals,
 * reconciliation, attendee ticket history, and the audit trail. Money rules are in
 * eventshub-rules.ts. Every admin action checks the caller is an admin.
 *
 * Note: the database driver used here does not offer multi-statement transactions, so
 * each money change is a guarded, conditional update (compare-and-set). Any drift that
 * still happens is reported by the reconciliation report.
 */
import { getSql } from "@/lib/db";
import { checkRateLimit } from "./rate-limit.server.ts";
import {
  assertAdmin,
  ensureEventHubFinance,
  ensureOrganizer,
  getEventHubSettings,
  issueTicket,
  logEventAudit,
} from "./eventshub.server.ts";
import {
  REFUND_MOVES,
  WITHDRAWAL_MOVES,
  canMove,
  groupTicketHistory,
  matchStatement,
  normalizeKenyanPhone,
  parseMpesaStatement,
  paymentMatches,
  refundEligibility,
  reconcileOrganiser,
  toCsv,
  type HistoryTicket,
} from "./eventshub-rules.ts";

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const text = (v: unknown) => (v == null ? "" : String(v));
const flag = (v: unknown) => v === true || v === "t" || v === "true" || v === 1;

/** Same base-URL order the project uses for every M-Pesa callback. */
async function stkCallbackUrl(sql: Awaited<ReturnType<typeof getSql>>): Promise<string> {
  const site = await sql`select site_url from site_settings limit 1`.catch(() => [] as any[]);
  const base = site[0]?.site_url || process.env.SITE_URL || process.env.BETTER_AUTH_URL || "https://www.ledgerlinepress.com";
  return `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
}

/** Stable registration id per event and email: one booking per email, as before. */
async function bookingId(eventId: string, email: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(`${eventId}|${email}`).digest("hex").slice(0, 32);
}

// ---------------------------------------------------------------- paid bookings

export async function startPaidBooking(input: {
  eventId: string;
  ticketTypeId?: string;
  name: string;
  email: string;
  phone: string;
  tickets?: number;
}): Promise<{ registrationId: string; status: string; message: string }> {
  await ensureEventHubFinance();
  const sql = await getSql();
  const phone = normalizeKenyanPhone(input.phone);
  if (!phone) throw new Error("Enter a valid M-Pesa number, for example 0712 345 678.");
  const name = String(input.name || "").trim().slice(0, 120);
  const email = String(input.email || "").trim().toLowerCase().slice(0, 200);
  if (!name || !email.includes("@")) throw new Error("Enter your name and a valid email.");

  const ev = await sql`select * from events where id = ${input.eventId} and status = 'published' limit 1`;
  if (!ev[0]) throw new Error("Event not available.");
  const tickets = Math.max(1, Math.min(10, Math.floor(num(input.tickets)) || 1));

  let unit = flag(ev[0].is_free) ? 0 : num(ev[0].price_cents);
  let typeId = "";
  let maxPerBuyer = 10;
  if (input.ticketTypeId) {
    const t = await sql`select * from event_ticket_types where id = ${input.ticketTypeId} and event_id = ${input.eventId} and enabled = true limit 1`;
    if (!t[0]) throw new Error("That ticket type is not available.");
    const now = Date.now();
    if (t[0].sales_start && Date.parse(text(t[0].sales_start)) > now) throw new Error("Sales for this ticket have not opened yet.");
    if (t[0].sales_end && Date.parse(text(t[0].sales_end)) < now) throw new Error("Sales for this ticket have closed.");
    if (t[0].capacity !== null && t[0].capacity !== undefined && num(t[0].sold) + tickets > num(t[0].capacity)) throw new Error("Not enough of this ticket left.");
    unit = num(t[0].price_cents);
    typeId = String(t[0].id);
    maxPerBuyer = num(t[0].max_per_buyer) || 10;
  }
  if (tickets > maxPerBuyer) throw new Error(`You can book up to ${maxPerBuyer} tickets at a time.`);
  const amountCents = unit * tickets;
  if (amountCents <= 0) throw new Error("This booking is free. Book it directly.");
  if (num(ev[0].capacity) > 0 && num(ev[0].registration_count) + tickets > num(ev[0].capacity)) throw new Error("Not enough places left.");

  const cfgRows = await sql`select mpesa_enabled from site_settings limit 1`.catch(() => [] as any[]);
  if (!cfgRows[0]?.mpesa_enabled) throw new Error("Online payment is not available right now. Contact the organiser.");

  const id = await bookingId(input.eventId, email);
  // A paid attempt may replace an earlier failed or unfinished attempt, but never a completed one.
  const claimed = await sql`
    insert into event_registrations (id, event_id, user_id, attendee_name, attendee_email, attendee_phone, tickets, amount_cents, status, ticket_type_id, payment_ref, payment_attempt_at)
    values (${id}, ${input.eventId}, null, ${name}, ${email}, ${phone}, ${tickets}, ${amountCents}, 'pending_payment', ${typeId}, '', now())
    on conflict (id) do update set
      status = 'pending_payment', tickets = excluded.tickets, amount_cents = excluded.amount_cents,
      ticket_type_id = excluded.ticket_type_id, attendee_name = excluded.attendee_name,
      attendee_phone = excluded.attendee_phone, payment_ref = '', payment_attempt_at = now()
    where event_registrations.status in ('payment_failed', 'pending_payment')
    returning id`;
  if (!claimed[0]) throw new Error("This email already has a paid booking for this event.");

  try {
    const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
    const cfg = await getMpesaConfigFromSettings();
    if (!cfg.enabled) throw new Error("M-Pesa is not configured.");
    const callbackUrl = await stkCallbackUrl(sql);
    const result = await stkPush(cfg, phone, amountCents / 100, "EVENT" + id.slice(0, 6), "EventTicket", callbackUrl);
    await sql`update event_registrations set payment_ref = ${result.checkoutRequestId} where id = ${id}`;
  } catch (e) {
    await sql`update event_registrations set status = 'payment_failed' where id = ${id} and status = 'pending_payment'`;
    console.error("[eventshub] stk start failed", e);
    throw new Error("We could not start the M-Pesa payment. Check the number and try again.");
  }
  return { registrationId: id, status: "awaiting_payment", message: "Check your phone and enter your M-Pesa PIN to confirm. Your ticket is issued when payment is confirmed." };
}

/**
 * Called by the M-Pesa callback for every STK result. Returns false when the checkout id
 * is not an EventsHub booking, so other handlers can take it. Repeated callbacks are
 * harmless: a booking moves to paid once, and only from pending_payment.
 */
export async function handleEventStkResult(input: { checkoutId: string; resultCode: number; receipt: string; amountKes: number }): Promise<boolean> {
  if (!input.checkoutId) return false;
  const sql = await getSql();
  const rows = await sql`select * from event_registrations where payment_ref = ${input.checkoutId} limit 1`;
  const reg = rows[0];
  if (!reg) return false;
  if (reg.status !== "pending_payment") return true;

  if (input.resultCode !== 0) {
    await sql`update event_registrations set status = 'payment_failed' where id = ${reg.id} and status = 'pending_payment'`;
    await logEventAudit({ actorId: "mpesa", action: "booking_payment_failed", entity: "registration", entityId: reg.id, eventId: text(reg.event_id) });
    return true;
  }
  if (!paymentMatches(num(reg.amount_cents), input.amountKes)) {
    await sql`update event_registrations set status = 'payment_mismatch' where id = ${reg.id} and status = 'pending_payment'`;
    await logEventAudit({ actorId: "mpesa", action: "booking_amount_mismatch", entity: "registration", entityId: reg.id, eventId: text(reg.event_id), detail: { expectedCents: num(reg.amount_cents), receivedKes: input.amountKes } });
    return true;
  }

  // Claim the booking once. A second callback finds it no longer pending and stops here.
  const claimed = await sql`
    update event_registrations set status = 'paid', paid_at = now(), payment_ref = coalesce(nullif(${input.receipt}, ''), payment_ref)
    where id = ${reg.id} and status = 'pending_payment' returning id`;
  if (!claimed[0]) return true;

  const tickets = Math.max(1, num(reg.tickets));
  const room = await sql`
    update events set registration_count = coalesce(registration_count, 0) + ${tickets}
    where id = ${reg.event_id} and (coalesce(capacity, 0) <= 0 or coalesce(registration_count, 0) + ${tickets} <= capacity)
    returning id`;
  if (!room[0]) {
    // Paid, but the last places were taken meanwhile. Held for an admin refund; not credited.
    await sql`update event_registrations set status = 'refund_due' where id = ${reg.id}`;
    await logEventAudit({ actorId: "mpesa", action: "booking_no_place", entity: "registration", entityId: reg.id, eventId: text(reg.event_id), detail: { receipt: input.receipt } });
    return true;
  }

  const unit = Math.round(num(reg.amount_cents) / tickets);
  for (let i = 0; i < tickets; i++) {
    await issueTicket({
      eventId: text(reg.event_id),
      ticketTypeId: text(reg.ticket_type_id) || undefined,
      name: text(reg.attendee_name),
      email: text(reg.attendee_email),
      phone: text(reg.attendee_phone),
      amountCents: unit,
      paymentRef: input.receipt,
      registrationId: reg.id,
    });
  }

  // Credit the organiser once, through the ledger.
  const ev = await sql`select author_id from events where id = ${reg.event_id} limit 1`;
  const organiserId = text(ev[0]?.author_id);
  if (organiserId) {
    await ensureOrganizer(organiserId);
    const s = await getEventHubSettings();
    const gross = num(reg.amount_cents);
    const commission = Math.round(gross * (s.commissionPct / 100));
    const processing = Math.round(gross * (s.processingFeePct / 100));
    const net = Math.max(0, gross - commission - processing);
    await sql`
      insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, commission_cents, processing_cents, net_cents, provider, provider_ref, status, meta)
      values (${crypto.randomUUID()}, ${organiserId}, ${text(reg.event_id)}, null, 'sale', ${gross}, ${commission}, ${processing}, ${net}, 'mpesa', ${input.receipt.slice(0, 120)}, 'posted', ${JSON.stringify({ registrationId: reg.id })}::jsonb)`;
    await sql`
      update event_organizers set balance_cents = balance_cents + ${net}, lifetime_gross_cents = lifetime_gross_cents + ${gross}, updated_at = now()
      where user_id = ${organiserId}`;
  }
  await logEventAudit({ actorId: "mpesa", action: "booking_paid", entity: "registration", entityId: reg.id, eventId: text(reg.event_id), detail: { receipt: input.receipt, tickets } });
  return true;
}

// ---------------------------------------------------------------- refunds

export async function requestRefund(input: { registrationId: string; by: "attendee" | "organiser"; userId: string; reason: string }): Promise<{ id: string }> {
  await ensureEventHubFinance();
  const sql = await getSql();
  const rows = await sql`
    select r.*, e.author_id, e.starts_at
    from event_registrations r join events e on e.id = r.event_id
    where r.id = ${input.registrationId} limit 1`;
  const reg = rows[0];
  if (!reg) throw new Error("Booking not found.");
  if (input.by === "attendee" && text(reg.user_id) !== input.userId) throw new Error("This is not your booking.");
  if (input.by === "organiser" && text(reg.author_id) !== input.userId) throw new Error("This is not your event.");
  const tickets = await sql`select status from event_issued_tickets where registration_id = ${reg.id}`;
  const verdict = refundEligibility({
    registrationStatus: text(reg.status),
    refundStatus: text(reg.refund_status),
    eventStartsAt: reg.starts_at ? Date.parse(text(reg.starts_at)) : null,
    now: Date.now(),
    ticketStatuses: tickets.map((t: Record<string, unknown>) => text(t.status)),
  });
  if (!verdict.ok) throw new Error(verdict.reason);
  const id = crypto.randomUUID();
  await sql`
    insert into event_refund_requests (id, registration_id, event_id, organizer_id, requested_by, requested_role, amount_cents, reason, status)
    values (${id}, ${reg.id}, ${text(reg.event_id)}, ${text(reg.author_id)}, ${input.userId}, ${input.by}, ${num(reg.amount_cents)}, ${input.reason.slice(0, 500)}, 'requested')`;
  await sql`update event_registrations set refund_status = 'requested' where id = ${reg.id}`;
  await logEventAudit({ actorId: input.userId, action: "refund_requested", entity: "refund", entityId: id, eventId: text(reg.event_id), detail: { registrationId: reg.id, by: input.by } });
  return { id };
}

/**
 * Admin decision on a refund. Approving reverses the organiser's share and releases the
 * places, and needs the provider's reference for the money that was sent back.
 */
export async function decideRefund(input: { adminId: string; requestId: string; action: "approve" | "reject"; providerRef?: string }): Promise<{ ok: true }> {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const rows = await sql`select * from event_refund_requests where id = ${input.requestId} limit 1`;
  const req = rows[0];
  if (!req) throw new Error("Refund request not found.");
  const target = input.action === "approve" ? "approved" : "rejected";
  if (!canMove(REFUND_MOVES, text(req.status) as any, target as any)) throw new Error(`This refund is already ${req.status}.`);

  if (input.action === "reject") {
    const done = await sql`
      update event_refund_requests set status = 'rejected', decided_by = ${input.adminId}, decided_at = now(), updated_at = now()
      where id = ${input.requestId} and status = 'requested' returning id`;
    if (!done[0]) throw new Error("This refund was already decided.");
    await sql`update event_registrations set refund_status = 'rejected' where id = ${req.registration_id}`;
    await logEventAudit({ actorId: input.adminId, action: "refund_rejected", entity: "refund", entityId: input.requestId, eventId: text(req.event_id) });
    return { ok: true };
  }

  const providerRef = String(input.providerRef || "").trim().slice(0, 120);
  if (!providerRef) throw new Error("Enter the payment reference of the refund before approving.");
  const reg = (await sql`select * from event_registrations where id = ${req.registration_id} limit 1`)[0];
  if (!reg) throw new Error("Booking not found.");
  const sale = await sql`
    select net_cents from event_ledger where kind = 'sale' and organizer_id = ${text(req.organizer_id)} and provider_ref = ${text(reg.payment_ref)}
    order by created_at desc limit 1`;
  if (!sale[0]) throw new Error("No matching sale was found for this booking. Reconcile it first.");
  const saleNet = num(sale[0].net_cents);

  // Reserve the organiser's share first; if the balance is short, nothing else changes.
  const taken = await sql`
    update event_organizers set balance_cents = balance_cents - ${saleNet}, updated_at = now()
    where user_id = ${text(req.organizer_id)} and balance_cents >= ${saleNet} returning user_id`;
  if (!taken[0]) throw new Error("The organiser's available balance is below this refund. Settle it manually first.");

  const approved = await sql`
    update event_refund_requests set status = 'refunded', decided_by = ${input.adminId}, decided_at = now(), provider_ref = ${providerRef}, updated_at = now()
    where id = ${input.requestId} and status = 'requested' returning id`;
  if (!approved[0]) {
    // Someone else decided first: return the reserved share.
    await sql`update event_organizers set balance_cents = balance_cents + ${saleNet} where user_id = ${text(req.organizer_id)}`;
    throw new Error("This refund was already decided.");
  }
  await sql`
    insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, commission_cents, processing_cents, net_cents, provider, provider_ref, status, meta)
    values (${crypto.randomUUID()}, ${text(req.organizer_id)}, ${text(req.event_id)}, null, 'refund', ${-num(reg.amount_cents)}, 0, 0, ${-saleNet}, 'mpesa', ${providerRef}, 'posted', ${JSON.stringify({ registrationId: reg.id, requestId: input.requestId })}::jsonb)`;
  await sql`update event_issued_tickets set status = 'refunded' where registration_id = ${reg.id} and status = 'valid'`;
  await sql`update events set registration_count = greatest(0, coalesce(registration_count, 0) - ${num(reg.tickets)}) where id = ${reg.event_id}`;
  if (text(reg.ticket_type_id)) {
    await sql`update event_ticket_types set sold = greatest(0, sold - ${num(reg.tickets)}) where id = ${reg.ticket_type_id}`;
  }
  await sql`update event_registrations set status = 'refunded', refund_status = 'refunded' where id = ${reg.id}`;
  await logEventAudit({ actorId: input.adminId, action: "refund_approved", entity: "refund", entityId: input.requestId, eventId: text(req.event_id), detail: { providerRef, amountCents: num(reg.amount_cents) } });
  return { ok: true };
}

// ---------------------------------------------------------------- payouts

export async function decideWithdrawal(input: { adminId: string; withdrawalId: string; action: "approve" | "reject" | "mark_paid"; note?: string; providerRef?: string }): Promise<{ ok: true }> {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const rows = await sql`select * from event_withdrawals where id = ${input.withdrawalId} limit 1`;
  const w = rows[0];
  if (!w) throw new Error("Payout not found.");
  const target = input.action === "approve" ? "approved" : input.action === "reject" ? "rejected" : "paid";
  if (!canMove(WITHDRAWAL_MOVES, text(w.status) as any, target as any)) throw new Error(`Cannot change a ${w.status} payout to ${target}.`);
  const amount = num(w.amount_cents);
  const note = String(input.note || "").slice(0, 500);

  if (input.action === "mark_paid") {
    const providerRef = String(input.providerRef || "").trim().slice(0, 120);
    if (!providerRef) throw new Error("Enter the payment reference before marking this payout paid.");
    const cas = await sql`
      update event_withdrawals set status = 'paid', paid_at = now(), decided_by = ${input.adminId}, decided_at = now(), provider_ref = ${providerRef}, admin_note = ${note}, updated_at = now()
      where id = ${input.withdrawalId} and status = 'approved' returning id`;
    if (!cas[0]) throw new Error("This payout was already changed.");
    await sql`update event_organizers set pending_cents = greatest(0, pending_cents - ${amount}), updated_at = now() where user_id = ${text(w.organizer_id)}`;
    await sql`
      insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, commission_cents, processing_cents, net_cents, provider, provider_ref, status, meta)
      values (${crypto.randomUUID()}, ${text(w.organizer_id)}, null, null, 'payout', ${-amount}, 0, 0, ${-amount}, 'mpesa', ${providerRef}, 'posted', ${JSON.stringify({ withdrawalId: w.id })}::jsonb)`;
    await logEventAudit({ actorId: input.adminId, action: "payout_paid", entity: "withdrawal", entityId: input.withdrawalId, detail: { amountCents: amount, providerRef } });
    return { ok: true };
  }

  const cas = await sql`
    update event_withdrawals set status = ${target}, decided_by = ${input.adminId}, decided_at = now(), admin_note = ${note}, updated_at = now()
    where id = ${input.withdrawalId} and status = ${text(w.status)} returning id`;
  if (!cas[0]) throw new Error("This payout was already changed.");
  if (input.action === "reject") {
    // Return the money to the organiser's available balance.
    await sql`
      update event_organizers set pending_cents = greatest(0, pending_cents - ${amount}), balance_cents = balance_cents + ${amount}, updated_at = now()
      where user_id = ${text(w.organizer_id)}`;
  }
  await logEventAudit({ actorId: input.adminId, action: `payout_${target}`, entity: "withdrawal", entityId: input.withdrawalId, detail: { amountCents: amount, note } });
  return { ok: true };
}

/**
 * A paid booking that could not get a place (refund_due) is refunded outside the system.
 * This records that refund with its reference and a note. It moves no money in the ledger,
 * because the organiser was never credited for it.
 */
export async function resolveRefundDue(input: { adminId: string; registrationId: string; providerRef: string; note: string }): Promise<{ ok: true }> {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const providerRef = String(input.providerRef || "").trim().slice(0, 120);
  if (!providerRef) throw new Error("Enter the reference of the refund you sent.");
  const note = String(input.note || "").trim().slice(0, 500);
  const done = await sql`
    update event_registrations set status = 'refunded_outside', refund_status = 'refunded_outside', payment_ref = payment_ref
    where id = ${input.registrationId} and status = 'refund_due' returning event_id`;
  if (!done[0]) throw new Error("This booking is not waiting for a refund.");
  await logEventAudit({ actorId: input.adminId, action: "refund_due_resolved", entity: "registration", entityId: input.registrationId, eventId: text(done[0].event_id), detail: { providerRef, note } });
  return { ok: true };
}

/** Compares an uploaded M-Pesa statement with EventsHub's paid bookings, by receipt and amount. */
export async function statementReconciliation(input: { adminId: string; csv: string }) {
  await assertAdmin(input.adminId);
  if (String(input.csv || "").length > 2_000_000) throw new Error("This statement is too large. Export a shorter period.");
  const statement = parseMpesaStatement(input.csv);
  const sql = await getSql();
  const rows = await sql`
    select r.id, r.payment_ref, r.amount_cents, r.status, e.title
    from event_registrations r join events e on e.id = r.event_id
    where r.payment_ref <> '' and r.status in ('paid', 'refund_due', 'refunded', 'refunded_outside')
    order by r.paid_at desc nulls last limit 5000`;
  const bookings = rows.map((r: Record<string, unknown>) => ({
    id: text(r.id),
    receipt: text(r.payment_ref).toUpperCase(),
    expectedCents: num(r.amount_cents),
    eventTitle: text(r.title),
    status: text(r.status),
  }));
  const m = matchStatement(statement, bookings);
  return {
    statementRows: statement.length,
    bookingsChecked: bookings.length,
    matched: m.matched.length,
    amountMismatches: m.amountMismatches,
    missingFromStatement: m.missingFromStatement,
    unrecordedCredits: m.unrecordedCredits,
  };
}

export async function listAdminFinance(adminId: string): Promise<{ withdrawals: any[]; refunds: any[]; refundDue: any[] }> {
  await assertAdmin(adminId);
  const sql = await getSql();
  const withdrawals = await sql`
    select w.*, coalesce(o.display_name, '') as organizer_name
    from event_withdrawals w left join event_organizers o on o.user_id = w.organizer_id
    order by w.created_at desc limit 200`;
  const refunds = await sql`
    select rr.*, e.title as event_title, r.attendee_name, r.attendee_email
    from event_refund_requests rr
    left join events e on e.id = rr.event_id
    left join event_registrations r on r.id = rr.registration_id
    order by rr.created_at desc limit 200`;
  const refundDue = await sql`
    select r.id, r.attendee_name, r.attendee_email, r.amount_cents, r.payment_ref, e.title as event_title
    from event_registrations r join events e on e.id = r.event_id
    where r.status = 'refund_due' order by r.paid_at desc nulls last limit 200`;
  return { withdrawals, refunds, refundDue };
}

// ---------------------------------------------------------------- reconciliation

export async function reconciliationReport(adminId: string): Promise<{ rows: any[]; totals: Record<string, number>; csv: string }> {
  await assertAdmin(adminId);
  const sql = await getSql();
  const orgs = await sql`
    select o.user_id, coalesce(o.display_name, '') as name, o.balance_cents, o.pending_cents,
      coalesce((select sum(net_cents) from event_ledger l where l.organizer_id = o.user_id and l.kind = 'sale'), 0) as sales_net,
      coalesce((select -sum(net_cents) from event_ledger l where l.organizer_id = o.user_id and l.kind = 'refund'), 0) as refunds_net,
      coalesce((select -sum(net_cents) from event_ledger l where l.organizer_id = o.user_id and l.kind = 'payout'), 0) as payouts_paid,
      (select count(*) from event_registrations r join events e on e.id = r.event_id
        where e.author_id = o.user_id and r.status = 'paid'
          and not exists (select 1 from event_issued_tickets t where t.registration_id = r.id)) as paid_without_ticket,
      (select count(*) from event_registrations r join events e on e.id = r.event_id
        where e.author_id = o.user_id and r.status = 'refund_due') as refund_due
    from event_organizers o
    order by o.display_name`;
  const rows = orgs.map((o: Record<string, unknown>) => {
    const n = {
      salesNetCents: num(o.sales_net),
      refundsNetCents: num(o.refunds_net),
      payoutsPaidCents: num(o.payouts_paid),
      balanceCents: num(o.balance_cents),
      pendingCents: num(o.pending_cents),
      paidTicketsWithoutTickets: num(o.paid_without_ticket),
    };
    const r = reconcileOrganiser(n);
    return {
      organizerId: text(o.user_id),
      name: text(o.name),
      ...n,
      refundDue: num(o.refund_due),
      expectedCents: r.expectedCents,
      actualCents: r.actualCents,
      discrepancies: r.discrepancies,
    };
  });
  const totals = rows.reduce(
    (t, r) => ({
      salesNetCents: t.salesNetCents + r.salesNetCents,
      refundsNetCents: t.refundsNetCents + r.refundsNetCents,
      payoutsPaidCents: t.payoutsPaidCents + r.payoutsPaidCents,
      balanceCents: t.balanceCents + r.balanceCents,
      pendingCents: t.pendingCents + r.pendingCents,
      discrepancyCount: t.discrepancyCount + r.discrepancies.length,
    }),
    { salesNetCents: 0, refundsNetCents: 0, payoutsPaidCents: 0, balanceCents: 0, pendingCents: 0, discrepancyCount: 0 },
  );
  const csv = toCsv([
    ["organizer", "sales_net", "refunds_net", "payouts_paid", "balance", "pending", "expected", "actual", "refund_due", "issues"],
    ...rows.map((r) => [r.name, r.salesNetCents, r.refundsNetCents, r.payoutsPaidCents, r.balanceCents, r.pendingCents, r.expectedCents, r.actualCents, r.refundDue, r.discrepancies.map((d: any) => d.code).join(" ")]),
  ]);
  return { rows, totals, csv };
}

// ---------------------------------------------------------------- ticket history

export async function myTicketHistory(userId: string) {
  if (!userId) return [];
  await ensureEventHubFinance();
  const sql = await getSql();
  const rows = await sql`
    select t.code, t.status, e.id as event_id, e.title as event_title, e.starts_at, r.status as registration_status, r.id as registration_id,
      r.refund_status
    from event_issued_tickets t
    join event_registrations r on r.id = t.registration_id
    join events e on e.id = t.event_id
    where r.user_id = ${userId}
    order by e.starts_at asc, t.created_at asc limit 300`;
  return groupTicketHistory(rows.map((r: Record<string, unknown>) => toHistory(r)));
}

/**
 * Guest lookup: an attendee who booked without an account proves they hold the booking by
 * giving their email AND either a ticket code they were given, or the M-Pesa receipt for
 * a paid booking. Both must match the same booking.
 */
export async function guestTicketHistory(input: { email: string; code?: string; receipt?: string }) {
  await ensureEventHubFinance();
  const sql = await getSql();
  const email = String(input.email || "").trim().toLowerCase().slice(0, 200);
  const code = String(input.code || "").trim().toUpperCase().slice(0, 40);
  const receipt = String(input.receipt || "").trim().toUpperCase().slice(0, 60);
  if (!email.includes("@") || (!code && !receipt)) throw new Error("Enter your email and a ticket code or M-Pesa receipt.");
  // Guesses are limited per email address, so a code cannot be found by trying many attempts.
  const limit = await checkRateLimit({ kind: "search", identity: `ticket-lookup:${email}` });
  if (!limit.allowed) throw new Error(`Too many lookups for this email. Try again in ${Math.max(1, Math.ceil(limit.retryAfterSec / 60))} minute(s).`);
  const regs = await sql`
    select distinct r.id from event_registrations r
    left join event_issued_tickets t on t.registration_id = r.id
    where lower(r.attendee_email) = ${email}
      and ((${code} <> '' and t.code = ${code}) or (${receipt} <> '' and upper(r.payment_ref) = ${receipt}))
    limit 20`;
  if (!regs.length) return [];
  const ids = regs.map((r: Record<string, unknown>) => String(r.id));
  const rows = await sql`
    select t.code, t.status, e.id as event_id, e.title as event_title, e.starts_at, r.status as registration_status, r.id as registration_id,
      r.refund_status
    from event_issued_tickets t
    join event_registrations r on r.id = t.registration_id
    join events e on e.id = t.event_id
    where t.registration_id = any(${ids}::text[])
    order by e.starts_at asc, t.created_at asc limit 300`;
  return groupTicketHistory(rows.map((r: Record<string, unknown>) => toHistory(r)));
}

function toHistory(r: Record<string, unknown>): HistoryTicket {
  return {
    eventId: text(r.event_id),
    eventTitle: text(r.event_title),
    eventStartsAt: r.starts_at ? new Date(r.starts_at as string).toISOString() : "",
    code: text(r.code),
    status: text(r.status),
    registrationStatus: text(r.registration_status),
    registrationId: text(r.registration_id),
    refundStatus: text(r.refund_status),
  };
}

/** Bookings for the organiser's own events, with refund eligibility. */
export async function organizerRegistrations(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`
    select r.id, r.event_id, e.title as event_title, r.attendee_name, r.attendee_email, r.tickets, r.amount_cents,
      r.status, r.refund_status, r.payment_ref, r.paid_at
    from event_registrations r join events e on e.id = r.event_id
    where e.author_id = ${userId}
    order by r.paid_at desc nulls last, r.id limit 200`;
}

// ---------------------------------------------------------------- audit and notes

export async function addModerationNote(input: { adminId: string; eventId: string; note: string }) {
  await assertAdmin(input.adminId);
  const note = String(input.note || "").trim().slice(0, 500);
  if (!note) throw new Error("Write a note first.");
  await logEventAudit({ actorId: input.adminId, action: "moderation_note", entity: "event", entityId: input.eventId, eventId: input.eventId, detail: { note } });
  return { ok: true };
}

export async function listEventAudit(input: { adminId: string; eventId?: string }) {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const eventId = String(input.eventId || "").slice(0, 120);
  return sql`
    select a.*, coalesce(p.display_name, a.actor_id) as actor_name
    from event_audit_log a left join profiles p on p.user_id = a.actor_id
    where (${eventId} = '' or a.event_id = ${eventId})
    order by a.created_at desc limit 300`;
}

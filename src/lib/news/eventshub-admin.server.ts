/**
 * EventsHub admin operations: events, organizers, withdrawals, ledger, vendors,
 * promotions, certificates. Server-only. Every function checks the caller is an
 * admin or super admin.
 */
import { getSql } from "@/lib/db";
import { ensureEventHubColumns, ensureEventHubFinance } from "./eventshub.server";

const text = (v: unknown) => (v == null ? "" : String(v));
const int = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
};
const like = (q?: string) => (q && q.trim() ? `%${q.trim().toLowerCase()}%` : null);

export async function requireEventsAdmin(userId: string): Promise<string> {
  if (!userId) throw new Error("Sign in required.");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  const role = text((rows[0] as any)?.role).toLowerCase();
  if (role !== "admin" && role !== "super_admin") throw new Error("Not authorised.");
  return userId;
}

async function audit(actor: string, action: string, target: string, summary: string) {
  const sql = await getSql();
  await sql`
    insert into affiliate_audit_log (id, actor_user_id, action, target_type, target_id, after_summary)
    values (${crypto.randomUUID()}, ${actor}, ${action}, 'eventshub', ${target}, ${summary.slice(0, 500)})`.catch(
    () => null,
  );
}

async function ensureBlockColumns() {
  await ensureEventHubFinance();
  const sql = await getSql();
  await sql`alter table event_organizers add column if not exists blocked boolean not null default false`;
  await sql`alter table event_organizers add column if not exists blocked_reason text not null default ''`;
}

// ── Events ──────────────────────────────────────────────────────────────────

export async function adminEventsDirectory(userId: string, opts: { status?: string; q?: string } = {}) {
  await requireEventsAdmin(userId);
  await ensureEventHubColumns();
  const sql = await getSql();
  const status = opts.status || null;
  const term = like(opts.q);
  const rows = await sql`
    select e.id, e.title, e.slug, e.status, e.is_featured, e.starts_at, e.city, e.location_name,
           e.author_id, e.organizer_name, e.is_free, e.price_cents, e.rejection_note, e.published_at,
           (select count(*)::int from event_tickets t where t.event_id = e.id) as tickets
    from events e
    where (${status}::text is null or e.status = ${status})
      and (${term}::text is null or lower(e.title) like ${term} or lower(coalesce(e.organizer_name, '')) like ${term})
    order by e.starts_at desc nulls last
    limit 300`;
  return rows.map((r: any) => ({
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    status: text(r.status),
    featured: r.is_featured === true,
    startsAt: text(r.starts_at),
    city: text(r.city) || text(r.location_name),
    organizerId: text(r.author_id),
    organizerName: text(r.organizer_name),
    isFree: r.is_free !== false,
    priceCents: int(r.price_cents),
    rejectionNote: text(r.rejection_note),
    publishedAt: r.published_at ? String(r.published_at) : null,
    tickets: int(r.tickets),
  }));
}

export async function adminEventDetail(userId: string, id: string) {
  await requireEventsAdmin(userId);
  const sql = await getSql();
  const ev = await sql`select * from events where id = ${id} limit 1`;
  const e: any = ev[0];
  if (!e) throw new Error("Event not found.");
  const [types, tickets, ledger] = await Promise.all([
    sql`select id, name, price_cents, capacity, sold, enabled from event_ticket_types where event_id = ${id} order by sort_order`.catch(() => []),
    sql`select code, attendee_name, attendee_email, status, checked_in_at, amount_cents from event_tickets where event_id = ${id} order by created_at desc limit 200`.catch(() => []),
    sql`select kind, gross_cents, net_cents, status, created_at from event_ledger where event_id = ${id} order by created_at desc limit 100`.catch(() => []),
  ]);
  return {
    event: {
      id: text(e.id),
      title: text(e.title),
      description: text(e.description),
      category: text(e.category),
      city: text(e.city),
      locationName: text(e.location_name),
      locationAddress: text(e.location_address),
      startsAt: text(e.starts_at),
      endsAt: text(e.ends_at),
      isFree: e.is_free !== false,
      priceCents: int(e.price_cents),
      organizerName: text(e.organizer_name),
      organizerId: text(e.author_id),
      status: text(e.status),
      rejectionNote: text(e.rejection_note),
    },
    ticketTypes: (types as any[]).map((t) => ({ id: text(t.id), name: text(t.name), priceCents: int(t.price_cents), capacity: t.capacity == null ? null : int(t.capacity), sold: int(t.sold), enabled: t.enabled !== false })),
    tickets: (tickets as any[]).map((t) => ({ code: text(t.code), name: text(t.attendee_name), email: text(t.attendee_email), status: text(t.status), checkedIn: Boolean(t.checked_in_at), amountCents: int(t.amount_cents) })),
    ledger: (ledger as any[]).map((l) => ({ kind: text(l.kind), gross: int(l.gross_cents), net: int(l.net_cents), status: text(l.status), createdAt: String(l.created_at) })),
  };
}

export async function adminEditEvent(
  userId: string,
  id: string,
  p: Record<string, any>,
) {
  await requireEventsAdmin(userId);
  const sql = await getSql();
  const s = (v: unknown, max: number) => (v == null ? null : text(v).slice(0, max));
  const isFree = p.isFree == null ? null : p.isFree === true;
  const price = p.priceCents == null ? null : Math.max(0, int(p.priceCents));
  const rows = await sql`
    update events set
      title = coalesce(${s(p.title, 200)}, title),
      description = coalesce(${s(p.description, 4000)}, description),
      category = coalesce(${s(p.category, 80)}, category),
      city = coalesce(${s(p.city, 120)}, city),
      location_name = coalesce(${s(p.locationName, 200)}, location_name),
      location_address = coalesce(${s(p.locationAddress, 300)}, location_address),
      starts_at = coalesce(${p.startsAt ? new Date(p.startsAt).toISOString() : null}::timestamptz, starts_at),
      ends_at = coalesce(${p.endsAt ? new Date(p.endsAt).toISOString() : null}::timestamptz, ends_at),
      organizer_name = coalesce(${s(p.organizerName, 120)}, organizer_name),
      is_free = coalesce(${isFree}::boolean, is_free),
      price_cents = coalesce(${price}::int, price_cents)
    where id = ${id}
    returning id`;
  if (!rows[0]) throw new Error("Event not found.");
  await audit(userId, "event.edited", id, "fields updated by admin");
  return { ok: true };
}

export async function adminEventAction(
  userId: string,
  id: string,
  action: "approve" | "reject" | "feature" | "unfeature" | "unpublish" | "delete",
  note = "",
) {
  await requireEventsAdmin(userId);
  const sql = await getSql();
  const reason = note.trim().slice(0, 500);
  if (action === "approve") {
    await sql`update events set status = 'published', published_at = coalesce(published_at, now()), rejection_note = '' where id = ${id}`;
  } else if (action === "reject") {
    if (reason.length < 3) throw new Error("Give a reason for rejecting this event.");
    await sql`update events set status = 'rejected', rejection_note = ${reason} where id = ${id}`;
  } else if (action === "feature") {
    await sql`update events set is_featured = true where id = ${id}`;
  } else if (action === "unfeature") {
    await sql`update events set is_featured = false where id = ${id}`;
  } else if (action === "unpublish") {
    await sql`update events set status = 'draft', rejection_note = ${reason} where id = ${id}`;
  } else if (action === "delete") {
    const sold = await sql`select count(*)::int as n from event_tickets where event_id = ${id}`;
    if (int((sold[0] as any)?.n) > 0) {
      // Keep ticket history; hide the event from the public instead.
      await sql`update events set status = 'rejected', is_featured = false, rejection_note = ${reason || "Removed by admin"} where id = ${id}`;
    } else {
      await sql`delete from events where id = ${id}`;
    }
  } else {
    throw new Error("Unknown action.");
  }
  await audit(userId, `event.${action}`, id, reason || action);
  return { ok: true };
}

// ── Organizers ──────────────────────────────────────────────────────────────

export async function adminOrganizers(userId: string, q?: string) {
  await requireEventsAdmin(userId);
  await ensureBlockColumns();
  const sql = await getSql();
  const term = like(q);
  const rows = await sql`
    select o.user_id, o.display_name, o.phone, o.activated, o.blocked, o.blocked_reason,
           o.balance_cents, o.pending_cents, o.lifetime_gross_cents,
           (select count(*)::int from events e where e.author_id = o.user_id) as events
    from event_organizers o
    where (${term}::text is null or lower(o.display_name) like ${term} or lower(o.user_id) like ${term})
    order by o.updated_at desc nulls last
    limit 300`;
  return rows.map((r: any) => ({
    userId: text(r.user_id),
    displayName: text(r.display_name),
    phone: text(r.phone),
    activated: r.activated === true,
    blocked: r.blocked === true,
    blockedReason: text(r.blocked_reason),
    balanceCents: int(r.balance_cents),
    pendingCents: int(r.pending_cents),
    lifetimeGrossCents: int(r.lifetime_gross_cents),
    events: int(r.events),
  }));
}

export async function adminOrganizerAction(
  userId: string,
  organizerId: string,
  action: "activate" | "deactivate" | "block" | "unblock",
  reason = "",
) {
  await requireEventsAdmin(userId);
  await ensureBlockColumns();
  const sql = await getSql();
  if (action === "activate") {
    await sql`update event_organizers set activated = true, activation_paid_at = coalesce(activation_paid_at, now()), activation_ref = 'admin', updated_at = now() where user_id = ${organizerId}`;
  } else if (action === "deactivate") {
    await sql`update event_organizers set activated = false, updated_at = now() where user_id = ${organizerId}`;
  } else if (action === "block") {
    if (reason.trim().length < 3) throw new Error("Give a reason for blocking this organizer.");
    await sql`update event_organizers set blocked = true, blocked_reason = ${reason.trim().slice(0, 300)}, updated_at = now() where user_id = ${organizerId}`;
  } else if (action === "unblock") {
    await sql`update event_organizers set blocked = false, blocked_reason = '', updated_at = now() where user_id = ${organizerId}`;
  } else {
    throw new Error("Unknown action.");
  }
  await audit(userId, `organizer.${action}`, organizerId, reason || action);
  return { ok: true };
}

/** Used by the organizer submit and withdrawal paths: blocked organizers cannot publish or withdraw. */
export async function assertOrganizerNotBlocked(organizerId: string) {
  await ensureBlockColumns();
  const sql = await getSql();
  const rows = await sql`select blocked, blocked_reason from event_organizers where user_id = ${organizerId} limit 1`;
  if ((rows[0] as any)?.blocked === true) {
    const why = text((rows[0] as any)?.blocked_reason);
    throw new Error(`Your EventsHub organizer account is blocked${why ? `: ${why}` : "."}`);
  }
}

// ── Withdrawals & ledger ────────────────────────────────────────────────────

export async function adminEventWithdrawals(userId: string, status?: string) {
  await requireEventsAdmin(userId);
  await ensureEventHubFinance();
  const sql = await getSql();
  const s = status || null;
  const rows = await sql`
    select w.id, w.organizer_id, w.amount_cents, w.fee_cents, w.method, w.destination, w.status,
           w.provider_ref, w.admin_note, w.created_at, o.display_name
    from event_withdrawals w
    left join event_organizers o on o.user_id = w.organizer_id
    where (${s}::text is null or w.status = ${s})
    order by (w.status = 'pending') desc, w.created_at desc
    limit 200`;
  return rows.map((r: any) => ({
    id: text(r.id),
    organizerId: text(r.organizer_id),
    organizerName: text(r.display_name),
    amountCents: int(r.amount_cents),
    feeCents: int(r.fee_cents),
    method: text(r.method),
    destination: text(r.destination),
    status: text(r.status),
    providerRef: text(r.provider_ref),
    note: text(r.admin_note),
    createdAt: String(r.created_at),
  }));
}

export async function adminProcessEventWithdrawal(
  userId: string,
  id: string,
  action: "approve" | "paid" | "reject",
  ref = "",
) {
  await requireEventsAdmin(userId);
  await ensureEventHubFinance();
  const sql = await getSql();
  const found = await sql`select * from event_withdrawals where id = ${id} limit 1`;
  const w: any = found[0];
  if (!w) throw new Error("Withdrawal not found.");
  const amount = int(w.amount_cents);
  if (action === "approve") {
    if (w.status !== "pending") throw new Error("Only pending withdrawals can be approved.");
    await sql`update event_withdrawals set status = 'approved', updated_at = now() where id = ${id}`;
  } else if (action === "paid") {
    if (!["pending", "approved"].includes(w.status)) throw new Error("This withdrawal is already settled.");
    if (ref.trim().length < 3) throw new Error("Enter the payment reference.");
    await sql`update event_withdrawals set status = 'paid', provider_ref = ${ref.trim().slice(0, 120)}, updated_at = now() where id = ${id}`;
    await sql`update event_organizers set pending_cents = greatest(pending_cents - ${amount}, 0), updated_at = now() where user_id = ${w.organizer_id}`;
  } else if (action === "reject") {
    if (!["pending", "approved"].includes(w.status)) throw new Error("This withdrawal can no longer be rejected.");
    // Return the reserved funds to the organizer's available balance.
    await sql`update event_organizers set balance_cents = balance_cents + ${amount}, pending_cents = greatest(pending_cents - ${amount}, 0), updated_at = now() where user_id = ${w.organizer_id}`;
    await sql`update event_withdrawals set status = 'rejected', admin_note = ${ref.trim().slice(0, 300)}, updated_at = now() where id = ${id}`;
  } else {
    throw new Error("Unknown action.");
  }
  await audit(userId, `event_withdrawal.${action}`, id, ref || action);
  return { ok: true };
}

export async function adminEventLedger(userId: string, limit = 200) {
  await requireEventsAdmin(userId);
  await ensureEventHubFinance();
  const sql = await getSql();
  const rows = await sql`
    select l.id, l.organizer_id, l.event_id, l.kind, l.gross_cents, l.commission_cents, l.net_cents,
           l.status, l.provider, l.provider_ref, l.created_at, o.display_name
    from event_ledger l left join event_organizers o on o.user_id = l.organizer_id
    order by l.created_at desc limit ${Math.min(Math.max(limit, 1), 500)}`;
  return rows.map((r: any) => ({
    id: text(r.id),
    organizerName: text(r.display_name),
    eventId: text(r.event_id),
    kind: text(r.kind),
    grossCents: int(r.gross_cents),
    commissionCents: int(r.commission_cents),
    netCents: int(r.net_cents),
    status: text(r.status),
    provider: text(r.provider),
    providerRef: text(r.provider_ref),
    createdAt: String(r.created_at),
  }));
}

// ── Vendors, promotions, certificates ───────────────────────────────────────

export async function adminVendorApplications(userId: string) {
  await requireEventsAdmin(userId);
  const sql = await getSql();
  const rows = await sql`select * from event_vendor_applications order by created_at desc limit 200`.catch(() => []);
  return (rows as any[]).map((r) => ({
    id: text(r.id),
    eventId: text(r.event_id),
    businessName: text(r.business_name),
    category: text(r.category),
    contactEmail: text(r.contact_email),
    status: text(r.status),
    feeCents: int(r.fee_cents),
    paymentRef: text(r.payment_ref),
    createdAt: String(r.created_at),
  }));
}

export async function adminVendorAction(userId: string, id: string, action: "approve" | "reject") {
  await requireEventsAdmin(userId);
  const sql = await getSql();
  const status = action === "approve" ? "approved" : "rejected";
  const rows = await sql`update event_vendor_applications set status = ${status} where id = ${id} returning id`;
  if (!rows[0]) throw new Error("Application not found.");
  await audit(userId, `vendor.${action}`, id, status);
  return { ok: true };
}

export async function adminPromotionsAndCertificates(userId: string) {
  await requireEventsAdmin(userId);
  const sql = await getSql();
  const [promos, certs] = await Promise.all([
    sql`select id, event_id, kind, budget_cents, fee_cents, status, placement, starts_at, ends_at from event_promotion_campaigns order by created_at desc limit 200`.catch(() => []),
    sql`select id, event_id, attendee_name, certificate_code, created_at from event_certificates order by created_at desc limit 200`.catch(() => []),
  ]);
  return {
    promotions: (promos as any[]).map((p) => ({
      id: text(p.id),
      eventId: text(p.event_id),
      kind: text(p.kind),
      budgetCents: int(p.budget_cents),
      feeCents: int(p.fee_cents),
      status: text(p.status),
      placement: text(p.placement),
      startsAt: text(p.starts_at),
      endsAt: text(p.ends_at),
    })),
    certificates: (certs as any[]).map((c) => ({
      id: text(c.id),
      eventId: text(c.event_id),
      attendee: text(c.attendee_name),
      code: text(c.certificate_code),
      issuedAt: String(c.created_at),
    })),
  };
}

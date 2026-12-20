/** Server: EventsHub analytics for staff. Read-only. Fixed SQL; the window is a bound parameter. */
import { getSql } from "@/lib/db";
import { dailySeries, percent, parseWindow, type WindowDays } from "./eventhub-analytics";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const n = (v: unknown) => Math.trunc(Number(v) || 0);

async function requireStaff(actorId: string) {
  if (!actorId) throw new Error("Sign in required.");
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  if (!STAFF.has(String((r[0] as any)?.role || "").toLowerCase())) throw new Error("Not authorised.");
}

export async function getEventhubAnalytics(actorId: string, windowInput: unknown) {
  await requireStaff(actorId);
  const days: WindowDays = parseWindow(windowInput);
  const sql = await getSql();
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const prev = new Date(Date.now() - 2 * days * 86_400_000).toISOString();

  const [ev, orders, ledger, regs, wd, org, daily, topEvents, topOrgs, prevOrders, prevLedger, market] = await Promise.all([
    sql.query(
      `select count(*) filter (where created_at >= $1)::int as created,
              count(*) filter (where status = 'published')::int as published_now,
              count(*) filter (where status in ('pending','review_required'))::int as pending_review,
              count(*) filter (where status = 'rejected' and created_at >= $1)::int as rejected
       from events`, [since]),
    sql.query(
      `select count(*) filter (where status = 'paid')::int as paid_orders,
              coalesce(sum(coalesce(qty, quantity, 1)) filter (where status = 'paid'), 0)::int as tickets,
              coalesce(sum(amount_cents) filter (where status = 'paid'), 0)::bigint as gross,
              count(*) filter (where status = 'pending')::int as pending_orders
       from event_ticket_orders where created_at >= $1`, [since]),
    sql.query(
      `select coalesce(sum(gross_cents) filter (where kind = 'sale' and status = 'posted'), 0)::bigint as gross,
              coalesce(sum(commission_cents) filter (where kind = 'sale' and status = 'posted'), 0)::bigint as commission,
              coalesce(sum(processing_cents) filter (where kind = 'sale' and status = 'posted'), 0)::bigint as processing,
              coalesce(sum(net_cents) filter (where kind = 'sale' and status = 'posted'), 0)::bigint as net
       from event_ledger where created_at >= $1`, [since]),
    sql.query(
      `select count(*)::int as n, coalesce(sum(amount_cents), 0)::bigint as amount
       from event_registrations where created_at >= $1`, [since]),
    sql.query(
      `select coalesce(sum(amount_cents) filter (where status = 'paid' and coalesce(paid_at, created_at) >= $1), 0)::bigint as paid_amount,
              count(*) filter (where status not in ('paid','rejected','reversed'))::int as pending_n,
              coalesce(sum(amount_cents) filter (where status not in ('paid','rejected','reversed')), 0)::bigint as pending_amount
       from event_withdrawals`, [since]),
    sql.query(
      `select count(*)::int as total, count(*) filter (where activated = true)::int as active from event_organizers`),
    sql.query(
      `select created_at, amount_cents, coalesce(qty, quantity, 1) as q from event_ticket_orders
       where status = 'paid' and created_at >= $1`, [since]),
    sql.query(
      `select e.id, e.title, e.slug,
              coalesce(sum(coalesce(o.qty, o.quantity, 1)) filter (where o.status = 'paid'), 0)::int as tickets,
              coalesce(sum(o.amount_cents) filter (where o.status = 'paid'), 0)::bigint as gross
       from events e join event_ticket_orders o on o.event_id = e.id
       where o.created_at >= $1
       group by e.id, e.title, e.slug order by gross desc, tickets desc limit 10`, [since]),
    sql.query(
      `select l.organizer_id, coalesce(nullif(eo.display_name, ''), 'Organizer') as name,
              coalesce(sum(l.gross_cents) filter (where l.kind = 'sale' and l.status = 'posted'), 0)::bigint as gross,
              coalesce(sum(l.net_cents) filter (where l.kind = 'sale' and l.status = 'posted'), 0)::bigint as net
       from event_ledger l left join event_organizers eo on eo.user_id = l.organizer_id
       where l.created_at >= $1
       group by l.organizer_id, eo.display_name order by gross desc limit 10`, [since]),
    sql.query(
      `select coalesce(sum(amount_cents) filter (where status = 'paid'), 0)::bigint as gross
       from event_ticket_orders where created_at >= $1 and created_at < $2`, [prev, since]),
    sql.query(
      `select coalesce(sum(gross_cents) filter (where kind = 'sale' and status = 'posted'), 0)::bigint as gross
       from event_ledger where created_at >= $1 and created_at < $2`, [prev, since]),
    Promise.all([
      sql.query(`select count(*)::int as n from event_exhibitor_booths`),
      sql.query(`select count(*)::int as n from event_sponsorship_opportunities`),
      sql.query(`select count(*)::int as n from event_service_providers`),
      sql.query(`select count(*)::int as n from event_merchandise`),
      sql.query(`select count(*)::int as n from event_photo_listings`),
      sql.query(`select count(*)::int as n from organizer_subscriptions`),
    ]),
  ]);

  const e: any = ev[0] || {};
  const o: any = orders[0] || {};
  const l: any = ledger[0] || {};
  const r: any = regs[0] || {};
  const w: any = wd[0] || {};
  const og: any = org[0] || {};
  const grossNow = n(o.gross) + n(r.amount);
  const grossPrev = n((prevOrders[0] as any)?.gross) + n((prevLedger[0] as any)?.gross);
  const [booths, sponsor, providers, merch, photos, subs] = market.map((x: any) => n(x[0]?.n));

  return {
    window: days,
    kpis: {
      eventsCreated: n(e.created),
      eventsPublishedNow: n(e.published_now),
      pendingReview: n(e.pending_review),
      rejected: n(e.rejected),
      paidOrders: n(o.paid_orders),
      ticketsSold: n(o.tickets),
      ticketGrossCents: n(o.gross),
      pendingOrders: n(o.pending_orders),
      freeRegistrations: n(r.n),
      platformCommissionCents: n(l.commission),
      organizerNetCents: n(l.net),
      processingCents: n(l.processing),
      withdrawalsPaidCents: n(w.paid_amount),
      withdrawalsPendingCount: n(w.pending_n),
      withdrawalsPendingCents: n(w.pending_amount),
      organizersTotal: n(og.total),
      organizersActive: n(og.active),
      grossCents: grossNow,
      grossChangePct: grossPrev ? Math.round(((grossNow - grossPrev) / grossPrev) * 1000) / 10 : null,
      paidConversionPct: percent(n(o.paid_orders), n(o.paid_orders) + n(o.pending_orders)),
    },
    daily: dailySeries(
      days,
      (daily as any[]).map((x) => ({ atMs: new Date(x.created_at).getTime(), grossCents: n(x.amount_cents), tickets: n(x.q) || 1 })),
      Date.now(),
    ),
    topEvents: (topEvents as any[]).map((x) => ({ id: String(x.id), title: String(x.title || "Event"), slug: String(x.slug || ""), tickets: n(x.tickets), grossCents: n(x.gross) })),
    topOrganizers: (topOrgs as any[]).map((x) => ({ id: String(x.organizer_id || ""), name: String(x.name || "Organizer"), grossCents: n(x.gross), netCents: n(x.net) })),
    marketplace: { booths, sponsorship: sponsor, providers, merchandise: merch, photoListings: photos, subscriptions: subs },
  };
}

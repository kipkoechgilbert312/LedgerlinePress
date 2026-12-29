/**
 * EventsHub discovery data (server). Builds the candidates the pure ranking uses, records
 * genuine event-page views, and sets editor's picks. Public listings are cached briefly
 * and contain no personal data. Personal data never enters this file.
 */
import { getSql } from "@/lib/db";
import { checkRateLimit } from "./rate-limit.server.ts";
import { detectLocation, locationName } from "./locations.ts";
import { assertAdmin, ensureEventHubColumns, logEventAudit } from "./eventshub.server.ts";
import type { EventCandidate } from "./event-discovery.ts";

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const text = (v: unknown) => (v == null ? "" : String(v));

/**
 * Confirmed bookings are registrations that were not refunded, cancelled or left unpaid:
 * free registrations ('registered') and paid bookings ('paid').
 */
export const CONFIRMED_STATUSES = ["registered", "paid"] as const;

export async function loadEventCandidates(now = Date.now()): Promise<EventCandidate[]> {
  // Makes sure the event columns this query reads exist (the same setup the EventsHub uses).
  await ensureEventHubColumns();
  const sql = await getSql();
  const rows = await sql`
    with ev as (
      select e.* from events e
      where e.status = 'published'
        and e.starts_at >= now() - interval '2 days'
        and (e.ends_at is null or e.ends_at >= now() - interval '1 day')
      order by e.starts_at asc
      limit 300
    ),
    regs as (
      select r.event_id,
        coalesce(sum(r.tickets), 0) as tickets_total,
        count(*) as bookings_total,
        coalesce(sum(case when r.created_at > now() - interval '7 days' then r.tickets else 0 end), 0) as tickets_7,
        coalesce(sum(case when r.created_at <= now() - interval '7 days' and r.created_at > now() - interval '14 days' then r.tickets else 0 end), 0) as tickets_prev7,
        coalesce(sum(case when r.created_at > now() - interval '30 days' then r.tickets else 0 end), 0) as tickets_30
      from event_registrations r
      where r.status = any(${[...CONFIRMED_STATUSES]}::text[]) and r.event_id in (select id from ev)
      group by r.event_id
    ),
    views as (
      select v.event_id,
        count(*) filter (where v.day > current_date - 7) as views_7,
        count(*) filter (where v.day <= current_date - 7 and v.day > current_date - 14) as views_prev7,
        count(*) filter (where v.day > current_date - 30) as views_30
      from event_page_views v
      where v.event_id in (select id from ev)
      group by v.event_id
    ),
    tt as (
      select t.event_id, json_agg(json_build_object('name', t.name, 'capacity', t.capacity, 'sold', t.sold, 'priceCents', t.price_cents) order by t.sort_order) as types
      from event_ticket_types t
      where t.enabled = true and t.event_id in (select id from ev)
      group by t.event_id
    )
    select ev.id, ev.title, ev.slug, ev.cover_image, ev.starts_at, ev.ends_at, ev.city, ev.location_name, ev.location_address,
      ev.is_online, ev.is_free, ev.price_cents, ev.currency, ev.capacity, ev.registration_count, ev.is_editor_pick, ev.editor_pick_order,
      ev.organizer_name, ev.category,
      coalesce(regs.tickets_total, 0) as tickets_total, coalesce(regs.tickets_7, 0) as tickets_7,
      coalesce(regs.tickets_prev7, 0) as tickets_prev7, coalesce(regs.tickets_30, 0) as tickets_30,
      coalesce(views.views_7, 0) as views_7, coalesce(views.views_prev7, 0) as views_prev7, coalesce(views.views_30, 0) as views_30,
      coalesce(tt.types, '[]'::json) as types
    from ev
    left join regs on regs.event_id = ev.id
    left join views on views.event_id = ev.id
    left join tt on tt.event_id = ev.id
    order by ev.starts_at asc`;
  return rows.map((r: Record<string, unknown>) => {
    const place = `${text(r.location_name)} ${text(r.location_address)} ${text(r.city)}`;
    const county = detectLocation(place);
    const types = Array.isArray(r.types) ? (r.types as any[]) : [];
    return {
      id: text(r.id),
      title: text(r.title),
      slug: text(r.slug),
      coverImage: text(r.cover_image),
      startsAt: new Date(r.starts_at as string).toISOString(),
      endsAt: r.ends_at ? new Date(r.ends_at as string).toISOString() : null,
      city: text(r.city),
      locationName: text(r.location_name),
      countySlug: county,
      countyName: county ? locationName(county) : null,
      isOnline: !!r.is_online,
      isFree: !!r.is_free,
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      capacity: num(r.capacity),
      registrationCount: num(r.registration_count),
      ticketsTotal: num(r.tickets_total),
      tickets7: num(r.tickets_7),
      ticketsPrev7: num(r.tickets_prev7),
      tickets30: num(r.tickets_30),
      views7: num(r.views_7),
      viewsPrev7: num(r.views_prev7),
      views30: num(r.views_30),
      isEditorPick: !!r.is_editor_pick,
      editorOrder: num(r.editor_pick_order),
      organizerName: text(r.organizer_name),
      category: text(r.category),
      types: types.map((t) => ({
        name: text(t.name),
        capacity: t.capacity === null || t.capacity === undefined ? null : num(t.capacity),
        sold: num(t.sold),
        priceCents: num(t.priceCents),
      })),
    } as EventCandidate;
  });
}

/** Public discovery candidates. Cached briefly; nothing in them is personal. */
export async function publicDiscoveryCandidates(): Promise<EventCandidate[]> {
  try {
    const { cached } = await import("./page-cache");
    return await cached("events-discovery:v1", () => loadEventCandidates(), { freshMs: 60_000, staleMs: 300_000 });
  } catch {
    return loadEventCandidates();
  }
}

/** Salt rotates daily, so a viewer hash cannot be linked across days. */
async function viewerHash(token: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  const day = new Date().toISOString().slice(0, 10);
  const secret = process.env.EVENT_VIEW_SALT || "eventshub-views";
  return createHash("sha256").update(`${secret}|${day}|${token}`).digest("hex");
}

/**
 * Records one genuine view for this event and viewer today. The client sends a random
 * device token only after the page has been visible for a few seconds and analytics
 * consent is given. Repeat calls the same day change nothing.
 */
export async function recordEventView(input: { eventId: string; token: string }): Promise<{ counted: boolean }> {
  if (!/^[A-Za-z0-9_-]{16,80}$/.test(input.token || "")) return { counted: false };
  const sql = await getSql();
  const ev = await sql`select id from events where id = ${input.eventId} and status = 'published' limit 1`;
  if (!ev[0]) return { counted: false };
  const limit = await checkRateLimit({ kind: "api", identity: `event-view:${input.token}` });
  if (!limit.allowed) return { counted: false };
  const hash = await viewerHash(input.token);
  const inserted = await sql`
    insert into event_page_views (event_id, viewer_hash, day) values (${input.eventId}, ${hash}, current_date)
    on conflict (event_id, viewer_hash, day) do nothing
    returning event_id`;
  return { counted: inserted.length > 0 };
}

/** Admin: mark or unmark an event as an editor's pick, with its position. Audited. */
export async function setEditorPick(input: { adminId: string; eventId: string; pick: boolean; order: number }): Promise<{ ok: true }> {
  await assertAdmin(input.adminId);
  const sql = await getSql();
  const order = Math.max(0, Math.min(999, Math.round(num(input.order))));
  const done = await sql`
    update events set is_editor_pick = ${input.pick}, editor_pick_order = ${order}
    where id = ${input.eventId} returning id`;
  if (!done[0]) throw new Error("Event not found.");
  await logEventAudit({ actorId: input.adminId, action: input.pick ? "editor_pick_on" : "editor_pick_off", entity: "event", entityId: input.eventId, eventId: input.eventId, detail: { order } });
  return { ok: true };
}

/** Admin list for the editor's picks screen: every upcoming published event, with its current pick state. */
export async function editorPickCandidates(adminId: string): Promise<EventCandidate[]> {
  await assertAdmin(adminId);
  return loadEventCandidates();
}

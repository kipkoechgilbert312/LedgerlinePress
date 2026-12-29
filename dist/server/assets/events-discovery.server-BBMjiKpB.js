import { a as getSql } from "./db-CGL59xec.js";
import { n as checkRateLimit } from "./rate-limit.server-BGSNHCsk.js";
import { assertAdmin, ensureEventHubColumns, logEventAudit } from "./eventshub.server-B3b1dvE-.js";
import { i as locationName, n as detectLocation } from "./locations-BclvZbZU.js";
//#region src/lib/news/events-discovery.server.ts
/**
* EventsHub discovery data (server). Builds the candidates the pure ranking uses, records
* genuine event-page views, and sets editor's picks. Public listings are cached briefly
* and contain no personal data. Personal data never enters this file.
*/
var num = (v) => {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
};
var text = (v) => v == null ? "" : String(v);
/**
* Confirmed bookings are registrations that were not refunded, cancelled or left unpaid:
* free registrations ('registered') and paid bookings ('paid').
*/
var CONFIRMED_STATUSES = ["registered", "paid"];
async function loadEventCandidates(now = Date.now()) {
	await ensureEventHubColumns();
	return (await (await getSql())`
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
    order by ev.starts_at asc`).map((r) => {
		const place = `${text(r.location_name)} ${text(r.location_address)} ${text(r.city)}`;
		const county = detectLocation(place);
		const types = Array.isArray(r.types) ? r.types : [];
		return {
			id: text(r.id),
			title: text(r.title),
			slug: text(r.slug),
			coverImage: text(r.cover_image),
			startsAt: new Date(r.starts_at).toISOString(),
			endsAt: r.ends_at ? new Date(r.ends_at).toISOString() : null,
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
				capacity: t.capacity === null || t.capacity === void 0 ? null : num(t.capacity),
				sold: num(t.sold),
				priceCents: num(t.priceCents)
			}))
		};
	});
}
/** Public discovery candidates. Cached briefly; nothing in them is personal. */
async function publicDiscoveryCandidates() {
	try {
		const { cached } = await import("./page-cache-xenDTy7m.js");
		return await cached("events-discovery:v1", () => loadEventCandidates(), {
			freshMs: 6e4,
			staleMs: 3e5
		});
	} catch {
		return loadEventCandidates();
	}
}
/** Salt rotates daily, so a viewer hash cannot be linked across days. */
async function viewerHash(token) {
	const { createHash } = await import("node:crypto");
	const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const secret = process.env.EVENT_VIEW_SALT || "eventshub-views";
	return createHash("sha256").update(`${secret}|${day}|${token}`).digest("hex");
}
/**
* Records one genuine view for this event and viewer today. The client sends a random
* device token only after the page has been visible for a few seconds and analytics
* consent is given. Repeat calls the same day change nothing.
*/
async function recordEventView(input) {
	if (!/^[A-Za-z0-9_-]{16,80}$/.test(input.token || "")) return { counted: false };
	const sql = await getSql();
	if (!(await sql`select id from events where id = ${input.eventId} and status = 'published' limit 1`)[0]) return { counted: false };
	if (!(await checkRateLimit({
		kind: "api",
		identity: `event-view:${input.token}`
	})).allowed) return { counted: false };
	const hash = await viewerHash(input.token);
	return { counted: (await sql`
    insert into event_page_views (event_id, viewer_hash, day) values (${input.eventId}, ${hash}, current_date)
    on conflict (event_id, viewer_hash, day) do nothing
    returning event_id`).length > 0 };
}
/** Admin: mark or unmark an event as an editor's pick, with its position. Audited. */
async function setEditorPick(input) {
	await assertAdmin(input.adminId);
	const sql = await getSql();
	const order = Math.max(0, Math.min(999, Math.round(num(input.order))));
	if (!(await sql`
    update events set is_editor_pick = ${input.pick}, editor_pick_order = ${order}
    where id = ${input.eventId} returning id`)[0]) throw new Error("Event not found.");
	await logEventAudit({
		actorId: input.adminId,
		action: input.pick ? "editor_pick_on" : "editor_pick_off",
		entity: "event",
		entityId: input.eventId,
		eventId: input.eventId,
		detail: { order }
	});
	return { ok: true };
}
/** Admin list for the editor's picks screen: every upcoming published event, with its current pick state. */
async function editorPickCandidates(adminId) {
	await assertAdmin(adminId);
	return loadEventCandidates();
}
//#endregion
export { CONFIRMED_STATUSES, editorPickCandidates, publicDiscoveryCandidates, recordEventView, setEditorPick };

//# sourceMappingURL=events-discovery.server-BBMjiKpB.js.map
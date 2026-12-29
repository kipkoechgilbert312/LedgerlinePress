import { a as getSql } from "./db-CGL59xec.js";
//#region src/lib/news/eventshub.server.ts
/**
* EventsHub — public discovery + organizer studio + staff moderation.
* Extends existing `events` table; does not replace varient-parity helpers.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "true" || v === 1 || v === "1";
}
function slugify(s) {
	return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
}
function map(r) {
	return {
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		description: text(r.description),
		body: text(r.body),
		coverImage: text(r.cover_image),
		category: text(r.category) || "Community",
		locationName: text(r.location_name),
		locationAddress: text(r.location_address),
		city: text(r.city) || text(r.location_name),
		startsAt: text(r.starts_at),
		endsAt: text(r.ends_at),
		isOnline: flag(r.is_online),
		onlineUrl: text(r.online_url),
		isFree: r.is_free == null ? true : flag(r.is_free),
		priceCents: num(r.price_cents),
		currency: text(r.currency) || "KES",
		capacity: r.capacity != null ? num(r.capacity) : null,
		registrationCount: num(r.registration_count),
		registrationUrl: text(r.registration_url),
		registrationLabel: text(r.registration_label) || "Register",
		registrationDeadline: text(r.registration_deadline),
		organizerName: text(r.organizer_name),
		organizerContact: text(r.organizer_contact),
		isFeatured: flag(r.is_featured),
		isSponsored: flag(r.is_sponsored),
		status: text(r.status) || "draft",
		authorId: text(r.author_id),
		publishedAt: text(r.published_at),
		rejectionNote: text(r.rejection_note),
		gallery: (() => {
			try {
				const j = typeof r.gallery_json === "string" ? JSON.parse(r.gallery_json) : r.gallery_json;
				return Array.isArray(j) ? j.map((u) => text(u)).filter(Boolean).slice(0, 12) : [];
			} catch {
				return [];
			}
		})(),
		chiefGuests: (() => {
			try {
				const j = typeof r.chief_guests_json === "string" ? JSON.parse(r.chief_guests_json) : r.chief_guests_json;
				return Array.isArray(j) ? j.map((g) => ({
					name: text(g?.name).slice(0, 120),
					title: text(g?.title).slice(0, 120),
					photoUrl: text(g?.photoUrl || g?.photo_url).slice(0, 500)
				})).filter((g) => g.name) : [];
			} catch {
				return [];
			}
		})()
	};
}
async function ensureEventHubColumns() {
	const sql = await getSql();
	try {
		await sql`alter table events add column if not exists category text default ''`;
		await sql`alter table events add column if not exists organizer_name text default ''`;
		await sql`alter table events add column if not exists organizer_contact text default ''`;
		await sql`alter table events add column if not exists is_featured boolean default false`;
		await sql`alter table events add column if not exists is_sponsored boolean default false`;
		await sql`alter table events add column if not exists is_free boolean default true`;
		await sql`alter table events add column if not exists price_cents int default 0`;
		await sql`alter table events add column if not exists currency text default 'KES'`;
		await sql`alter table events add column if not exists capacity int`;
		await sql`alter table events add column if not exists registration_count int default 0`;
		await sql`alter table events add column if not exists online_url text default ''`;
		await sql`alter table events add column if not exists city text default ''`;
		await sql`alter table events add column if not exists rejection_note text default ''`;
	} catch {}
	try {
		await sql`
      create table if not exists event_registrations (
        id text primary key,
        event_id text not null,
        user_id text,
        attendee_name text not null default '',
        attendee_email text not null default '',
        attendee_phone text default '',
        tickets int not null default 1,
        amount_cents int not null default 0,
        status text not null default 'registered',
        created_at timestamptz not null default now()
      )`;
	} catch {}
}
/** Demo catalogue shown when the DB has no published events (public discovery only). */
var SAMPLE_PUBLIC_EVENTS = [
	{
		id: "sample-1",
		title: "Nairobi Tech Founders Meetup",
		slug: "nairobi-tech-founders-meetup",
		description: "Network with founders, PMs and engineers building in Kenya.",
		body: "",
		coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
		category: "Technology",
		locationName: "iHub",
		locationAddress: "Senteu Plaza, Nairobi",
		city: "Nairobi",
		startsAt: new Date(Date.now() + 2592e5).toISOString(),
		endsAt: "",
		isOnline: false,
		onlineUrl: "",
		isFree: false,
		priceCents: 15e4,
		currency: "KES",
		capacity: 200,
		registrationCount: 86,
		registrationUrl: "",
		registrationLabel: "Get tickets",
		registrationDeadline: "",
		organizerName: "Ledgerline Events",
		organizerContact: "",
		isFeatured: true,
		isSponsored: false,
		status: "published",
		authorId: "",
		publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
		rejectionNote: "",
		chiefGuests: [],
		gallery: []
	},
	{
		id: "sample-2",
		title: "Westlands Jazz Night",
		slug: "westlands-jazz-night",
		description: "Live jazz, craft drinks and an open-air terrace.",
		body: "",
		coverImage: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
		category: "Music",
		locationName: "The Alchemist",
		locationAddress: "Westlands, Nairobi",
		city: "Nairobi",
		startsAt: new Date(Date.now() + 432e6).toISOString(),
		endsAt: "",
		isOnline: false,
		onlineUrl: "",
		isFree: false,
		priceCents: 25e4,
		currency: "KES",
		capacity: 300,
		registrationCount: 142,
		registrationUrl: "",
		registrationLabel: "Get tickets",
		registrationDeadline: "",
		organizerName: "City Sounds",
		organizerContact: "",
		isFeatured: false,
		isSponsored: true,
		status: "published",
		authorId: "",
		publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
		rejectionNote: "",
		chiefGuests: [],
		gallery: []
	},
	{
		id: "sample-3",
		title: "Community Health Fair",
		slug: "community-health-fair",
		description: "Free screenings, talks and family wellness activities.",
		body: "",
		coverImage: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80",
		category: "Health",
		locationName: "Uhuru Gardens",
		locationAddress: "Langata Road",
		city: "Nairobi",
		startsAt: new Date(Date.now() + 1728e5).toISOString(),
		endsAt: "",
		isOnline: false,
		onlineUrl: "",
		isFree: true,
		priceCents: 0,
		currency: "KES",
		capacity: 1e3,
		registrationCount: 320,
		registrationUrl: "",
		registrationLabel: "Register free",
		registrationDeadline: "",
		organizerName: "Health Kenya",
		organizerContact: "",
		isFeatured: false,
		isSponsored: false,
		status: "published",
		authorId: "",
		publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
		rejectionNote: "",
		chiefGuests: [],
		gallery: []
	},
	{
		id: "sample-4",
		title: "Startup Pitch & Networking",
		slug: "startup-pitch-networking",
		description: "Pitch night for early-stage startups with investor feedback.",
		body: "",
		coverImage: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80",
		category: "Business",
		locationName: "Nairobi Garage",
		locationAddress: "14 Riverside",
		city: "Nairobi",
		startsAt: new Date(Date.now() + 6048e5).toISOString(),
		endsAt: "",
		isOnline: false,
		onlineUrl: "",
		isFree: false,
		priceCents: 5e4,
		currency: "KES",
		capacity: 120,
		registrationCount: 54,
		registrationUrl: "",
		registrationLabel: "Get tickets",
		registrationDeadline: "",
		organizerName: "Venture Desk",
		organizerContact: "",
		isFeatured: true,
		isSponsored: false,
		status: "published",
		authorId: "",
		publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
		rejectionNote: "",
		chiefGuests: [],
		gallery: []
	},
	{
		id: "sample-5",
		title: "Food & Culture Festival",
		slug: "food-culture-festival",
		description: "Street food, live cooks and regional flavours.",
		body: "",
		coverImage: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
		category: "Food & Drink",
		locationName: "KICC Grounds",
		locationAddress: "City Square",
		city: "Nairobi",
		startsAt: new Date(Date.now() + 864e6).toISOString(),
		endsAt: "",
		isOnline: false,
		onlineUrl: "",
		isFree: false,
		priceCents: 3e4,
		currency: "KES",
		capacity: 2e3,
		registrationCount: 890,
		registrationUrl: "",
		registrationLabel: "Get tickets",
		registrationDeadline: "",
		organizerName: "Taste Kenya",
		organizerContact: "",
		isFeatured: false,
		isSponsored: false,
		status: "published",
		authorId: "",
		publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
		rejectionNote: "",
		chiefGuests: [],
		gallery: []
	},
	{
		id: "sample-6",
		title: "Youth Sports Day",
		slug: "youth-sports-day",
		description: "Athletics, football clinics and family fitness.",
		body: "",
		coverImage: "https://images.unsplash.com/photo-1461896836934-ffe607ba6851?w=800&q=80",
		category: "Sports",
		locationName: "Nyayo Stadium",
		locationAddress: "Aero Club Road",
		city: "Nairobi",
		startsAt: new Date(Date.now() + 10368e5).toISOString(),
		endsAt: "",
		isOnline: false,
		onlineUrl: "",
		isFree: true,
		priceCents: 0,
		currency: "KES",
		capacity: 5e3,
		registrationCount: 1100,
		registrationUrl: "",
		registrationLabel: "Register free",
		registrationDeadline: "",
		organizerName: "Active Youth",
		organizerContact: "",
		isFeatured: false,
		isSponsored: false,
		status: "published",
		authorId: "",
		publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
		rejectionNote: "",
		chiefGuests: [],
		gallery: []
	}
];
async function listPublicEvents(filters = {}) {
	await ensureEventHubColumns();
	const sql = await getSql();
	const limit = Math.min(filters.limit || 60, 100);
	let rows = [];
	try {
		rows = await sql`
      select * from events
      where status = 'published'
        and (starts_at is null or starts_at >= now() - interval '1 day')
      order by is_featured desc, is_sponsored desc, starts_at asc nulls last
      limit ${limit}
    `;
	} catch {
		rows = await sql`
      select * from events where status = 'published'
      order by starts_at asc nulls last limit ${limit}
    `;
	}
	let list = rows.map(map);
	const q = (filters.q || "").toLowerCase().trim();
	if (q) list = list.filter((e) => e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q) || e.city.toLowerCase().includes(q) || e.locationName.toLowerCase().includes(q));
	if (filters.category && filters.category !== "all") list = list.filter((e) => e.category.toLowerCase() === filters.category.toLowerCase());
	if (filters.city) list = list.filter((e) => e.city.toLowerCase().includes(filters.city.toLowerCase()));
	if (filters.freeOnly) list = list.filter((e) => e.isFree || e.priceCents === 0);
	if (filters.featuredOnly) list = list.filter((e) => e.isFeatured || e.isSponsored);
	if (!list.length) {
		list = SAMPLE_PUBLIC_EVENTS.slice();
		const q = (filters.q || "").toLowerCase().trim();
		if (q) list = list.filter((e) => e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q) || e.city.toLowerCase().includes(q));
		if (filters.category && filters.category !== "all") list = list.filter((e) => e.category.toLowerCase() === filters.category.toLowerCase());
		if (filters.freeOnly) list = list.filter((e) => e.isFree || e.priceCents === 0);
	}
	return list;
}
async function getPublicEvent(slug) {
	await ensureEventHubColumns();
	const sql = await getSql();
	const rows = await sql`select * from events where slug = ${slug} limit 1`;
	if (!rows[0]) return null;
	const ev = map(rows[0]);
	if (ev.status !== "published") return null;
	const raw = rows[0];
	const types = await sql`
    select id, name, price_cents, capacity, sold, max_per_buyer, sales_start, sales_end, sort_order
    from event_ticket_types where event_id = ${ev.id} and enabled = true order by sort_order`;
	const reserved = await sql`select coalesce(sum(tickets), 0) as n from event_registrations where event_id = ${ev.id} and status = 'pending_payment'`;
	return {
		...ev,
		refundPolicy: text(raw.refund_policy),
		bookingDeadline: raw.booking_deadline ? new Date(raw.booking_deadline).toISOString() : null,
		directionsUrl: text(raw.directions_url),
		reservedPlaces: num(reserved[0]?.n),
		serviceFeePct: (await getEventHubSettings()).attendeeFeePct,
		ticketTypes: types.map((t) => ({
			id: String(t.id),
			name: String(t.name),
			priceCents: num(t.price_cents),
			capacity: t.capacity === null || t.capacity === void 0 ? null : num(t.capacity),
			sold: num(t.sold),
			maxPerBuyer: num(t.max_per_buyer) || 10,
			salesStart: t.sales_start ? new Date(t.sales_start).toISOString() : null,
			salesEnd: t.sales_end ? new Date(t.sales_end).toISOString() : null
		}))
	};
}
async function listMyEvents(userId) {
	await ensureEventHubColumns();
	return (await (await getSql())`
    select * from events where author_id = ${userId}
    order by starts_at desc nulls last limit 100
  `).map(map);
}
async function organizerSaveEvent(userId, input) {
	await ensureEventHubColumns();
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const title = input.title.trim().slice(0, 200);
	if (title.length < 3) throw new Error("Event title is too short.");
	let slug = slugify(title);
	if ((await sql`select id from events where slug = ${slug} and id <> ${id} limit 1`)[0]) slug = `${slug}-${id.slice(0, 6)}`;
	const hubSettings = await getEventHubSettings();
	let status = "draft";
	if (input.id) {
		const prev = await sql`select status, author_id from events where id = ${id} limit 1`;
		if (prev[0] && text(prev[0].author_id) && text(prev[0].author_id) !== userId) throw new Error("You can only edit your own events.");
		const prevStatus = text(prev[0]?.status);
		if (prevStatus === "published") status = "published";
		else if (input.submitForReview) {
			await assertOrganizerCanSubmit(userId);
			status = hubSettings.autoApproveEvents ? "published" : "pending";
		} else status = prevStatus === "pending" ? "pending" : "draft";
	} else if (input.submitForReview) {
		await assertOrganizerCanSubmit(userId);
		status = hubSettings.autoApproveEvents ? "published" : "pending";
	}
	if (status === "published") {}
	const galleryJson = JSON.stringify((input.gallery || []).map((u) => String(u || "").slice(0, 500)).filter(Boolean).slice(0, 12));
	const guestsJson = JSON.stringify((input.chiefGuests || []).map((g) => ({
		name: String(g.name || "").trim().slice(0, 120),
		title: String(g.title || "").trim().slice(0, 120),
		photoUrl: String(g.photoUrl || "").trim().slice(0, 500)
	})).filter((g) => g.name).slice(0, 12));
	await sql`
    insert into events (
      id, title, slug, description, body, cover_image, location_name, location_address,
      starts_at, ends_at, registration_url, registration_label, is_online, status, author_id,
      category, organizer_name, organizer_contact, is_free, price_cents, currency, capacity,
      online_url, city, chief_guests_json, gallery_json
    ) values (
      ${id}, ${title}, ${slug}, ${(input.description || "").slice(0, 2e3)},
      ${(input.body || "").slice(0, 5e4)}, ${(input.coverImage || "").slice(0, 500)},
      ${(input.locationName || "").slice(0, 200)}, ${(input.locationAddress || "").slice(0, 400)},
      ${input.startsAt}, ${input.endsAt || null},
      ${(input.registrationUrl || "").slice(0, 500)}, ${(input.registrationLabel || "Register").slice(0, 80)},
      ${Boolean(input.isOnline)}, ${status}, ${userId},
      ${(input.category || "Community").slice(0, 80)},
      ${(input.organizerName || "").slice(0, 120)}, ${(input.organizerContact || "").slice(0, 200)},
      ${input.isFree !== false}, ${num(input.priceCents)}, ${(input.currency || "KES").slice(0, 8)},
      ${input.capacity ?? null}, ${(input.onlineUrl || "").slice(0, 500)}, ${(input.city || "").slice(0, 120)}, ${guestsJson}::jsonb, ${galleryJson}::jsonb
    )
    on conflict (id) do update set
      title = excluded.title, slug = excluded.slug, description = excluded.description,
      body = excluded.body, cover_image = excluded.cover_image,
      location_name = excluded.location_name, location_address = excluded.location_address,
      starts_at = excluded.starts_at, ends_at = excluded.ends_at,
      registration_url = excluded.registration_url, registration_label = excluded.registration_label,
      is_online = excluded.is_online, status = excluded.status,
      category = excluded.category, organizer_name = excluded.organizer_name,
      organizer_contact = excluded.organizer_contact, is_free = excluded.is_free,
      price_cents = excluded.price_cents, currency = excluded.currency, capacity = excluded.capacity,
      online_url = excluded.online_url, city = excluded.city, chief_guests_json = excluded.chief_guests_json, gallery_json = excluded.gallery_json
  `;
	if (status === "published") await sql`
      update events set published_at = coalesce(published_at, now())
      where id = ${id}
    `.catch(() => null);
	return {
		id,
		slug,
		status
	};
}
/** Audit trail for money and moderation actions. Written by the server only. */
async function logEventAudit(input) {
	const sql = await getSql();
	try {
		await sql`
      insert into event_audit_log (id, actor_id, action, entity, entity_id, event_id, detail)
      values (${crypto.randomUUID()}, ${input.actorId.slice(0, 120)}, ${input.action.slice(0, 60)}, ${input.entity.slice(0, 60)},
        ${input.entityId.slice(0, 120)}, ${(input.eventId || "").slice(0, 120)}, ${JSON.stringify(input.detail || {}).slice(0, 4e3)}::jsonb)`;
	} catch (e) {
		console.error("[eventshub] audit write failed", e);
	}
}
async function adminModerateEvent(input) {
	await ensureEventHubColumns();
	const sql = await getSql();
	if (input.action === "approve") await sql`
      update events set status = 'published', published_at = coalesce(published_at, now()),
        rejection_note = '' where id = ${input.id}`;
	else if (input.action === "reject") await sql`
      update events set status = 'rejected', rejection_note = ${(input.note || "").slice(0, 500)}
      where id = ${input.id}`;
	else if (input.action === "feature") await sql`update events set is_featured = true where id = ${input.id}`;
	else if (input.action === "unfeature") await sql`update events set is_featured = false where id = ${input.id}`;
	await logEventAudit({
		actorId: input.actorId || "",
		action: `moderate_${input.action}`,
		entity: "event",
		entityId: input.id,
		eventId: input.id,
		detail: { note: (input.note || "").slice(0, 500) }
	});
	return { ok: true };
}
async function adminListPendingEvents() {
	await ensureEventHubColumns();
	return (await (await getSql())`
    select * from events where status in ('pending', 'draft', 'rejected')
    order by starts_at desc nulls last limit 100`).map(map);
}
async function registerForEvent(input) {
	await ensureEventHubColumns();
	const sql = await getSql();
	const ev = await sql`select * from events where id = ${input.eventId} and status = 'published' limit 1`;
	if (!ev[0]) throw new Error("Event not available.");
	const email = input.email.trim().toLowerCase().slice(0, 200);
	const { createHash } = await import("node:crypto");
	const id = createHash("sha256").update(`${input.eventId}|${email}`).digest("hex").slice(0, 32);
	const tickets = Math.max(1, Math.min(20, Math.floor(num(input.tickets)) || 1));
	const price = flag(ev[0].is_free) ? 0 : num(ev[0].price_cents) * tickets;
	if (!(await sql`
    insert into event_registrations (id, event_id, user_id, attendee_name, attendee_email, attendee_phone, tickets, amount_cents, status)
    values (${id}, ${input.eventId}, ${input.userId || null}, ${input.name.slice(0, 120)},
      ${email}, ${(input.phone || "").slice(0, 40)}, ${tickets}, ${price}, ${price ? "pending_payment" : "registered"})
    on conflict (id) do nothing returning id`)[0]) return {
		id,
		amountCents: price,
		ticketCode: "",
		message: "This email already has a booking for this event."
	};
	if (price) return {
		id,
		amountCents: price,
		ticketCode: "",
		message: "Booking is pending. No ticket is issued until payment is verified; contact the organiser."
	};
	if (!(await sql`
    update events set registration_count = coalesce(registration_count, 0) + ${tickets}
    where id = ${input.eventId} and (coalesce(capacity, 0) <= 0 or coalesce(registration_count, 0) + ${tickets} <= capacity)
    returning id`)[0]) {
		await sql`delete from event_registrations where id = ${id}`;
		throw new Error("Not enough places left.");
	}
	const codes = [];
	try {
		for (let i = 0; i < tickets; i++) codes.push((await issueTicket({
			eventId: input.eventId,
			name: input.name,
			email,
			phone: input.phone,
			amountCents: 0,
			registrationId: id
		})).code);
	} catch (e) {
		await sql`delete from event_issued_tickets where registration_id = ${id}`;
		await sql`delete from event_registrations where id = ${id}`;
		await sql`update events set registration_count = registration_count - ${tickets} where id = ${input.eventId}`;
		throw e;
	}
	return {
		id,
		amountCents: 0,
		ticketCode: codes.join(", "),
		message: `Booked. Save your ticket code: ${codes.join(", ")}`
	};
}
async function assertAdmin(userId) {
	const r = await (await getSql())`select role from profiles where user_id = ${userId} limit 1`;
	if (!["admin", "super_admin"].includes(text(r[0]?.role))) throw new Error("Admins only.");
}
async function checkInTicket(userId, code) {
	await ensureEventHubFinance();
	const sql = await getSql();
	const c = code.trim().toUpperCase().slice(0, 40);
	const ok = await sql`
    update event_issued_tickets t set status = 'used', checked_in_at = now() from events e
    where e.id = t.event_id and e.author_id = ${userId} and t.code = ${c} and t.status = 'valid'
    returning t.attendee_name, e.title`;
	if (ok[0]) return {
		ok: true,
		message: `Checked in: ${ok[0].attendee_name}, ${ok[0].title}`
	};
	const t = await sql`select t.id, t.event_id, t.status from event_issued_tickets t join events e on e.id = t.event_id
    where t.code = ${c} and e.author_id = ${userId}`;
	if (!t[0]) return {
		ok: false,
		message: "Rejected: not a ticket for your events."
	};
	try {
		await sql`insert into event_ledger (id, organizer_id, event_id, ticket_id, kind) values (${crypto.randomUUID()}, ${userId}, ${t[0].event_id}, ${t[0].id}, 'scan_rejected')`;
	} catch {}
	return {
		ok: false,
		message: t[0].status === "used" ? "Rejected: already checked in." : "Rejected: ticket is not valid."
	};
}
async function activationQueue(approve) {
	await ensureEventHubFinance();
	const sql = await getSql();
	if (approve) await sql`update event_organizers set activated = true, activation_paid_at = now() where user_id = ${approve}`;
	return sql`select user_id, activation_ref from event_organizers where activated = false and coalesce(activation_ref, '') <> ''`;
}
async function organizerStats(userId) {
	const list = await listMyEvents(userId);
	return {
		total: list.length,
		published: list.filter((e) => e.status === "published").length,
		pending: list.filter((e) => e.status === "pending").length,
		drafts: list.filter((e) => e.status === "draft").length,
		registrations: list.reduce((s, e) => s + e.registrationCount, 0),
		events: list
	};
}
async function ensureEventHubFinance() {
	await ensureEventHubColumns();
	const sql = await getSql();
	try {
		await sql`create table if not exists eventshub_settings (
      id int primary key default 1,
      activation_fee_cents int not null default 0,
      activation_enabled boolean not null default true,
      auto_approve_events boolean not null default false,
      commission_pct numeric(6,2) not null default 10,
      processing_fee_pct numeric(6,2) not null default 0,
      min_withdrawal_cents int not null default 50000,
      withdrawal_fee_cents int not null default 0,
      currency text not null default 'KES',
      updated_at timestamptz not null default now()
    )`;
		await sql`insert into eventshub_settings (id) values (1) on conflict (id) do nothing`;
		try {
			await sql`alter table eventshub_settings add column if not exists auto_approve_events boolean not null default false`;
		} catch {}
		await sql`create table if not exists event_organizers (
      user_id text primary key,
      display_name text default '',
      phone text default '',
      activated boolean not null default false,
      activation_paid_at timestamptz,
      activation_ref text default '',
      payout_mpesa text default '',
      payout_bank_name text default '',
      payout_bank_account text default '',
      payout_bank_branch text default '',
      balance_cents int not null default 0,
      pending_cents int not null default 0,
      lifetime_gross_cents int not null default 0,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`;
		await sql`create table if not exists event_ticket_types (
      id text primary key, event_id text not null, name text not null,
      price_cents int not null default 0, capacity int, sold int not null default 0,
      max_per_buyer int not null default 10, sort_order int not null default 0,
      enabled boolean not null default true
    )`;
		await sql`create table if not exists event_issued_tickets (
      id text primary key, event_id text not null, ticket_type_id text,
      registration_id text, code text not null unique,
      attendee_name text not null default '', attendee_email text not null default '',
      attendee_phone text default '', amount_cents int not null default 0,
      status text not null default 'valid', checked_in_at timestamptz,
      payment_ref text default '', created_at timestamptz not null default now()
    )`;
		try {
			await sql`insert into event_issued_tickets (id, event_id, ticket_type_id, registration_id, code, attendee_name, attendee_email, attendee_phone, amount_cents, status, checked_in_at, payment_ref, created_at)
        select id, event_id, ticket_type_id, registration_id, code, attendee_name, attendee_email, attendee_phone, amount_cents, status, checked_in_at, payment_ref, created_at from event_tickets on conflict do nothing`;
		} catch {}
		await sql`create table if not exists event_ledger (
      id text primary key, organizer_id text not null, event_id text, ticket_id text,
      kind text not null, gross_cents int not null default 0, commission_cents int not null default 0,
      processing_cents int not null default 0, net_cents int not null default 0,
      currency text not null default 'KES', provider text default '', provider_ref text default '',
      status text not null default 'posted', meta jsonb default '{}'::jsonb,
      created_at timestamptz not null default now()
    )`;
		await sql`create table if not exists event_withdrawals (
      id text primary key, organizer_id text not null, amount_cents int not null,
      fee_cents int not null default 0, method text not null default 'mpesa',
      destination text not null default '', status text not null default 'pending',
      admin_note text default '', provider_ref text default '',
      created_at timestamptz not null default now(), updated_at timestamptz not null default now()
    )`;
		await sql`alter table events add column if not exists gallery_json jsonb default '[]'::jsonb`;
		await sql`alter table events add column if not exists payout_mpesa text default ''`;
		await sql`alter table events add column if not exists payout_bank text default ''`;
		await sql`alter table events add column if not exists chief_guests_json jsonb default '[]'::jsonb`;
	} catch (e) {
		console.error("[eventshub finance ensure]", e);
	}
}
async function getEventHubSettings() {
	await ensureEventHubFinance();
	const r = (await (await getSql())`select * from eventshub_settings where id = 1 limit 1`)[0] || {};
	return {
		activationFeeCents: num(r.activation_fee_cents),
		activationEnabled: r.activation_enabled !== false,
		autoApproveEvents: r.auto_approve_events === true,
		commissionPct: Number(r.commission_pct ?? 10),
		processingFeePct: Number(r.processing_fee_pct ?? 0),
		minWithdrawalCents: num(r.min_withdrawal_cents) || 5e4,
		withdrawalFeeCents: num(r.withdrawal_fee_cents),
		currency: text(r.currency) || "KES",
		attendeeFeePct: Number(r.attendee_fee_pct ?? 0)
	};
}
async function adminSaveEventHubSettings(input) {
	await ensureEventHubFinance();
	const sql = await getSql();
	const cur = await getEventHubSettings();
	await sql`
    update eventshub_settings set
      activation_fee_cents = ${input.activationFeeCents ?? cur.activationFeeCents},
      activation_enabled = ${input.activationEnabled ?? cur.activationEnabled},
      auto_approve_events = ${input.autoApproveEvents ?? cur.autoApproveEvents},
      commission_pct = ${input.commissionPct ?? cur.commissionPct},
      attendee_fee_pct = ${input.attendeeFeePct ?? cur.attendeeFeePct},
      processing_fee_pct = ${input.processingFeePct ?? cur.processingFeePct},
      min_withdrawal_cents = ${input.minWithdrawalCents ?? cur.minWithdrawalCents},
      withdrawal_fee_cents = ${input.withdrawalFeeCents ?? cur.withdrawalFeeCents},
      currency = ${(input.currency || cur.currency).slice(0, 8)},
      updated_at = now()
    where id = 1`;
	return getEventHubSettings();
}
async function ensureOrganizer(userId, displayName = "") {
	await ensureEventHubFinance();
	const sql = await getSql();
	await sql`
    insert into event_organizers (user_id, display_name)
    values (${userId}, ${displayName.slice(0, 120)})
    on conflict (user_id) do nothing`;
	return (await sql`select * from event_organizers where user_id = ${userId} limit 1`)[0];
}
async function getOrganizerProfile(userId) {
	const row = await ensureOrganizer(userId);
	const settings = await getEventHubSettings();
	const activated = !settings.activationEnabled || flag(row.activated) || settings.activationFeeCents <= 0;
	return {
		userId,
		displayName: text(row.display_name),
		phone: text(row.phone),
		activated,
		activationRequired: settings.activationEnabled && settings.activationFeeCents > 0 && !flag(row.activated),
		activationFeeCents: settings.activationFeeCents,
		currency: settings.currency,
		payoutMpesa: text(row.payout_mpesa),
		payoutBankName: text(row.payout_bank_name),
		payoutBankAccount: text(row.payout_bank_account),
		payoutBankBranch: text(row.payout_bank_branch),
		balanceCents: num(row.balance_cents),
		pendingCents: num(row.pending_cents),
		lifetimeGrossCents: num(row.lifetime_gross_cents),
		settings
	};
}
/** Record activation payment (STK callback or admin manual confirm). */
async function confirmOrganizerActivation(userId, ref) {
	await ensureEventHubFinance();
	const sql = await getSql();
	await ensureOrganizer(userId);
	await sql`
    update event_organizers set activation_ref = ${ref.slice(0, 120)}, updated_at = now()
    where user_id = ${userId}`;
	return { ok: true };
}
async function saveOrganizerPayout(userId, input) {
	await ensureOrganizer(userId);
	await (await getSql())`
    update event_organizers set
      display_name = coalesce(nullif(${(input.displayName || "").slice(0, 120)}, ''), display_name),
      phone = coalesce(nullif(${(input.phone || "").slice(0, 40)}, ''), phone),
      payout_mpesa = ${(input.payoutMpesa || "").slice(0, 40)},
      payout_bank_name = ${(input.payoutBankName || "").slice(0, 80)},
      payout_bank_account = ${(input.payoutBankAccount || "").slice(0, 80)},
      payout_bank_branch = ${(input.payoutBankBranch || "").slice(0, 80)},
      updated_at = now()
    where user_id = ${userId}`;
	return getOrganizerProfile(userId);
}
async function saveTicketTypes(eventId, userId, types) {
	const sql = await getSql();
	const own = await sql`select author_id from events where id = ${eventId} limit 1`;
	if (!own[0] || text(own[0].author_id) !== userId) throw new Error("Not your event.");
	for (const [i, t] of types.entries()) await sql`
      insert into event_ticket_types (id, event_id, name, price_cents, capacity, max_per_buyer, sort_order)
      values (${t.id || crypto.randomUUID()}, ${eventId}, ${t.name.slice(0, 80)}, ${num(t.priceCents)}, ${t.capacity ?? null},
        ${t.maxPerBuyer ?? 10}, ${i})
      on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents,
        capacity = excluded.capacity, max_per_buyer = excluded.max_per_buyer, sort_order = excluded.sort_order
      where event_ticket_types.event_id = excluded.event_id`;
	return await sql`select * from event_ticket_types where event_id = ${eventId} order by sort_order`;
}
async function listTicketTypes(eventId) {
	await ensureEventHubFinance();
	return (await getSql())`select * from event_ticket_types where event_id = ${eventId} and enabled = true order by sort_order`;
}
function ticketCode() {
	const hex = crypto.randomUUID().replace(/-/g, "").toUpperCase();
	return `LL-${hex.slice(0, 5)}${hex.slice(-5)}`;
}
/** Issue ticket after free reg or verified payment. */
async function issueTicket(input) {
	await ensureEventHubFinance();
	const sql = await getSql();
	const id = crypto.randomUUID();
	let code = ticketCode();
	for (let i = 0; i < 5; i++) {
		if (!(await sql`select id from event_issued_tickets where code = ${code} limit 1`)[0]) break;
		code = ticketCode();
	}
	await sql`
    insert into event_issued_tickets (id, event_id, ticket_type_id, registration_id, code, attendee_name, attendee_email, attendee_phone, amount_cents, payment_ref)
    values (${id}, ${input.eventId}, ${input.ticketTypeId || null}, ${input.registrationId || null},
      ${code}, ${input.name.slice(0, 120)}, ${input.email.slice(0, 200)}, ${(input.phone || "").slice(0, 40)},
      ${num(input.amountCents)}, ${(input.paymentRef || "").slice(0, 120)})`;
	if (input.ticketTypeId) await sql`update event_ticket_types set sold = sold + 1 where id = ${input.ticketTypeId}`;
	try {
		await sql`
      insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, net_cents, provider_ref, meta)
      select ${crypto.randomUUID()}, e.author_id, ${input.eventId}, ${id}, 'ticket_issued',
        ${num(input.amountCents)}, ${num(input.amountCents)}, ${(input.paymentRef || "").slice(0, 120)},
        ${JSON.stringify({
			email: input.email,
			phone: input.phone,
			code
		})}::jsonb
      from events e where e.id = ${input.eventId}`;
	} catch {}
	return {
		id,
		code
	};
}
async function completePaidTicket(input) {
	const settings = await getEventHubSettings();
	const gross = num(input.grossCents);
	const commission = Math.round(gross * (settings.commissionPct / 100));
	const processing = Math.round(gross * (settings.processingFeePct / 100));
	const net = Math.max(0, gross - commission - processing);
	const ticket = await issueTicket({
		eventId: input.eventId,
		ticketTypeId: input.ticketTypeId,
		name: input.name,
		email: input.email,
		phone: input.phone,
		amountCents: gross,
		paymentRef: input.providerRef
	});
	const sql = await getSql();
	await sql`
    insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, commission_cents, processing_cents, net_cents, provider, provider_ref, status)
    values (${crypto.randomUUID()}, ${input.organizerId}, ${input.eventId}, ${ticket.id}, 'sale',
      ${gross}, ${commission}, ${processing}, ${net}, ${input.provider.slice(0, 40)}, ${input.providerRef.slice(0, 120)}, 'posted')`;
	await sql`
    update event_organizers set
      balance_cents = balance_cents + ${net},
      lifetime_gross_cents = lifetime_gross_cents + ${gross},
      updated_at = now()
    where user_id = ${input.organizerId}`;
	return {
		ticket,
		net,
		commission,
		processing
	};
}
async function listOrganizerTickets(userId) {
	await ensureEventHubFinance();
	return (await getSql())`
    select t.*, e.title as event_title, e.slug as event_slug
    from event_issued_tickets t
    join events e on e.id = t.event_id
    where e.author_id = ${userId}
    order by t.created_at desc limit 200`;
}
async function listOrganizerLedger(userId) {
	await ensureEventHubFinance();
	return (await getSql())`select * from event_ledger where organizer_id = ${userId} order by created_at desc limit 100`;
}
async function requestEventWithdrawal(userId, amountCents, method) {
	await ensureEventHubFinance();
	const profile = await getOrganizerProfile(userId);
	const settings = profile.settings;
	if (amountCents < settings.minWithdrawalCents) throw new Error(`Minimum withdrawal is ${settings.currency} ${(settings.minWithdrawalCents / 100).toLocaleString()}`);
	if (amountCents > profile.balanceCents) throw new Error("Insufficient available balance.");
	const dest = method === "bank" ? `${profile.payoutBankName} ${profile.payoutBankAccount}`.trim() : profile.payoutMpesa;
	if (!dest) throw new Error("Add payout details under Payment Settings first.");
	const fee = settings.withdrawalFeeCents;
	const sql = await getSql();
	const id = crypto.randomUUID();
	if (!Number.isInteger(amountCents)) throw new Error("Invalid amount.");
	if (!(await sql`
    with taken as (
      update event_organizers set balance_cents = balance_cents - ${amountCents}, pending_cents = pending_cents + ${amountCents}, updated_at = now()
      where user_id = ${userId} and balance_cents >= ${amountCents} returning user_id)
    insert into event_withdrawals (id, organizer_id, amount_cents, fee_cents, method, destination, status)
    select ${id}, user_id, ${amountCents}, ${fee}, ${method.slice(0, 20)}, ${dest.slice(0, 200)}, 'pending' from taken returning id`)[0]) throw new Error("Insufficient available balance.");
	return {
		id,
		status: "pending"
	};
}
async function listOrganizerWithdrawals(userId) {
	await ensureEventHubFinance();
	return (await getSql())`select * from event_withdrawals where organizer_id = ${userId} order by created_at desc limit 50`;
}
/** Guard: organizer must be activated before submitting events for review. */
async function assertOrganizerCanSubmit(userId) {
	const p = await getOrganizerProfile(userId);
	if (p.activationRequired) throw new Error(`Activate your EventsHub account first. Activation fee: ${p.currency} ${(p.activationFeeCents / 100).toLocaleString()}. Visible on your dashboard.`);
	return p;
}
//#endregion
export { SAMPLE_PUBLIC_EVENTS, activationQueue, adminListPendingEvents, adminModerateEvent, adminSaveEventHubSettings, assertAdmin, assertOrganizerCanSubmit, checkInTicket, completePaidTicket, confirmOrganizerActivation, ensureEventHubColumns, ensureEventHubFinance, ensureOrganizer, getEventHubSettings, getOrganizerProfile, getPublicEvent, issueTicket, listMyEvents, listOrganizerLedger, listOrganizerTickets, listOrganizerWithdrawals, listPublicEvents, listTicketTypes, logEventAudit, organizerSaveEvent, organizerStats, registerForEvent, requestEventWithdrawal, saveOrganizerPayout, saveTicketTypes };

//# sourceMappingURL=eventshub.server-B3b1dvE-.js.map
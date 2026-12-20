/**
 * EventsHub — public discovery + organizer studio + staff moderation.
 * Extends existing `events` table; does not replace varient-parity helpers.
 */
import { getSql } from "@/lib/db";

function text(v: any) {
  return v == null ? "" : String(v);
}
function num(v: any) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: any) {
  return v === true || v === "true" || v === 1 || v === "1";
}
function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

export type HubEvent = {
  id: string;
  title: string;
  slug: string;
  description: string;
  body: string;
  coverImage: string;
  category: string;
  locationName: string;
  locationAddress: string;
  city: string;
  startsAt: string;
  endsAt: string;
  isOnline: boolean;
  onlineUrl: string;
  isFree: boolean;
  priceCents: number;
  currency: string;
  capacity: number | null;
  registrationCount: number;
  registrationUrl: string;
  registrationLabel: string;
  registrationDeadline: string;
  organizerName: string;
  organizerContact: string;
  isFeatured: boolean;
  isSponsored: boolean;
  status: string;
  authorId: string;
  publishedAt: string;
  rejectionNote: string;
  chiefGuests: { name: string; title?: string; photoUrl?: string }[];
  gallery: string[];
};

function map(r: Record<string, any>): HubEvent {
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
        return Array.isArray(j) ? j.map((u: any) => text(u)).filter(Boolean).slice(0, 12) : [];
      } catch {
        return [];
      }
    })(),
    chiefGuests: (() => {
      try {
        const j = typeof r.chief_guests_json === "string" ? JSON.parse(r.chief_guests_json) : r.chief_guests_json;
        return Array.isArray(j)
          ? j.map((g: any) => ({
              name: text(g?.name).slice(0, 120),
              title: text(g?.title).slice(0, 120),
              photoUrl: text(g?.photoUrl || g?.photo_url).slice(0, 500),
            })).filter((g: any) => g.name)
          : [];
      } catch {
        return [];
      }
    })(),
  };
}

export async function ensureEventHubColumns() {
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
  } catch {
    /* */
  }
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
  } catch {
    /* */
  }
}



/** Demo catalogue shown when the DB has no published events (public discovery only). */
export const SAMPLE_PUBLIC_EVENTS: HubEvent[] = [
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
    startsAt: new Date(Date.now() + 3 * 864e5).toISOString(),
    endsAt: "",
    isOnline: false,
    onlineUrl: "",
    isFree: false,
    priceCents: 150000,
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
    publishedAt: new Date().toISOString(),
    rejectionNote: "",
    chiefGuests: [],
    gallery: [],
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
    startsAt: new Date(Date.now() + 5 * 864e5).toISOString(),
    endsAt: "",
    isOnline: false,
    onlineUrl: "",
    isFree: false,
    priceCents: 250000,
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
    publishedAt: new Date().toISOString(),
    rejectionNote: "",
    chiefGuests: [],
    gallery: [],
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
    startsAt: new Date(Date.now() + 2 * 864e5).toISOString(),
    endsAt: "",
    isOnline: false,
    onlineUrl: "",
    isFree: true,
    priceCents: 0,
    currency: "KES",
    capacity: 1000,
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
    publishedAt: new Date().toISOString(),
    rejectionNote: "",
    chiefGuests: [],
    gallery: [],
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
    startsAt: new Date(Date.now() + 7 * 864e5).toISOString(),
    endsAt: "",
    isOnline: false,
    onlineUrl: "",
    isFree: false,
    priceCents: 50000,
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
    publishedAt: new Date().toISOString(),
    rejectionNote: "",
    chiefGuests: [],
    gallery: [],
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
    startsAt: new Date(Date.now() + 10 * 864e5).toISOString(),
    endsAt: "",
    isOnline: false,
    onlineUrl: "",
    isFree: false,
    priceCents: 30000,
    currency: "KES",
    capacity: 2000,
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
    publishedAt: new Date().toISOString(),
    rejectionNote: "",
    chiefGuests: [],
    gallery: [],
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
    startsAt: new Date(Date.now() + 12 * 864e5).toISOString(),
    endsAt: "",
    isOnline: false,
    onlineUrl: "",
    isFree: true,
    priceCents: 0,
    currency: "KES",
    capacity: 5000,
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
    publishedAt: new Date().toISOString(),
    rejectionNote: "",
    chiefGuests: [],
    gallery: [],
  },
];


export async function listPublicEvents(filters: {
  q?: string;
  category?: string;
  city?: string;
  freeOnly?: boolean;
  featuredOnly?: boolean;
  limit?: number;
} = {}) {
  await ensureEventHubColumns();
  const sql = await getSql();
  const limit = Math.min(filters.limit || 60, 100);
  let rows: any[] = [];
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
  if (q) {
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.locationName.toLowerCase().includes(q),
    );
  }
  if (filters.category && filters.category !== "all") {
    list = list.filter((e) => e.category.toLowerCase() === filters.category!.toLowerCase());
  }
  if (filters.city) {
    list = list.filter((e) => e.city.toLowerCase().includes(filters.city!.toLowerCase()));
  }
  if (filters.freeOnly) list = list.filter((e) => e.isFree || e.priceCents === 0);
  if (filters.featuredOnly) list = list.filter((e) => e.isFeatured || e.isSponsored);
  if (!list.length) {
    list = SAMPLE_PUBLIC_EVENTS.slice();
    const q = (filters.q || "").toLowerCase().trim();
    if (q) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q),
      );
    }
    if (filters.category && filters.category !== "all") {
      list = list.filter((e) => e.category.toLowerCase() === filters.category!.toLowerCase());
    }
    if (filters.freeOnly) list = list.filter((e) => e.isFree || e.priceCents === 0);
  }
  return list;
}

export async function getPublicEvent(slug: string) {
  await ensureEventHubColumns();
  const sql = await getSql();
  const rows = await sql`select * from events where slug = ${slug} limit 1`;
  if (!rows[0]) return null;
  const ev = map(rows[0] as any);
  if (ev.status !== "published") return null;
  return ev;
}

export async function listMyEvents(userId: string) {
  await ensureEventHubColumns();
  const sql = await getSql();
  const rows = await sql`
    select * from events where author_id = ${userId}
    order by starts_at desc nulls last limit 100
  `;
  return rows.map(map);
}

export async function organizerSaveEvent(
  userId: string,
  input: {
    id?: string;
    title: string;
    description?: string;
    body?: string;
    coverImage?: string;
    category?: string;
    locationName?: string;
    locationAddress?: string;
    city?: string;
    startsAt: string;
    endsAt?: string;
    isOnline?: boolean;
    onlineUrl?: string;
    isFree?: boolean;
    priceCents?: number;
    currency?: string;
    capacity?: number;
    registrationUrl?: string;
    registrationLabel?: string;
    organizerName?: string;
    organizerContact?: string;
    submitForReview?: boolean;
    chiefGuests?: { name: string; title?: string; photoUrl?: string }[];
    gallery?: string[];
  },
) {
  await ensureEventHubColumns();
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const title = input.title.trim().slice(0, 200);
  if (title.length < 3) throw new Error("Event title is too short.");
  let slug = slugify(title);
  const clash = await sql`select id from events where slug = ${slug} and id <> ${id} limit 1`;
  if (clash[0]) slug = `${slug}-${id.slice(0, 6)}`;

  // Drafts may be saved before a date is chosen (autosave); the column is NOT NULL,
  // so an empty/invalid value falls back to the stored value (update) or now() (insert).
  const rawStart = String(input.startsAt || "").trim();
  const startMs = rawStart ? Date.parse(rawStart) : NaN;
  const startsAtValue: string | null = Number.isFinite(startMs) ? rawStart : null;
  if (input.submitForReview && !startsAtValue) {
    throw new Error("Set a start date and time before publishing.");
  }
  const rawEnd = String(input.endsAt || "").trim();
  const endsAtValue: string | null = rawEnd && Number.isFinite(Date.parse(rawEnd)) ? rawEnd : null;

  // Organizers cannot self-publish unless admin enabled auto-approve
  const hubSettings = await getEventHubSettings();
  let status = "draft";
  if (input.id) {
    const prev = await sql`select status, author_id, slug from events where id = ${id} limit 1`;
    if (prev[0] && text(prev[0].author_id) && text(prev[0].author_id) !== userId) {
      throw new Error("You can only edit your own events.");
    }
    if (!prev[0]) throw new Error("Event not found.");
    const prevStatus = text(prev[0]?.status);
    if (prevStatus === "pending" || prevStatus === "published") throw new Error("This event cannot be edited in its current status.");
    if (prevStatus !== "draft" && prevStatus !== "rejected") throw new Error("This event cannot be edited.");
    if (input.submitForReview) {
      await assertOrganizerCanSubmit(userId);
      status = hubSettings.autoApproveEvents ? "published" : "pending";
    } else {
      status = prevStatus === "rejected" ? "rejected" : "draft";
    }  } else if (input.submitForReview) {
    await assertOrganizerCanSubmit(userId);
    status = hubSettings.autoApproveEvents ? "published" : "pending";
  }
  // When auto-approving, set published_at
  if (status === "published") {
    // published_at handled in SQL below via coalesce on update/insert if needed
  }

  const galleryJson = JSON.stringify(
    (input.gallery || []).map((u) => String(u || "").slice(0, 500)).filter(Boolean).slice(0, 12),
  );
  const guestsJson = JSON.stringify(
    (input.chiefGuests || [])
      .map((g) => ({
        name: String(g.name || "").trim().slice(0, 120),
        title: String(g.title || "").trim().slice(0, 120),
        photoUrl: String(g.photoUrl || "").trim().slice(0, 500),
      }))
      .filter((g) => g.name)
      .slice(0, 12),
  );

  await sql`
    insert into events (
      id, title, slug, description, body, cover_image, location_name, location_address,
      starts_at, ends_at, registration_url, registration_label, is_online, status, author_id,
      category, organizer_name, organizer_contact, is_free, price_cents, currency, capacity,
      online_url, city, chief_guests_json, gallery_json
    ) values (
      ${id}, ${title}, ${slug}, ${(input.description || "").slice(0, 2000)},
      ${(input.body || "").slice(0, 50000)}, ${(input.coverImage || "").slice(0, 500)},
      ${(input.locationName || "").slice(0, 200)}, ${(input.locationAddress || "").slice(0, 400)},
      coalesce(${startsAtValue}::timestamptz, now()), ${endsAtValue}::timestamptz,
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
      starts_at = case when ${startsAtValue}::timestamptz is null then events.starts_at else excluded.starts_at end,
      ends_at = excluded.ends_at,
      registration_url = excluded.registration_url, registration_label = excluded.registration_label,
      is_online = excluded.is_online, status = excluded.status,
      category = excluded.category, organizer_name = excluded.organizer_name,
      organizer_contact = excluded.organizer_contact, is_free = excluded.is_free,
      price_cents = excluded.price_cents, currency = excluded.currency, capacity = excluded.capacity,
      online_url = excluded.online_url, city = excluded.city, chief_guests_json = excluded.chief_guests_json, gallery_json = excluded.gallery_json
  `;
  if (status === "published") {
    await sql`
      update events set published_at = coalesce(published_at, now())
      where id = ${id}
    `.catch(() => null);
  }
  return { id, slug, status };
}

export async function adminModerateEvent(
  input: { id: string; action: "approve" | "reject" | "feature" | "unfeature"; note?: string },
) {
  await ensureEventHubColumns();
  const sql = await getSql();
  if (input.action === "approve") {
    await sql`
      update events set status = 'published', published_at = coalesce(published_at, now()),
        rejection_note = '' where id = ${input.id}`;
  } else if (input.action === "reject") {
    await sql`
      update events set status = 'rejected', rejection_note = ${(input.note || "").slice(0, 500)}
      where id = ${input.id}`;
  } else if (input.action === "feature") {
    await sql`update events set is_featured = true where id = ${input.id}`;
  } else if (input.action === "unfeature") {
    await sql`update events set is_featured = false where id = ${input.id}`;
  }
  return { ok: true };
}

export async function adminListPendingEvents() {
  await ensureEventHubColumns();
  const sql = await getSql();
  const rows = await sql`
    select * from events where status in ('pending', 'draft', 'rejected')
    order by starts_at desc nulls last limit 100`;
  return rows.map(map);
}

export async function registerForEvent(input: {
  eventId: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  tickets?: number;
}) {
  await ensureEventHubColumns();
  const sql = await getSql();
  const ev = await sql`select * from events where id = ${input.eventId} and status = 'published' limit 1`;
  if (!ev[0]) throw new Error("Event not available.");
  const id = crypto.randomUUID();
  const tickets = Math.max(1, Math.min(20, num(input.tickets) || 1));
  const price = flag(ev[0].is_free) ? 0 : num(ev[0].price_cents) * tickets;
  await sql`
    insert into event_registrations (id, event_id, user_id, attendee_name, attendee_email, attendee_phone, tickets, amount_cents)
    values (${id}, ${input.eventId}, ${input.userId || null}, ${input.name.slice(0, 120)},
      ${input.email.slice(0, 200)}, ${(input.phone || "").slice(0, 40)}, ${tickets}, ${price})
  `;
  try {
    await sql`update events set registration_count = coalesce(registration_count, 0) + ${tickets} where id = ${input.eventId}`;
  } catch {
    /* */
  }
  let ticketCodeOut = "";
  if (price === 0) {
    try {
      const issued = await issueTicket({
        eventId: input.eventId,
        name: input.name,
        email: input.email,
        phone: input.phone,
        amountCents: 0,
        registrationId: id,
      });
      ticketCodeOut = issued.code;
    } catch {
      /* issueTicket may not be ready if ensure failed */
    }
  }
  return { id, amountCents: price, ticketCode: ticketCodeOut };
}

export async function organizerStats(userId: string) {
  const list = await listMyEvents(userId);
  return {
    total: list.length,
    published: list.filter((e) => e.status === "published").length,
    pending: list.filter((e) => e.status === "pending").length,
    drafts: list.filter((e) => e.status === "draft").length,
    registrations: list.reduce((s, e) => s + e.registrationCount, 0),
    events: list,
  };
}



// ── Activation, tickets, ledger, withdrawals ─────────────────────

export async function ensureEventHubFinance() {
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
    } catch { /* */ }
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
    await sql`create table if not exists event_tickets (
      id text primary key, event_id text not null, ticket_type_id text,
      registration_id text, code text not null unique,
      attendee_name text not null default '', attendee_email text not null default '',
      attendee_phone text default '', amount_cents int not null default 0,
      status text not null default 'valid', checked_in_at timestamptz,
      payment_ref text default '', created_at timestamptz not null default now()
    )`;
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
    console.error('[eventshub finance ensure]', e);
  }
}

export async function getEventHubSettings() {
  await ensureEventHubFinance();
  const sql = await getSql();
  const rows = await sql`select * from eventshub_settings where id = 1 limit 1`;
  const r = rows[0] || {};
  return {
    activationFeeCents: num(r.activation_fee_cents),
    activationEnabled: r.activation_enabled !== false,
    autoApproveEvents: r.auto_approve_events === true,
    commissionPct: Number(r.commission_pct ?? 10),
    processingFeePct: Number(r.processing_fee_pct ?? 0),
    minWithdrawalCents: num(r.min_withdrawal_cents) || 50000,
    withdrawalFeeCents: num(r.withdrawal_fee_cents),
    currency: text(r.currency) || 'KES',
    // Parts A–E pricing
    freeListingAllowance: num(r.free_listing_allowance) || 1,
    paidPostingFeeCents: num(r.paid_posting_fee_cents) || 50000,
    featuredFeeCents: num(r.featured_fee_cents) || 100000,
    promotionPackageMinCents: num(r.promotion_package_min_cents) || 100000,
    ticketServiceFeeCents: num(r.ticket_service_fee_cents) || 5000,
    ticketCommissionPct: Number(r.ticket_commission_pct ?? r.commission_pct ?? 5),
    qrCheckinFeeCents: num(r.qr_checkin_fee_cents) || 100000,
    certificateFeeCents: num(r.certificate_fee_cents) || 5000,
    vendorRegFeeCents: num(r.vendor_reg_fee_cents) || 50000,
    exhibitorBoothMinCents: num(r.exhibitor_booth_min_cents) || 100000,
    sponsorshipCommissionPct: Number(r.sponsorship_commission_pct ?? 10),
    serviceLeadFeeCents: num(r.service_lead_fee_cents) || 20000,
    venueCommissionPct: Number(r.venue_commission_pct ?? 5),
    photoSaleCommissionPct: Number(r.photo_sale_commission_pct ?? 15),
    merchCommissionPct: Number(r.merch_commission_pct ?? 12),
    subscriptionProCents: num(r.subscription_pro_cents) || 99900,
    subscriptionBusinessCents: num(r.subscription_business_cents) || 249900,
    eventManagementMinCents: num(r.event_management_min_cents) || 200000,
  };
}

export async function adminSaveEventHubSettings(input: Partial<{
  activationFeeCents: number;
  activationEnabled: boolean;
  autoApproveEvents: boolean;
  commissionPct: number;
  processingFeePct: number;
  minWithdrawalCents: number;
  withdrawalFeeCents: number;
  currency: string;
}>) {
  await ensureEventHubFinance();
  const sql = await getSql();
  const cur = await getEventHubSettings();
  await sql`
    update eventshub_settings set
      activation_fee_cents = ${input.activationFeeCents ?? cur.activationFeeCents},
      activation_enabled = ${input.activationEnabled ?? cur.activationEnabled},
      auto_approve_events = ${input.autoApproveEvents ?? cur.autoApproveEvents},
      commission_pct = ${input.commissionPct ?? cur.commissionPct},
      processing_fee_pct = ${input.processingFeePct ?? cur.processingFeePct},
      min_withdrawal_cents = ${input.minWithdrawalCents ?? cur.minWithdrawalCents},
      withdrawal_fee_cents = ${input.withdrawalFeeCents ?? cur.withdrawalFeeCents},
      currency = ${(input.currency || cur.currency).slice(0, 8)},
      updated_at = now()
    where id = 1`;
  return getEventHubSettings();
}

export async function ensureOrganizer(userId: string, displayName = '') {
  await ensureEventHubFinance();
  const sql = await getSql();
  await sql`
    insert into event_organizers (user_id, display_name)
    values (${userId}, ${displayName.slice(0, 120)})
    on conflict (user_id) do nothing`;
  const rows = await sql`select * from event_organizers where user_id = ${userId} limit 1`;
  return rows[0];
}

export async function getOrganizerProfile(userId: string) {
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
    settings,
  };
}

/** Record activation payment (STK callback or admin manual confirm). */
export async function confirmOrganizerActivation(userId: string, ref: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  await ensureOrganizer(userId);
  await sql`
    update event_organizers set activated = true, activation_paid_at = now(),
      activation_ref = ${ref.slice(0, 120)}, updated_at = now()
    where user_id = ${userId}`;
  return { ok: true };
}

export async function saveOrganizerPayout(userId: string, input: {
  displayName?: string;
  phone?: string;
  payoutMpesa?: string;
  payoutBankName?: string;
  payoutBankAccount?: string;
  payoutBankBranch?: string;
}) {
  await ensureOrganizer(userId);
  const sql = await getSql();
  await sql`
    update event_organizers set
      display_name = coalesce(nullif(${(input.displayName || '').slice(0, 120)}, ''), display_name),
      phone = coalesce(nullif(${(input.phone || '').slice(0, 40)}, ''), phone),
      payout_mpesa = ${(input.payoutMpesa || '').slice(0, 40)},
      payout_bank_name = ${(input.payoutBankName || '').slice(0, 80)},
      payout_bank_account = ${(input.payoutBankAccount || '').slice(0, 80)},
      payout_bank_branch = ${(input.payoutBankBranch || '').slice(0, 80)},
      updated_at = now()
    where user_id = ${userId}`;
  return getOrganizerProfile(userId);
}

export async function saveTicketTypes(eventId: string, userId: string, types: {
  id?: string; name: string; priceCents: number; capacity?: number; maxPerBuyer?: number;
}[]) {
  const sql = await getSql();
  const own = await sql`select author_id from events where id = ${eventId} limit 1`;
  if (!own[0] || text(own[0].author_id) !== userId) throw new Error('Not your event.');
  // Idempotent: a type without an id reuses the existing row at the same position,
  // so repeated saves / autosaves never create duplicate ticket types.
  const existing = await sql`select id, sort_order from event_ticket_types where event_id = ${eventId} order by sort_order`;
  const bySort = new Map<number, string>();
  for (const r of existing as any[]) bySort.set(Number(r.sort_order), text(r.id));
  for (const [i, t] of types.entries()) {
    const id = t.id || bySort.get(i) || crypto.randomUUID();
    await sql`
      insert into event_ticket_types (id, event_id, name, price_cents, capacity, max_per_buyer, sort_order)
      values (${id}, ${eventId}, ${t.name.slice(0, 80)}, ${num(t.priceCents)}, ${t.capacity ?? null},
        ${t.maxPerBuyer ?? 10}, ${i})
      on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents,
        capacity = excluded.capacity, max_per_buyer = excluded.max_per_buyer, sort_order = excluded.sort_order`;
  }
  const rows = await sql`select * from event_ticket_types where event_id = ${eventId} order by sort_order`;
  return rows;
}

export async function listTicketTypes(eventId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`select * from event_ticket_types where event_id = ${eventId} and enabled = true order by sort_order`;
}

function ticketCode() {
  const a = Math.random().toString(36).slice(2, 6).toUpperCase();
  const b = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LL-${a}${b}`;
}

/** Issue ticket after free reg or verified payment. */
export async function issueTicket(input: {
  eventId: string;
  ticketTypeId?: string;
  name: string;
  email: string;
  phone?: string;
  amountCents?: number;
  paymentRef?: string;
  registrationId?: string;
}) {
  await ensureEventHubFinance();
  const sql = await getSql();
  const id = crypto.randomUUID();
  let code = ticketCode();
  for (let i = 0; i < 5; i++) {
    const clash = await sql`select id from event_tickets where code = ${code} limit 1`;
    if (!clash[0]) break;
    code = ticketCode();
  }
  await sql`
    insert into event_tickets (id, event_id, ticket_type_id, registration_id, code, attendee_name, attendee_email, attendee_phone, amount_cents, payment_ref)
    values (${id}, ${input.eventId}, ${input.ticketTypeId || null}, ${input.registrationId || null},
      ${code}, ${input.name.slice(0, 120)}, ${input.email.slice(0, 200)}, ${(input.phone || '').slice(0, 40)},
      ${num(input.amountCents)}, ${(input.paymentRef || '').slice(0, 120)})`;
  if (input.ticketTypeId) {
    await sql`update event_ticket_types set sold = sold + 1 where id = ${input.ticketTypeId}`;
  }
  // Notify channel (email/SMS hooks — log for delivery workers)
  try {
    await sql`
      insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, net_cents, provider_ref, meta)
      select ${crypto.randomUUID()}, e.author_id, ${input.eventId}, ${id}, 'ticket_issued',
        ${num(input.amountCents)}, ${num(input.amountCents)}, ${(input.paymentRef || '').slice(0, 120)},
        ${JSON.stringify({ email: input.email, phone: input.phone, code })}::jsonb
      from events e where e.id = ${input.eventId}`;
  } catch { /* */ }
  return { id, code };
}

export async function completePaidTicket(input: {
  eventId: string;
  ticketTypeId?: string;
  organizerId: string;
  name: string;
  email: string;
  phone?: string;
  grossCents: number;
  provider: string;
  providerRef: string;
}) {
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
    paymentRef: input.providerRef,
  });
  const sql = await getSql();
  const ledgerId = crypto.randomUUID();
  await sql`
    insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, commission_cents, processing_cents, net_cents, provider, provider_ref, status)
    values (${ledgerId}, ${input.organizerId}, ${input.eventId}, ${ticket.id}, 'sale',
      ${gross}, ${commission}, ${processing}, ${net}, ${input.provider.slice(0, 40)}, ${input.providerRef.slice(0, 120)}, 'posted')`;
  await sql`
    update event_organizers set
      balance_cents = balance_cents + ${net},
      lifetime_gross_cents = lifetime_gross_cents + ${gross},
      updated_at = now()
    where user_id = ${input.organizerId}`;
  return { ticket, net, commission, processing };
}

export async function listOrganizerTickets(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`
    select t.*, e.title as event_title, e.slug as event_slug
    from event_tickets t
    join events e on e.id = t.event_id
    where e.author_id = ${userId}
    order by t.created_at desc limit 200`;
}

export async function listOrganizerLedger(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`select * from event_ledger where organizer_id = ${userId} order by created_at desc limit 100`;
}

export async function listOrganizerWithdrawals(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`select * from event_withdrawals where organizer_id = ${userId} order by created_at desc limit 50`;
}

/** Guard: organizer must be activated before submitting events for review. */
async function assertOrganizerNotBlocked(userId: string) {
  const { assertOrganizerNotBlocked: check } = await import("./eventshub-admin.server");
  await check(userId);
}

export async function assertOrganizerCanSubmit(userId: string) {
  await assertOrganizerNotBlocked(userId);
  const p = await getOrganizerProfile(userId);
  if (p.activationRequired) {
    throw new Error(
      `Activate your EventsHub account first. Activation fee: ${p.currency} ${(p.activationFeeCents / 100).toLocaleString()}. Visible on your dashboard.`,
    );
  }
  return p;
}


// =============================================================================
// Parts A–E Monetization helpers — SECURE (verified payment intent only)
// =============================================================================

/** Server-side ownership: event must belong to the authenticated organizer. */
export async function assertEventOwnedBy(userId: string, eventId: string) {
  const sql = await getSql();
  const rows = await sql`select id, author_id, status from events where id = ${eventId} limit 1`;
  const e = rows[0];
  if (!e) throw new Error("Event not found.");
  if (text(e.author_id) !== userId) throw new Error("You do not own this event.");
  return e;
}

async function postLedger(input: {
  organizerId: string;
  eventId?: string;
  ticketId?: string;
  kind: string;
  gross: number;
  commission?: number;
  processing?: number;
  net?: number;
  provider?: string;
  providerRef?: string;
  meta?: any;
}) {
  const sql = await getSql();
  const id = crypto.randomUUID();
  const commission = input.commission ?? 0;
  const processing = input.processing ?? 0;
  const net = input.net ?? (input.gross - commission - processing);
  if (input.gross !== commission + processing + net) {
    // Allow only exact arithmetic in integer cents
    throw new Error("Ledger amounts do not balance (gross must equal commission + processing + net).");
  }
  const pref = (input.providerRef || "").slice(0, 120);
  try {
    await sql`
      insert into event_ledger (id, organizer_id, event_id, ticket_id, kind, gross_cents, commission_cents, processing_cents, net_cents, provider, provider_ref, status, meta)
      values (${id}, ${input.organizerId}, ${input.eventId || null}, ${input.ticketId || null}, ${input.kind},
        ${input.gross}, ${commission}, ${processing}, ${net},
        ${(input.provider || "mpesa").slice(0, 40)}, ${pref}, 'posted',
        ${JSON.stringify(input.meta || {})}::jsonb)`;
  } catch (err: any) {
    // Unique (kind, provider_ref) — duplicate callback / retry
    const msg = String(err?.message || err);
    if (msg.includes("event_ledger_provider_ref_uidx") || msg.includes("unique") || msg.includes("duplicate")) {
      return { id: "", duplicate: true };
    }
    throw err;
  }
  return { id, duplicate: false };
}

async function creditOrganizer(organizerId: string, netCents: number, grossCents: number) {
  if (netCents <= 0 && grossCents <= 0) return;
  const sql = await getSql();
  await sql`
    update event_organizers set
      balance_cents = balance_cents + ${Math.max(0, netCents)},
      lifetime_gross_cents = lifetime_gross_cents + ${Math.max(0, grossCents)},
      updated_at = now()
    where user_id = ${organizerId}`;
}

/**
 * Create a pending EventsHub payment intent. Client never sets amount/status.
 * featureKey must start with eventshub.
 */
export async function createEventHubPaymentIntent(input: {
  userId: string;
  featureKey: string;
  resourceType: string;
  resourceId: string;
  eventId?: string;
  organizerId?: string;
  amountCents: number;
  phone?: string;
  purpose?: string;
  idempotencyKey?: string;
  expiresMinutes?: number;
}) {
  if (!input.featureKey.startsWith("eventshub")) {
    throw new Error("Invalid EventsHub feature key.");
  }
  if (!Number.isInteger(input.amountCents) || input.amountCents < 0) {
    throw new Error("Invalid amount.");
  }
  const sql = await getSql();
  if (input.idempotencyKey) {
    const existing = await sql`
      select * from stk_payment_intents
      where idempotency_key = ${input.idempotencyKey} and feature_key like 'eventshub%'
      limit 1`;
    if (existing[0]) {
      return mapIntent(existing[0]);
    }
  }
  const id = crypto.randomUUID();
  const expires = new Date(Date.now() + (input.expiresMinutes || 30) * 60_000);
  await sql`
    insert into stk_payment_intents (
      id, user_id, feature_key, ref_id, amount_cents, expected_amount_cents, phone,
      account_ref, description, status, currency, organizer_id, event_id, purpose,
      resource_type, resource_id, expires_at, idempotency_key
    ) values (
      ${id}, ${input.userId}, ${input.featureKey}, ${input.resourceId},
      ${input.amountCents}, ${input.amountCents}, ${(input.phone || "").slice(0, 20)},
      ${("EH" + id.replace(/-/g, "").slice(0, 10)).slice(0, 12)},
      ${(input.purpose || input.featureKey).slice(0, 13)},
      'pending', 'KES', ${(input.organizerId || input.userId).slice(0, 80)},
      ${(input.eventId || "").slice(0, 80)}, ${(input.purpose || "").slice(0, 120)},
      ${input.resourceType.slice(0, 40)}, ${input.resourceId.slice(0, 80)},
      ${expires.toISOString()}, ${(input.idempotencyKey || "").slice(0, 120)}
    )`;
  const rows = await sql`select * from stk_payment_intents where id = ${id} limit 1`;
  return mapIntent(rows[0]);
}

function mapIntent(r: any) {
  return {
    id: text(r.id),
    userId: text(r.user_id),
    featureKey: text(r.feature_key),
    refId: text(r.ref_id),
    amountCents: num(r.amount_cents),
    expectedAmountCents: num(r.expected_amount_cents ?? r.amount_cents),
    phone: text(r.phone),
    status: text(r.status),
    checkoutRequestId: text(r.checkout_request_id),
    merchantRequestId: text(r.merchant_request_id),
    resourceType: text(r.resource_type),
    resourceId: text(r.resource_id),
    eventId: text(r.event_id),
    organizerId: text(r.organizer_id),
    purpose: text(r.purpose),
    currency: text(r.currency) || "KES",
    expiresAt: text(r.expires_at),
  };
}

/** Attach STK checkout IDs after successful stkPush initiation. */
export async function attachEventHubStkCheckout(
  intentId: string,
  userId: string,
  checkoutRequestId: string,
  merchantRequestId: string,
) {
  const sql = await getSql();
  const rows = await sql`
    update stk_payment_intents set
      checkout_request_id = ${checkoutRequestId.slice(0, 120)},
      merchant_request_id = ${merchantRequestId.slice(0, 120)},
      status = 'prompted'
    where id = ${intentId} and user_id = ${userId} and status in ('pending','prompted')
    returning *`;
  if (!rows[0]) throw new Error("Payment intent not found or not updatable.");
  return mapIntent(rows[0]);
}

/**
 * Submit a client-supplied payment reference for staff review only.
 * Does NOT activate features or credit wallets.
 */
export async function submitManualPaymentEvidence(
  userId: string,
  input: {
    resourceType: string;
    resourceId: string;
    eventId?: string;
    amountCents: number;
    submittedRef: string;
  },
) {
  const ref = text(input.submittedRef).trim();
  if (!ref || ref.length < 4) throw new Error("Provide a payment reference for review.");
  if (!Number.isInteger(input.amountCents) || input.amountCents < 0) {
    throw new Error("Invalid amount.");
  }
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into eventshub_manual_payment_reviews (
      id, organizer_id, event_id, resource_type, resource_id, amount_cents, submitted_ref, status
    ) values (
      ${id}, ${userId}, ${input.eventId || null}, ${input.resourceType.slice(0, 40)},
      ${input.resourceId.slice(0, 80)}, ${input.amountCents}, ${ref.slice(0, 120)}, 'pending'
    )`;
  return { id, status: "pending", message: "Submitted for staff verification. Feature remains inactive until verified." };
}

/**
 * Staff-only: verify a manual payment and fulfill the resource.
 * Requires staffUserId role check by the caller.
 */
export async function staffVerifyManualPayment(
  staffUserId: string,
  reviewId: string,
  decision: "verified" | "rejected",
  reason?: string,
) {
  const sql = await getSql();
  // Role check — staff/admin only
  const roles = await sql`
    select role from user_roles where user_id = ${staffUserId}
    union select 'admin' as role from users where id = ${staffUserId} and (is_admin = true or role = 'admin')
  `.catch(async () => {
    // fallback if schema differs
    return sql`select 1 as role from users where id = ${staffUserId} and (is_admin = true or role in ('admin','staff','editor')) limit 1`.catch(() => []);
  });
  if (!roles?.length) {
    // Try site staff table
    const staff = await sql`
      select user_id from staff_members where user_id = ${staffUserId} and active = true limit 1
    `.catch(() => []);
    if (!staff?.length) throw new Error("Unauthorized: staff only.");
  }
  const rows = await sql`
    update eventshub_manual_payment_reviews set
      status = ${decision},
      verifier_user_id = ${staffUserId},
      verified_at = now(),
      reason = ${(reason || "").slice(0, 500)},
      updated_at = now()
    where id = ${reviewId} and status = 'pending'
    returning *`;
  const r = rows[0];
  if (!r) throw new Error("Review not found or already resolved.");
  if (decision === "verified") {
    // Create a synthetic paid intent and fulfill
    const intentId = crypto.randomUUID();
    const fk = `eventshub_${text(r.resource_type)}`;
    await sql`
      insert into stk_payment_intents (
        id, user_id, feature_key, ref_id, amount_cents, expected_amount_cents,
        status, currency, organizer_id, event_id, purpose, resource_type, resource_id,
        mpesa_receipt, paid_at, fulfilled_at
      ) values (
        ${intentId}, ${text(r.organizer_id)}, ${fk.slice(0, 40)}, ${text(r.resource_id)},
        ${num(r.amount_cents)}, ${num(r.amount_cents)},
        'paid', 'KES', ${text(r.organizer_id)}, ${text(r.event_id)},
        'manual_verified', ${text(r.resource_type)}, ${text(r.resource_id)},
        ${text(r.submitted_ref).slice(0, 120)}, now(), null
      )`;
    await fulfillEventHubIntentById(intentId, text(r.submitted_ref), num(r.amount_cents));
  }
  return { id: reviewId, status: decision };
}

/**
 * Core fulfillment after verified STK callback or staff manual verification.
 * Idempotent on intent status paid+fulfilled and on ledger provider_ref uniqueness.
 */
export async function fulfillEventHubIntentById(
  intentId: string,
  mpesaReceipt: string,
  callbackAmountKes: number,
) {
  const sql = await getSql();
  // Claim intent: only transition from prompted/pending/paid(unfulfilled)
  const claimed = await sql`
    update stk_payment_intents set
      status = 'paid',
      paid_at = coalesce(paid_at, now()),
      mpesa_receipt = coalesce(nullif(mpesa_receipt, ''), ${mpesaReceipt.slice(0, 120)}),
      verified_amount_cents = ${Math.round(callbackAmountKes * 100)},
      raw_callback = coalesce(raw_callback, '')
    where id = ${intentId}
      and status in ('prompted', 'pending', 'paid')
      and fulfilled_at is null
    returning *`;
  const intent = claimed[0];
  if (!intent) {
    // Already fulfilled or not found — idempotent success
    const existing = await sql`select status, fulfilled_at from stk_payment_intents where id = ${intentId} limit 1`;
    if (existing[0]?.fulfilled_at) return { ok: true, duplicate: true };
    return { ok: false, reason: "intent_not_claimable" };
  }

  const expectedCents = num(intent.expected_amount_cents ?? intent.amount_cents);
  const gotCents = Math.round(callbackAmountKes * 100);
  // Amount must match exactly in integer cents (callback Amount is KES whole units)
  if (expectedCents > 0 && gotCents !== expectedCents) {
    await sql`
      update stk_payment_intents set status = 'review_required',
        review_reason = ${`amount_mismatch expected_cents=${expectedCents} got_cents=${gotCents}`},
        verified_amount_cents = ${gotCents}
      where id = ${intentId}`;
    return { ok: false, reason: "amount_mismatch", expectedCents, gotCents };
  }

  // Receipt reuse across different intents
  if (mpesaReceipt) {
    const clash = await sql`
      select id from stk_payment_intents
      where mpesa_receipt = ${mpesaReceipt} and id <> ${intentId} and status = 'paid' and fulfilled_at is not null
      limit 1`;
    if (clash[0]) {
      await sql`
        update stk_payment_intents set status = 'review_required',
          review_reason = ${`receipt_reuse ${mpesaReceipt}`}
        where id = ${intentId}`;
      return { ok: false, reason: "receipt_reuse" };
    }
  }

  const featureKey = text(intent.feature_key);
  const resourceType = text(intent.resource_type) || featureKey.replace(/^eventshub_?/, "") || "unknown";
  const resourceId = text(intent.resource_id) || text(intent.ref_id);
  const organizerId = text(intent.organizer_id) || text(intent.user_id);
  const eventId = text(intent.event_id) || undefined;
  const amountCents = expectedCents;
  const providerRef = (mpesaReceipt || text(intent.checkout_request_id) || intentId).slice(0, 120);

  try {
    await applyEventHubFulfillment({
      featureKey,
      resourceType,
      resourceId,
      organizerId,
      eventId,
      amountCents,
      providerRef,
      intentId,
      userId: text(intent.user_id),
    });
    await sql`
      update stk_payment_intents set fulfilled_at = now(), status = 'paid'
      where id = ${intentId} and fulfilled_at is null`;
    return { ok: true, intentId, resourceType, resourceId };
  } catch (err: any) {
    console.error("[eventshub fulfill]", intentId, err);
    await sql`
      update stk_payment_intents set status = 'review_required',
        review_reason = ${String(err?.message || err).slice(0, 500)}
      where id = ${intentId}`;
    return { ok: false, reason: "fulfillment_failed", error: String(err?.message || err).slice(0, 200) };
  }
}

/**
 * Match STK callback by checkout_request_id for EventsHub intents only.
 * Called from stk-callback.ts — does not use fulfillAllRevenueFn.
 */
export async function handleEventHubStkCallback(input: {
  checkoutRequestId: string;
  merchantRequestId?: string;
  resultCode: number;
  amountKes: number;
  mpesaReceipt: string;
  phone?: string;
  raw?: string;
}) {
  const sql = await getSql();
  const checkoutId = text(input.checkoutRequestId);
  if (!checkoutId) return { ok: false, reason: "missing_checkout" };

  const intents = await sql`
    select * from stk_payment_intents
    where checkout_request_id = ${checkoutId}
      and feature_key like 'eventshub%'
    limit 1`;

  // Race: callback before checkout id persisted — try merchant id
  let intent = intents[0];
  if (!intent && input.merchantRequestId) {
    const byMerchant = await sql`
      select * from stk_payment_intents
      where merchant_request_id = ${text(input.merchantRequestId)}
        and feature_key like 'eventshub%'
        and status in ('pending','prompted')
      limit 1`;
    intent = byMerchant[0];
    if (intent && checkoutId) {
      await sql`
        update stk_payment_intents set checkout_request_id = ${checkoutId}
        where id = ${intent.id} and (checkout_request_id = '' or checkout_request_id is null)`;
    }
  }

  if (!intent) return { ok: false, reason: "unknown_checkout" };

  if (input.resultCode !== 0) {
    await sql`
      update stk_payment_intents set status = 'failed',
        raw_callback = ${text(input.raw).slice(0, 4000)}
      where id = ${intent.id} and status in ('pending','prompted')`;
    return { ok: false, reason: "stk_failed", intentId: text(intent.id) };
  }

  // Phone mismatch → review (do not auto-fulfill)
  const expectedPhone = text(intent.phone).replace(/\D/g, "").replace(/^0/, "254");
  const gotPhone = text(input.phone).replace(/\D/g, "").replace(/^0/, "254");
  if (expectedPhone && gotPhone && expectedPhone !== gotPhone) {
    await sql`
      update stk_payment_intents set status = 'review_required',
        review_reason = ${`phone_mismatch expected=${expectedPhone} got=${gotPhone}`},
        raw_callback = ${text(input.raw).slice(0, 4000)}
      where id = ${intent.id}`;
    return { ok: false, reason: "phone_mismatch", intentId: text(intent.id) };
  }

  if (intent.fulfilled_at) return { ok: true, duplicate: true, intentId: text(intent.id) };

  return fulfillEventHubIntentById(text(intent.id), input.mpesaReceipt, input.amountKes);
}

async function applyEventHubFulfillment(ctx: {
  featureKey: string;
  resourceType: string;
  resourceId: string;
  organizerId: string;
  eventId?: string;
  amountCents: number;
  providerRef: string;
  intentId: string;
  userId: string;
}) {
  const sql = await getSql();
  const settings = await getEventHubSettings();
  const rt = ctx.resourceType;
  const kind = rt || ctx.featureKey.replace(/^eventshub_?/, "") || "payment";

  // Platform fee kinds (posting, promotion, qr, subscription, certificate, report, etc.)
  // → platform revenue (ledger net = gross, no organizer credit) unless marketplace sale
  const organizerCreditKinds = new Set([
    "sponsorship", "booth", "exhibitor", "vendor", "photo", "merch", "ticket", "ticket_sale",
  ]);
  const isCredit = organizerCreditKinds.has(rt) || ctx.featureKey.includes("ticket") || ctx.featureKey.includes("booth") || ctx.featureKey.includes("photo") || ctx.featureKey.includes("merch") || ctx.featureKey.includes("sponsorship") || ctx.featureKey.includes("vendor");

  let commission = 0;
  let net = ctx.amountCents;
  if (isCredit) {
    if (rt === "sponsorship" || ctx.featureKey.includes("sponsorship")) {
      commission = Math.round(ctx.amountCents * (settings.sponsorshipCommissionPct / 100));
    } else if (rt === "photo" || ctx.featureKey.includes("photo")) {
      commission = Math.round(ctx.amountCents * (settings.photoSaleCommissionPct / 100));
    } else if (rt === "merch" || ctx.featureKey.includes("merch")) {
      commission = Math.round(ctx.amountCents * (settings.merchCommissionPct / 100));
    } else if (rt === "ticket" || ctx.featureKey.includes("ticket")) {
      commission = Math.round(ctx.amountCents * (settings.ticketCommissionPct / 100));
    } else {
      commission = Math.round(ctx.amountCents * (settings.commissionPct / 100));
    }
    net = ctx.amountCents - commission;
  } else {
    // Platform fee: ledger records platform intake; organizer not credited
    net = ctx.amountCents;
    commission = 0;
  }

  const ledger = await postLedger({
    organizerId: ctx.organizerId,
    eventId: ctx.eventId,
    kind: kind.slice(0, 40),
    gross: ctx.amountCents,
    commission,
    processing: 0,
    net: isCredit ? net : ctx.amountCents,
    provider: "mpesa",
    providerRef: ctx.providerRef,
    meta: { intentId: ctx.intentId, featureKey: ctx.featureKey, resourceType: rt },
  });
  if (ledger.duplicate) return; // already fulfilled financially

  if (isCredit && net > 0) {
    await creditOrganizer(ctx.organizerId, net, ctx.amountCents);
  }

  // Activate resource by type
  if (rt === "posting" || ctx.featureKey.includes("posting")) {
    await sql`update events set posting_fee_paid = true, posting_fee_cents = ${ctx.amountCents}, posting_payment_ref = ${ctx.providerRef} where id = ${ctx.resourceId}`;
  } else if (rt === "promotion" || rt === "featured" || rt === "package" || rt === "banner" || ctx.featureKey.includes("promotion")) {
    await sql`
      update event_promotion_campaigns set status = 'active', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}, updated_at = now()
      where id = ${ctx.resourceId}`;
    const camp = await sql`select event_id, kind from event_promotion_campaigns where id = ${ctx.resourceId} limit 1`;
    if (camp[0]?.kind === "featured") {
      await sql`update events set is_featured = true where id = ${camp[0].event_id}`;
    }
  } else if (rt === "qr" || ctx.featureKey.includes("qr")) {
    await sql`update events set qr_checkin_enabled = true, qr_checkin_fee_paid = true where id = ${ctx.resourceId}`;
  } else if (rt === "management" || ctx.featureKey.includes("management")) {
    await sql`update events set management_service_requested = true, management_service_fee_cents = ${ctx.amountCents} where id = ${ctx.resourceId}`;
  } else if (rt === "subscription" || ctx.featureKey.includes("subscription")) {
    await sql`
      update organizer_subscriptions set status = 'active', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}, updated_at = now()
      where id = ${ctx.resourceId}`;
    const sub = await sql`select plan, ends_at, organizer_id from organizer_subscriptions where id = ${ctx.resourceId} limit 1`;
    if (sub[0]) {
      await sql`
        update event_organizers set subscription_plan = ${text(sub[0].plan)}, subscription_ends_at = ${sub[0].ends_at}, updated_at = now()
        where user_id = ${text(sub[0].organizer_id)}`;
    }
  } else if (rt === "sponsorship" || ctx.featureKey.includes("sponsorship")) {
    await sql`
      update event_sponsorship_deals set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}, updated_at = now()
      where id = ${ctx.resourceId}`;
  } else if (rt === "booth" || rt === "exhibitor" || ctx.featureKey.includes("booth")) {
    await sql`
      update event_exhibitor_bookings set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
    const bk = await sql`select booth_id from event_exhibitor_bookings where id = ${ctx.resourceId} limit 1`;
    if (bk[0]) {
      await sql`
        update event_exhibitor_booths set booked = booked + 1
        where id = ${bk[0].booth_id} and booked < coalesce(capacity, 1)`;
    }
    await sql`
      update event_booth_reservations set status = 'converted'
      where intent_id = ${ctx.intentId} and status = 'held'`;
  } else if (rt === "vendor" || ctx.featureKey.includes("vendor")) {
    await sql`
      update event_vendor_applications set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
  } else if (rt === "lead" || ctx.featureKey.includes("lead")) {
    await sql`
      update event_service_leads set status = 'contacted', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
  } else if (rt === "certificate" || ctx.featureKey.includes("certificate")) {
    await sql`
      update event_certificates set intent_id = ${ctx.intentId}, fee_cents = ${ctx.amountCents}
      where id = ${ctx.resourceId}`;
  } else if (rt === "comms" || ctx.featureKey.includes("comms")) {
    await sql`
      update event_comms_packages set status = 'queued', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
  } else if (rt === "photo" || ctx.featureKey.includes("photo")) {
    await sql`
      update event_photo_sales set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
    const sale = await sql`select listing_id from event_photo_sales where id = ${ctx.resourceId} limit 1`;
    if (sale[0]) {
      await sql`update event_photo_listings set sold_count = sold_count + 1 where id = ${sale[0].listing_id}`;
    }
  } else if (rt === "merch" || ctx.featureKey.includes("merch")) {
    await sql`
      update event_merch_orders set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
    await sql`
      update event_merch_reservations set status = 'converted'
      where intent_id = ${ctx.intentId} and status = 'held'`;
  } else if (rt === "report" || ctx.featureKey.includes("report")) {
    await sql`
      update event_data_reports set status = 'ready', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
  } else if (rt === "media" || ctx.featureKey.includes("media")) {
    await sql`
      update event_media_packages set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
  } else if (rt === "jobfair" || ctx.featureKey.includes("jobfair")) {
    await sql`
      update event_job_fair_listings set status = 'paid', payment_ref = ${ctx.providerRef}, intent_id = ${ctx.intentId}
      where id = ${ctx.resourceId}`;
  } else if (rt === "ticket" || ctx.featureKey.includes("ticket")) {
    await sql`
      update event_ticket_reservations set status = 'converted'
      where intent_id = ${ctx.intentId} and status = 'held'`;
    // Ticket rows should already be created at reservation conversion by purchase flow
  }
}

// ---------------------------------------------------------------------------
// Secure resource creators — always leave pending until fulfillEventHubIntentById
// ---------------------------------------------------------------------------

export async function chargeEventPostingFee(userId: string, eventId: string, _ignored?: string) {
  await assertEventOwnedBy(userId, eventId);
  const settings = await getEventHubSettings();
  const sql = await getSql();
  const published = await sql`select count(*)::int as c from events where author_id = ${userId} and status in ('published','pending')`;
  const count = num(published[0]?.c);
  if (count <= settings.freeListingAllowance) {
    await sql`update events set posting_fee_paid = true, posting_fee_cents = 0 where id = ${eventId} and author_id = ${userId}`;
    return { charged: false, feeCents: 0, status: "free_allowance" };
  }
  const fee = settings.paidPostingFeeCents;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_posting",
    resourceType: "posting",
    resourceId: eventId,
    eventId,
    organizerId: userId,
    amountCents: fee,
    purpose: "Event posting fee",
    idempotencyKey: `posting:${eventId}:${userId}`,
  });
  return { charged: true, feeCents: fee, status: "pending_payment", intent };
}

export async function createPromotionCampaign(
  userId: string,
  input: {
    eventId: string;
    kind: "featured" | "package" | "banner" | "promote";
    budgetCents?: number;
    placement?: string;
    days?: number;
    paymentRef?: string; // treated as manual evidence only
  },
) {
  await assertEventOwnedBy(userId, input.eventId);
  const settings = await getEventHubSettings();
  let fee = settings.featuredFeeCents;
  if (input.kind === "package") fee = Math.max(settings.promotionPackageMinCents, input.budgetCents || 0);
  if (input.kind === "banner" || input.kind === "promote") fee = input.budgetCents || settings.featuredFeeCents;
  if (!Number.isInteger(fee) || fee < 0) throw new Error("Invalid fee.");
  const sql = await getSql();
  const id = crypto.randomUUID();
  const days = Math.max(1, Math.min(90, input.days || 7));
  const starts = new Date();
  const ends = new Date(starts.getTime() + days * 86400000);
  await sql`
    insert into event_promotion_campaigns (id, event_id, organizer_id, kind, budget_cents, fee_cents, status, placement, starts_at, ends_at)
    values (${id}, ${input.eventId}, ${userId}, ${input.kind}, ${fee}, ${fee},
      'pending', ${(input.placement || "featured").slice(0, 40)},
      ${starts.toISOString()}, ${ends.toISOString()})`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_promotion",
    resourceType: "promotion",
    resourceId: id,
    eventId: input.eventId,
    organizerId: userId,
    amountCents: fee,
    purpose: `Promo ${input.kind}`,
    idempotencyKey: `promo:${id}`,
  });
  await sql`update event_promotion_campaigns set intent_id = ${intent.id} where id = ${id}`;
  if (input.paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "promotion",
      resourceId: id,
      eventId: input.eventId,
      amountCents: fee,
      submittedRef: input.paymentRef,
    });
  }
  return { id, feeCents: fee, status: "pending", intent };
}

export async function listPromotionCampaigns(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`select * from event_promotion_campaigns where organizer_id = ${userId} order by created_at desc limit 50`;
}

export async function requestManagementService(userId: string, eventId: string, feeCents: number, paymentRef?: string) {
  await assertEventOwnedBy(userId, eventId);
  const settings = await getEventHubSettings();
  const fee = Math.max(settings.eventManagementMinCents, Math.max(0, feeCents || 0));
  const sql = await getSql();
  await sql`update events set management_service_requested = true, management_service_fee_cents = ${fee} where id = ${eventId} and author_id = ${userId}`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_management",
    resourceType: "management",
    resourceId: eventId,
    eventId,
    organizerId: userId,
    amountCents: fee,
    purpose: "Management service",
  });
  if (paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "management", resourceId: eventId, eventId, amountCents: fee, submittedRef: paymentRef,
    });
  }
  return { feeCents: fee, status: "pending", intent };
}

export async function enableQrCheckin(userId: string, eventId: string, paymentRef?: string) {
  await assertEventOwnedBy(userId, eventId);
  const settings = await getEventHubSettings();
  const fee = settings.qrCheckinFeeCents;
  // Do NOT set qr_checkin_fee_paid or enable paid features until verified
  const sql = await getSql();
  await sql`update events set qr_checkin_enabled = false, qr_checkin_fee_paid = false where id = ${eventId} and author_id = ${userId}`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_qr",
    resourceType: "qr",
    resourceId: eventId,
    eventId,
    organizerId: userId,
    amountCents: fee,
    purpose: "QR check-in",
    idempotencyKey: `qr:${eventId}`,
  });
  if (paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "qr", resourceId: eventId, eventId, amountCents: fee, submittedRef: paymentRef,
    });
  }
  return { feeCents: fee, enabled: false, status: "pending_payment", intent };
}

export async function checkInTicket(code: string, byUserId?: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  const rows = await sql`select * from event_tickets where code = ${code.slice(0, 80)} limit 1`;
  const t = rows[0];
  if (!t) throw new Error("Ticket not found.");
  if (text(t.status) === "refunded" || text(t.status) === "cancelled") throw new Error("Ticket is not valid.");
  if (t.checked_in_at) throw new Error("Already checked in.");
  const updated = await sql`
    update event_tickets set checked_in_at = now(), checked_in_by = ${byUserId || null}, status = 'checked_in'
    where id = ${t.id} and checked_in_at is null
    returning id, attendee_name`;
  if (!updated[0]) throw new Error("Already checked in.");
  return { ok: true, ticketId: text(updated[0].id), attendeeName: text(updated[0].attendee_name) };
}

export async function createSponsorshipOpportunity(userId: string, input: {
  eventId: string; title: string; description?: string; tier?: string; askingCents: number; benefits?: any[];
}) {
  await assertEventOwnedBy(userId, input.eventId);
  if (!input.title?.trim()) throw new Error("Title required.");
  if (!Number.isInteger(input.askingCents) || input.askingCents < 0) throw new Error("Invalid asking amount.");
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_sponsorship_opportunities (id, event_id, organizer_id, title, description, tier, asking_cents, benefits)
    values (${id}, ${input.eventId}, ${userId}, ${input.title.slice(0, 200)}, ${(input.description || "").slice(0, 2000)},
      ${(input.tier || "standard").slice(0, 40)}, ${input.askingCents}, ${JSON.stringify(input.benefits || [])}::jsonb)`;
  return { id };
}

export async function listSponsorshipOpportunities(eventId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`select * from event_sponsorship_opportunities where event_id = ${eventId} order by asking_cents desc`;
}

export async function recordSponsorshipDeal(userId: string, input: {
  eventId: string; opportunityId?: string; sponsorName: string; amountCents: number; paymentRef?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  if (!Number.isInteger(input.amountCents) || input.amountCents < 0) throw new Error("Invalid amount.");
  const settings = await getEventHubSettings();
  const commission = Math.round(input.amountCents * (settings.sponsorshipCommissionPct / 100));
  const sql = await getSql();
  if (input.opportunityId) {
    const opp = await sql`select id from event_sponsorship_opportunities where id = ${input.opportunityId} and event_id = ${input.eventId} and organizer_id = ${userId} limit 1`;
    if (!opp[0]) throw new Error("Opportunity not found for this event.");
  }
  const id = crypto.randomUUID();
  await sql`
    insert into event_sponsorship_deals (id, opportunity_id, event_id, organizer_id, sponsor_name, amount_cents, commission_cents, status)
    values (${id}, ${input.opportunityId || null}, ${input.eventId}, ${userId}, ${input.sponsorName.slice(0, 200)},
      ${input.amountCents}, ${commission}, 'proposed')`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_sponsorship",
    resourceType: "sponsorship",
    resourceId: id,
    eventId: input.eventId,
    organizerId: userId,
    amountCents: input.amountCents,
    purpose: "Sponsorship",
  });
  await sql`update event_sponsorship_deals set intent_id = ${intent.id} where id = ${id}`;
  if (input.paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "sponsorship", resourceId: id, eventId: input.eventId, amountCents: input.amountCents, submittedRef: input.paymentRef,
    });
  }
  return { id, commissionCents: commission, status: "proposed", intent };
}

export async function createExhibitorBooth(userId: string, input: {
  eventId: string; name: string; priceCents: number; capacity?: number; locationLabel?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  if (!Number.isInteger(input.priceCents) || input.priceCents < 0) throw new Error("Invalid price.");
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_exhibitor_booths (id, event_id, organizer_id, name, price_cents, capacity, location_label)
    values (${id}, ${input.eventId}, ${userId}, ${input.name.slice(0, 120)}, ${input.priceCents}, ${Math.max(1, input.capacity || 1)}, ${(input.locationLabel || "").slice(0, 120)})`;
  return { id };
}

export async function listExhibitorBooths(eventId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  return sql`select * from event_exhibitor_booths where event_id = ${eventId} order by created_at`;
}

export async function bookExhibitorBooth(input: {
  boothId: string; businessName: string; contactName?: string; contactEmail?: string; contactPhone?: string; userId?: string; paymentRef?: string;
}) {
  const sql = await getSql();
  const booths = await sql`select * from event_exhibitor_booths where id = ${input.boothId} limit 1`;
  const b = booths[0];
  if (!b) throw new Error("Booth not found.");
  const capacity = num(b.capacity) || 1;
  if (num(b.booked) >= capacity) throw new Error("Booth fully booked.");
  const price = num(b.price_cents);
  const id = crypto.randomUUID();
  // Atomic capacity hold via reservation + conditional booked check at fulfill
  const holdId = crypto.randomUUID();
  const expires = new Date(Date.now() + 30 * 60_000);
  await sql`
    insert into event_booth_reservations (id, booth_id, event_id, business_name, amount_cents, status, expires_at)
    values (${holdId}, ${input.boothId}, ${b.event_id}, ${input.businessName.slice(0, 200)}, ${price}, 'held', ${expires.toISOString()})`;
  await sql`
    insert into event_exhibitor_bookings (id, booth_id, event_id, business_name, contact_name, contact_email, contact_phone, user_id, amount_cents, status)
    values (${id}, ${input.boothId}, ${b.event_id}, ${input.businessName.slice(0, 200)}, ${(input.contactName || "").slice(0, 120)},
      ${(input.contactEmail || "").slice(0, 200)}, ${(input.contactPhone || "").slice(0, 40)}, ${input.userId || null},
      ${price}, 'pending')`;
  const intent = await createEventHubPaymentIntent({
    userId: input.userId || "guest",
    featureKey: "eventshub_booth",
    resourceType: "booth",
    resourceId: id,
    eventId: text(b.event_id),
    organizerId: text(b.organizer_id),
    amountCents: price,
    purpose: "Booth booking",
  });
  await sql`update event_exhibitor_bookings set intent_id = ${intent.id} where id = ${id}`;
  await sql`update event_booth_reservations set intent_id = ${intent.id} where id = ${holdId}`;
  if (input.paymentRef && input.userId) {
    await submitManualPaymentEvidence(input.userId, {
      resourceType: "booth", resourceId: id, eventId: text(b.event_id), amountCents: price, submittedRef: input.paymentRef,
    });
  }
  return { id, amountCents: price, status: "pending", intent };
}

export async function applyAsVendor(input: {
  eventId: string; businessName: string; category?: string; contactName?: string; contactEmail?: string; contactPhone?: string; userId?: string;
}) {
  const settings = await getEventHubSettings();
  const sql = await getSql();
  const ev = await sql`select id, author_id from events where id = ${input.eventId} limit 1`;
  if (!ev[0]) throw new Error("Event not found.");
  const id = crypto.randomUUID();
  await sql`
    insert into event_vendor_applications (id, event_id, organizer_id, business_name, category, contact_name, contact_email, contact_phone, user_id, fee_cents, status)
    values (${id}, ${input.eventId}, ${ev[0].author_id}, ${input.businessName.slice(0, 200)}, ${(input.category || "other").slice(0, 40)},
      ${(input.contactName || "").slice(0, 120)}, ${(input.contactEmail || "").slice(0, 200)}, ${(input.contactPhone || "").slice(0, 40)},
      ${input.userId || null}, ${settings.vendorRegFeeCents}, 'pending')`;
  return { id, feeCents: settings.vendorRegFeeCents, status: "pending" };
}

export async function listVendorApplications(userId: string, eventId?: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  if (eventId) {
    await assertEventOwnedBy(userId, eventId);
    return sql`select * from event_vendor_applications where organizer_id = ${userId} and event_id = ${eventId} order by created_at desc`;
  }
  return sql`select * from event_vendor_applications where organizer_id = ${userId} order by created_at desc limit 100`;
}

/** Approval of application only — does NOT mark payment paid. */
export async function approveVendorApplication(userId: string, applicationId: string, _paymentRef?: string) {
  const sql = await getSql();
  const rows = await sql`select * from event_vendor_applications where id = ${applicationId} and organizer_id = ${userId} limit 1`;
  const a = rows[0];
  if (!a) throw new Error("Application not found.");
  if (text(a.status) === "paid") return { ok: true, status: "paid" };
  await sql`update event_vendor_applications set status = 'approved' where id = ${applicationId} and status = 'pending'`;
  // Create payment intent for the vendor fee (payer is applicant when they have user_id)
  const fee = num(a.fee_cents);
  const payer = text(a.user_id) || userId;
  const intent = await createEventHubPaymentIntent({
    userId: payer,
    featureKey: "eventshub_vendor",
    resourceType: "vendor",
    resourceId: applicationId,
    eventId: text(a.event_id),
    organizerId: userId,
    amountCents: fee,
    purpose: "Vendor registration",
  });
  await sql`update event_vendor_applications set intent_id = ${intent.id} where id = ${applicationId}`;
  return { ok: true, status: "approved", intent };
}

export async function registerServiceProvider(input: {
  userId?: string; displayName: string; category: string; bio?: string; city?: string; phone?: string; email?: string; rateCents?: number;
}) {
  if (!input.displayName?.trim() || !input.category?.trim()) throw new Error("Name and category required.");
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_service_providers (id, user_id, display_name, category, bio, city, phone, email, rate_cents)
    values (${id}, ${input.userId || null}, ${input.displayName.slice(0, 200)}, ${input.category.slice(0, 40)},
      ${(input.bio || "").slice(0, 2000)}, ${(input.city || "").slice(0, 80)}, ${(input.phone || "").slice(0, 40)},
      ${(input.email || "").slice(0, 200)}, ${input.rateCents || 0})`;
  return { id };
}

export async function listServiceProviders(category?: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  if (category) {
    return sql`select * from event_service_providers where active = true and category = ${category} order by verified desc, display_name limit 100`;
  }
  return sql`select * from event_service_providers where active = true order by verified desc, display_name limit 100`;
}

export async function createServiceLead(userId: string, input: { providerId: string; eventId?: string; message?: string; paymentRef?: string }) {
  const settings = await getEventHubSettings();
  const fee = settings.serviceLeadFeeCents;
  const sql = await getSql();
  const prov = await sql`select id from event_service_providers where id = ${input.providerId} and active = true limit 1`;
  if (!prov[0]) throw new Error("Provider not found.");
  if (input.eventId) await assertEventOwnedBy(userId, input.eventId);
  const id = crypto.randomUUID();
  await sql`
    insert into event_service_leads (id, provider_id, event_id, organizer_id, message, fee_cents, status)
    values (${id}, ${input.providerId}, ${input.eventId || null}, ${userId}, ${(input.message || "").slice(0, 2000)},
      ${fee}, 'open')`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_lead",
    resourceType: "lead",
    resourceId: id,
    eventId: input.eventId,
    organizerId: userId,
    amountCents: fee,
    purpose: "Service lead",
  });
  await sql`update event_service_leads set intent_id = ${intent.id} where id = ${id}`;
  if (input.paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "lead", resourceId: id, eventId: input.eventId, amountCents: fee, submittedRef: input.paymentRef,
    });
  }
  return { id, feeCents: fee, status: "open", intent };
}

export async function recordVenueReferral(userId: string, input: {
  eventId?: string; venueName: string; venueContact?: string; city?: string; estimatedValueCents?: number;
}) {
  if (input.eventId) await assertEventOwnedBy(userId, input.eventId);
  const settings = await getEventHubSettings();
  const est = Math.max(0, input.estimatedValueCents || 0);
  const commission = Math.round(est * (settings.venueCommissionPct / 100));
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_venue_referrals (id, organizer_id, event_id, venue_name, venue_contact, city, estimated_value_cents, commission_cents, status)
    values (${id}, ${userId}, ${input.eventId || null}, ${input.venueName.slice(0, 200)}, ${(input.venueContact || "").slice(0, 200)},
      ${(input.city || "").slice(0, 80)}, ${est}, ${commission}, 'referred')`;
  // Commission only credited after verified settled payment / staff reconcile — not here
  return { id, commissionCents: commission, status: "referred" };
}

export async function subscribeOrganizer(userId: string, plan: "professional" | "business", paymentRef?: string, period: "monthly" | "annual" = "monthly") {
  const settings = await getEventHubSettings();
  const price = plan === "business" ? settings.subscriptionBusinessCents : settings.subscriptionProCents;
  const months = period === "annual" ? 12 : 1;
  const total = period === "annual" ? price * 10 : price; // illustrative annual discount
  const sql = await getSql();
  // Prevent duplicate active pending subs with same plan
  const id = crypto.randomUUID();
  const ends = new Date();
  ends.setMonth(ends.getMonth() + months);
  await sql`
    insert into organizer_subscriptions (id, organizer_id, plan, status, price_cents, period, ends_at)
    values (${id}, ${userId}, ${plan}, 'pending', ${total}, ${period}, ${ends.toISOString()})`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_subscription",
    resourceType: "subscription",
    resourceId: id,
    organizerId: userId,
    amountCents: total,
    purpose: `Sub ${plan}`,
    idempotencyKey: `sub:${userId}:${plan}:${period}:${ends.toISOString().slice(0, 7)}`,
  });
  await sql`update organizer_subscriptions set intent_id = ${intent.id} where id = ${id}`;
  if (paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "subscription", resourceId: id, amountCents: total, submittedRef: paymentRef,
    });
  }
  return { id, plan, endsAt: ends.toISOString(), priceCents: total, status: "pending", intent };
}

export async function getOrganizerSubscription(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  const rows = await sql`select * from organizer_subscriptions where organizer_id = ${userId} and status = 'active' order by created_at desc limit 1`;
  return rows[0] || null;
}

export async function issueCertificate(userId: string, input: {
  eventId: string; attendeeName: string; attendeeEmail?: string; registrationId?: string; ticketId?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  if (!input.attendeeName?.trim()) throw new Error("Attendee name required.");
  const settings = await getEventHubSettings();
  const sql = await getSql();
  const id = crypto.randomUUID();
  const code = `CERT-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  // Certificate record created pending fee payment when fee > 0
  const fee = settings.certificateFeeCents;
  await sql`
    insert into event_certificates (id, event_id, organizer_id, attendee_name, attendee_email, registration_id, ticket_id, certificate_code, fee_cents)
    values (${id}, ${input.eventId}, ${userId}, ${input.attendeeName.slice(0, 200)}, ${(input.attendeeEmail || "").slice(0, 200)},
      ${input.registrationId || null}, ${input.ticketId || null}, ${code}, ${fee})`;
  if (fee > 0) {
    const intent = await createEventHubPaymentIntent({
      userId,
      featureKey: "eventshub_certificate",
      resourceType: "certificate",
      resourceId: id,
      eventId: input.eventId,
      organizerId: userId,
      amountCents: fee,
      purpose: "Certificate",
    });
    await sql`update event_certificates set intent_id = ${intent.id} where id = ${id}`;
    return { id, certificateCode: code, feeCents: fee, status: "pending_payment", intent };
  }
  return { id, certificateCode: code, feeCents: 0, status: "issued" };
}

export async function listCertificates(userId: string, eventId?: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  if (eventId) {
    await assertEventOwnedBy(userId, eventId);
    return sql`select * from event_certificates where organizer_id = ${userId} and event_id = ${eventId} order by issued_at desc`;
  }
  return sql`select * from event_certificates where organizer_id = ${userId} order by issued_at desc limit 100`;
}

export async function createInvitation(userId: string, input: {
  eventId: string; guestName?: string; guestEmail?: string; guestPhone?: string; designKey?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  const sql = await getSql();
  // Simple rate limit: max 200 invites per event
  const cnt = await sql`select count(*)::int as c from event_invitations where event_id = ${input.eventId}`;
  if (num(cnt[0]?.c) >= 200) throw new Error("Invitation limit reached for this event.");
  const id = crypto.randomUUID();
  await sql`
    insert into event_invitations (id, event_id, organizer_id, design_key, guest_name, guest_email, guest_phone, sent_at)
    values (${id}, ${input.eventId}, ${userId}, ${(input.designKey || "default").slice(0, 40)}, ${(input.guestName || "").slice(0, 200)},
      ${(input.guestEmail || "").slice(0, 200)}, ${(input.guestPhone || "").slice(0, 40)}, now())`;
  return { id };
}

export async function listInvitations(userId: string, eventId: string) {
  await assertEventOwnedBy(userId, eventId);
  const sql = await getSql();
  return sql`select * from event_invitations where organizer_id = ${userId} and event_id = ${eventId} order by created_at desc`;
}

export async function createCommsPackage(userId: string, input: {
  eventId: string; channel: "sms" | "email" | "push"; recipientCount: number; messageTemplate?: string; unitCostCents?: number; paymentRef?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  const count = Math.max(0, Math.min(50_000, Math.floor(input.recipientCount || 0)));
  const unit = input.unitCostCents ?? (input.channel === "sms" ? 100 : 5);
  const total = unit * count;
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_comms_packages (id, event_id, organizer_id, channel, message_template, recipient_count, unit_cost_cents, total_cents, status)
    values (${id}, ${input.eventId}, ${userId}, ${input.channel}, ${(input.messageTemplate || "").slice(0, 1000)},
      ${count}, ${unit}, ${total}, 'draft')`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_comms",
    resourceType: "comms",
    resourceId: id,
    eventId: input.eventId,
    organizerId: userId,
    amountCents: total,
    purpose: `Comms ${input.channel}`,
  });
  await sql`update event_comms_packages set intent_id = ${intent.id} where id = ${id}`;
  if (input.paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "comms", resourceId: id, eventId: input.eventId, amountCents: total, submittedRef: input.paymentRef,
    });
  }
  return { id, totalCents: total, status: "draft", intent };
}

export async function addPhotoListing(userId: string, input: {
  eventId: string; imageUrl: string; title?: string; priceCents: number; photographerId?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  if (!input.imageUrl?.trim()) throw new Error("Image URL required.");
  if (!Number.isInteger(input.priceCents) || input.priceCents < 0) throw new Error("Invalid price.");
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_photo_listings (id, event_id, organizer_id, photographer_id, title, image_url, price_cents)
    values (${id}, ${input.eventId}, ${userId}, ${input.photographerId || null}, ${(input.title || "").slice(0, 200)},
      ${input.imageUrl.slice(0, 500)}, ${input.priceCents})`;
  return { id };
}

export async function purchasePhoto(input: {
  listingId: string; buyerEmail?: string; buyerUserId?: string; paymentRef?: string;
}) {
  const sql = await getSql();
  const rows = await sql`select * from event_photo_listings where id = ${input.listingId} and active = true limit 1`;
  const l = rows[0];
  if (!l) throw new Error("Photo not found.");
  const amount = num(l.price_cents);
  const id = crypto.randomUUID();
  await sql`
    insert into event_photo_sales (id, listing_id, event_id, buyer_email, buyer_user_id, amount_cents, commission_cents, status)
    values (${id}, ${input.listingId}, ${l.event_id}, ${(input.buyerEmail || "").slice(0, 200)}, ${input.buyerUserId || null},
      ${amount}, 0, 'pending')`;
  const intent = await createEventHubPaymentIntent({
    userId: input.buyerUserId || "guest",
    featureKey: "eventshub_photo",
    resourceType: "photo",
    resourceId: id,
    eventId: text(l.event_id),
    organizerId: text(l.organizer_id),
    amountCents: amount,
    purpose: "Photo purchase",
  });
  await sql`update event_photo_sales set intent_id = ${intent.id} where id = ${id}`;
  return { id, amountCents: amount, status: "pending", intent };
}

export async function addMerchandise(userId: string, input: {
  eventId: string; name: string; description?: string; imageUrl?: string; priceCents: number; stock?: number;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  if (!input.name?.trim()) throw new Error("Name required.");
  if (!Number.isInteger(input.priceCents) || input.priceCents < 0) throw new Error("Invalid price.");
  const stock = Math.max(0, input.stock ?? 0);
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_merchandise (id, event_id, organizer_id, name, description, image_url, price_cents, stock)
    values (${id}, ${input.eventId}, ${userId}, ${input.name.slice(0, 200)}, ${(input.description || "").slice(0, 1000)},
      ${(input.imageUrl || "").slice(0, 500)}, ${input.priceCents}, ${stock})`;
  return { id };
}

export async function purchaseMerchandise(input: {
  merchId: string; quantity: number; buyerName?: string; buyerEmail?: string; buyerUserId?: string; paymentRef?: string;
}) {
  const sql = await getSql();
  const qty = Math.max(1, Math.min(50, Math.floor(input.quantity || 1)));
  // Atomic stock reservation
  const rows = await sql`
    update event_merchandise set stock = stock - ${qty}
    where id = ${input.merchId} and active = true and stock >= ${qty}
    returning *`;
  const m = rows[0];
  if (!m) throw new Error("Item unavailable or insufficient stock.");
  const amount = num(m.price_cents) * qty;
  const id = crypto.randomUUID();
  const holdId = crypto.randomUUID();
  const expires = new Date(Date.now() + 30 * 60_000);
  await sql`
    insert into event_merch_reservations (id, merch_id, event_id, quantity, amount_cents, status, expires_at)
    values (${holdId}, ${input.merchId}, ${m.event_id}, ${qty}, ${amount}, 'held', ${expires.toISOString()})`;
  await sql`
    insert into event_merch_orders (id, merch_id, event_id, buyer_name, buyer_email, quantity, amount_cents, commission_cents, status)
    values (${id}, ${input.merchId}, ${m.event_id}, ${(input.buyerName || "").slice(0, 200)}, ${(input.buyerEmail || "").slice(0, 200)},
      ${qty}, ${amount}, 0, 'pending')`;
  const intent = await createEventHubPaymentIntent({
    userId: input.buyerUserId || "guest",
    featureKey: "eventshub_merch",
    resourceType: "merch",
    resourceId: id,
    eventId: text(m.event_id),
    organizerId: text(m.organizer_id),
    amountCents: amount,
    purpose: "Merchandise",
  });
  await sql`update event_merch_orders set intent_id = ${intent.id} where id = ${id}`;
  await sql`update event_merch_reservations set intent_id = ${intent.id} where id = ${holdId}`;
  return { id, amountCents: amount, status: "pending", intent };
}

/** Release expired merch reservations and restore stock (call from cron/reconcile). */
export async function releaseExpiredMerchReservations() {
  const sql = await getSql();
  const expired = await sql`
    update event_merch_reservations set status = 'expired'
    where status = 'held' and expires_at < now()
    returning merch_id, quantity`;
  for (const r of expired) {
    await sql`update event_merchandise set stock = stock + ${num(r.quantity)} where id = ${r.merch_id}`;
  }
  return { released: expired.length };
}

export async function requestMediaPackage(userId: string, input: {
  eventId: string; packageType: string; title?: string; description?: string; priceCents?: number; paymentRef?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  const price = Math.max(0, input.priceCents || 0);
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_media_packages (id, event_id, organizer_id, package_type, title, description, price_cents, status)
    values (${id}, ${input.eventId}, ${userId}, ${input.packageType.slice(0, 40)}, ${(input.title || "").slice(0, 200)},
      ${(input.description || "").slice(0, 2000)}, ${price}, 'requested')`;
  if (price > 0) {
    const intent = await createEventHubPaymentIntent({
      userId,
      featureKey: "eventshub_media",
      resourceType: "media",
      resourceId: id,
      eventId: input.eventId,
      organizerId: userId,
      amountCents: price,
      purpose: "Media package",
    });
    await sql`update event_media_packages set intent_id = ${intent.id} where id = ${id}`;
    return { id, status: "requested", intent };
  }
  return { id, status: "requested" };
}

export async function requestDataReport(userId: string, input: {
  eventId: string; reportType?: string; paymentRef?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  const settings = await getEventHubSettings();
  // Prefer settings-driven fee; fall back to 50000 cents if not configured
  const fee = num((settings as any).dataReportFeeCents) || 50000;
  const sql = await getSql();
  const regs = await sql`select count(*)::int as c from event_registrations where event_id = ${input.eventId}`;
  const tickets = await sql`select count(*)::int as c, coalesce(sum(amount_cents),0)::int as revenue from event_tickets where event_id = ${input.eventId}`;
  const checked = await sql`select count(*)::int as c from event_tickets where event_id = ${input.eventId} and checked_in_at is not null`;
  const payload = {
    registrations: num(regs[0]?.c),
    ticketsSold: num(tickets[0]?.c),
    grossTicketRevenueCents: num(tickets[0]?.revenue),
    checkedIn: num(checked[0]?.c),
    generatedAt: new Date().toISOString(),
  };
  const id = crypto.randomUUID();
  await sql`
    insert into event_data_reports (id, event_id, organizer_id, report_type, fee_cents, status, payload)
    values (${id}, ${input.eventId}, ${userId}, ${(input.reportType || "attendance").slice(0, 40)}, ${fee},
      'pending', ${JSON.stringify(payload)}::jsonb)`;
  const intent = await createEventHubPaymentIntent({
    userId,
    featureKey: "eventshub_report",
    resourceType: "report",
    resourceId: id,
    eventId: input.eventId,
    organizerId: userId,
    amountCents: fee,
    purpose: "Data report",
  });
  await sql`update event_data_reports set intent_id = ${intent.id} where id = ${id}`;
  if (input.paymentRef) {
    await submitManualPaymentEvidence(userId, {
      resourceType: "report", resourceId: id, eventId: input.eventId, amountCents: fee, submittedRef: input.paymentRef,
    });
  }
  return { id, feeCents: fee, status: "pending", payload, intent };
}

export async function createJobFairListing(userId: string, input: {
  eventId: string; employerName: string; jobTitle?: string; description?: string; boothFeeCents?: number; listingFeeCents?: number; paymentRef?: string;
}) {
  await assertEventOwnedBy(userId, input.eventId);
  const fee = Math.max(0, (input.boothFeeCents || 0) + (input.listingFeeCents || 0));
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into event_job_fair_listings (id, event_id, organizer_id, employer_name, job_title, description, booth_fee_cents, listing_fee_cents, status)
    values (${id}, ${input.eventId}, ${userId}, ${input.employerName.slice(0, 200)}, ${(input.jobTitle || "").slice(0, 200)},
      ${(input.description || "").slice(0, 2000)}, ${input.boothFeeCents || 0}, ${input.listingFeeCents || 0}, 'pending')`;
  if (fee > 0) {
    const intent = await createEventHubPaymentIntent({
      userId,
      featureKey: "eventshub_jobfair",
      resourceType: "jobfair",
      resourceId: id,
      eventId: input.eventId,
      organizerId: userId,
      amountCents: fee,
      purpose: "Job fair listing",
    });
    await sql`update event_job_fair_listings set intent_id = ${intent.id} where id = ${id}`;
    if (input.paymentRef) {
      await submitManualPaymentEvidence(userId, {
        resourceType: "jobfair", resourceId: id, eventId: input.eventId, amountCents: fee, submittedRef: input.paymentRef,
      });
    }
    return { id, feeCents: fee, status: "pending", intent };
  }
  return { id, feeCents: 0, status: "pending" };
}

export async function listOrganizerMarketplace(userId: string) {
  await ensureEventHubFinance();
  const sql = await getSql();
  const [sponsors, booths, vendors, merch, photos, certs] = await Promise.all([
    sql`select * from event_sponsorship_opportunities where organizer_id = ${userId} order by created_at desc limit 20`,
    sql`select * from event_exhibitor_booths where organizer_id = ${userId} order by created_at desc limit 20`,
    sql`select * from event_vendor_applications where organizer_id = ${userId} order by created_at desc limit 20`,
    sql`select * from event_merchandise where organizer_id = ${userId} order by created_at desc limit 20`,
    sql`select * from event_photo_listings where organizer_id = ${userId} order by created_at desc limit 20`,
    sql`select * from event_certificates where organizer_id = ${userId} order by issued_at desc limit 20`,
  ]);
  return { sponsors, booths, vendors, merch, photos, certificates: certs };
}

/** Secure withdrawal: atomic balance reservation. */
export async function requestEventWithdrawal(userId: string, amountCents: number, method: string) {
  await assertOrganizerNotBlocked(userId);
  await ensureEventHubFinance();
  if (!Number.isInteger(amountCents) || amountCents <= 0) throw new Error("Invalid amount.");
  const profile = await getOrganizerProfile(userId);
  const settings = profile.settings;
  if (amountCents < settings.minWithdrawalCents) {
    throw new Error(`Minimum withdrawal is ${settings.currency} ${(settings.minWithdrawalCents / 100).toLocaleString()}`);
  }
  const dest = method === "bank"
    ? `${profile.payoutBankName} ${profile.payoutBankAccount}`.trim()
    : profile.payoutMpesa;
  if (!dest) throw new Error("Add payout details under Payment Settings first.");
  const fee = settings.withdrawalFeeCents;
  const sql = await getSql();
  const id = crypto.randomUUID();
  // Atomic: only succeed if balance sufficient
  const updated = await sql`
    update event_organizers set
      balance_cents = balance_cents - ${amountCents},
      pending_cents = pending_cents + ${amountCents},
      updated_at = now()
    where user_id = ${userId} and balance_cents >= ${amountCents}
    returning balance_cents`;
  if (!updated[0]) throw new Error("Insufficient available balance.");
  await sql`
    insert into event_withdrawals (id, organizer_id, amount_cents, fee_cents, method, destination, status)
    values (${id}, ${userId}, ${amountCents}, ${fee}, ${method.slice(0, 20)}, ${dest.slice(0, 200)}, 'pending')`;
  return { id, status: "pending" };
}

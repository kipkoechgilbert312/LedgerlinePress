/**
 * EventsHub discovery rules: the sections on the events homepage. Pure: no database,
 * no network. The same code ranks the live homepage and the tests.
 *
 * Every label is backed by a measured number that clears a minimum, so a section never
 * claims something the data does not show:
 *  - Most Booked:      highest confirmed tickets sold (not page views).
 *  - Trending:         fastest growth in bookings and engagement over the last 7 days
 *                      compared with the 7 days before (needs real volume).
 *  - Most Viewed:      highest genuine event-page views in 30 days (one per viewer per day,
 *                      counted only after the page was seen; see event_page_views).
 *  - Almost Sold Out:  remaining inventory is genuinely low (a count, not a guess).
 *  - Popular Near You: strong engagement for events in the reader's chosen county.
 *                      Attendee home locations are not recorded, so this is the event's
 *                      location, and the copy says so.
 *  - Editor's Picks:   chosen by administrators; nothing else changes them.
 */

export type EventCandidate = {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  startsAt: string;
  endsAt: string | null;
  city: string;
  locationName: string;
  countySlug: string | null;
  countyName: string | null;
  isOnline: boolean;
  isFree: boolean;
  priceCents: number;
  currency: string;
  /** Event-level capacity; 0 means no event-level limit. */
  capacity: number;
  registrationCount: number;
  /** Confirmed tickets (registered + paid). */
  ticketsTotal: number;
  tickets7: number;
  ticketsPrev7: number;
  tickets30: number;
  /** Genuine views: one per viewer per day, counted after the page was seen. */
  views7: number;
  viewsPrev7: number;
  views30: number;
  isEditorPick: boolean;
  editorOrder: number;
  organizerName: string;
  category: string;
  types: { name: string; capacity: number | null; sold: number; priceCents: number }[];
};

export const RULES = {
  minTicketsForMostBooked: 5,
  minViewsForMostViewed: 10,
  minEngagementForTrending: 10,
  minGrowthRatio: 1.5,
  minEngagementForNearYou: 3,
  lowStockAbsolute: 10,
  lowStockShare: 0.15,
  minCardsPerRail: 2,
  maxCardsPerRail: 8,
} as const;

export type Section = "editorsPicks" | "nearYou" | "trending" | "almostSoldOut" | "mostBooked" | "mostViewed" | "weekend" | "upcoming";

/**
 * "This weekend" in Nairobi time (UTC+3, no daylight saving): Friday 00:00 to Sunday 23:59.
 * On a Saturday or Sunday it is the weekend in progress.
 */
export function weekendWindow(now: number): { from: number; to: number } {
  const nairobi = new Date(now + 3 * 3_600_000);
  const dow = nairobi.getUTCDay(); // 0 Sunday .. 6 Saturday
  const toFriday = dow === 0 ? -2 : dow === 6 ? -1 : (5 - dow + 7) % 7;
  const fridayStartLocal = Date.UTC(nairobi.getUTCFullYear(), nairobi.getUTCMonth(), nairobi.getUTCDate() + toFriday, 0, 0, 0);
  const from = fridayStartLocal - 3 * 3_600_000;
  const to = from + 3 * 86_400_000 - 1;
  return { from, to };
}

/** Availability for one event card: the honest count, not a guess. */
export function availabilityLabel(e: EventCandidate): { label: string; tone: "free" | "available" | "limited" | "sold_out" } {
  if (e.isFree || e.priceCents <= 0) return { label: "Free", tone: "free" };
  const r = remainingOf(e);
  if (r && r.remaining <= 0) return { label: "Sold out", tone: "sold_out" };
  if (r && (r.remaining <= RULES.lowStockAbsolute || r.remaining / r.capacity <= RULES.lowStockShare)) return { label: `Only ${r.remaining} left`, tone: "limited" };
  return { label: "Tickets available", tone: "available" };
}

export type Badge = { kind: Section | "hero"; label: string };
export type Card = { event: EventCandidate; badges: Badge[] };
export type Rail = { key: Section; title: string; blurb: string; cards: Card[] };
export type Discovery = { hero: Card | null; rails: Rail[] };

/** Remaining places, from the event capacity or, when the event has none, its ticket types. Null = not limited. */
export function remainingOf(e: EventCandidate): { remaining: number; capacity: number } | null {
  if (e.capacity > 0) return { remaining: Math.max(0, e.capacity - e.registrationCount), capacity: e.capacity };
  const limited = e.types.filter((t) => t.capacity !== null && t.capacity !== undefined);
  if (limited.length && limited.length === e.types.length) {
    const capacity = limited.reduce((s, t) => s + (t.capacity || 0), 0);
    const sold = limited.reduce((s, t) => s + t.sold, 0);
    return { remaining: Math.max(0, capacity - sold), capacity };
  }
  return null;
}

/** Trending: smoothed growth ratio of engagement (tickets weigh three times a view). */
export function trendingScore(e: EventCandidate): { ratio: number; engagement7: number } {
  const engagement7 = e.tickets7 * 3 + e.views7;
  const previous = e.ticketsPrev7 * 3 + e.viewsPrev7;
  return { ratio: (engagement7 + 5) / (previous + 5), engagement7 };
}

export function formatPrice(e: EventCandidate): string {
  if (e.isFree || e.priceCents <= 0) return "Free";
  return `From ${e.currency || "KES"} ${Math.round(e.priceCents / 100).toLocaleString("en-KE")}`;
}

function byStart(a: EventCandidate, b: EventCandidate) {
  return Date.parse(a.startsAt) - Date.parse(b.startsAt);
}

/** Which events qualify for each section, with the number that qualifies them. Pure. */
export function qualifiers(events: readonly EventCandidate[], counties: readonly string[], now: number = Date.now()) {
  const countySet = new Set(counties);
  const editorsPicks = events.filter((e) => e.isEditorPick).sort((a, b) => a.editorOrder - b.editorOrder || byStart(a, b));
  const nearYou = countySet.size
    ? events
        .filter((e) => e.countySlug && countySet.has(e.countySlug) && e.tickets30 * 3 + e.views30 >= RULES.minEngagementForNearYou)
        .sort((a, b) => (b.tickets30 * 3 + b.views30) - (a.tickets30 * 3 + a.views30) || byStart(a, b))
    : [];
  const trending = events
    .filter((e) => {
      const t = trendingScore(e);
      return t.engagement7 >= RULES.minEngagementForTrending && t.ratio >= RULES.minGrowthRatio && e.tickets7 > 0;
    })
    .sort((a, b) => trendingScore(b).ratio - trendingScore(a).ratio || trendingScore(b).engagement7 - trendingScore(a).engagement7);
  const almostSoldOut = events
    .filter((e) => {
      const r = remainingOf(e);
      if (!r || r.remaining <= 0 || r.capacity <= 0) return false;
      return r.remaining <= RULES.lowStockAbsolute || r.remaining / r.capacity <= RULES.lowStockShare;
    })
    .sort((a, b) => {
      const ra = remainingOf(a)!, rb = remainingOf(b)!;
      return ra.remaining / ra.capacity - rb.remaining / rb.capacity || byStart(a, b);
    });
  const mostBooked = events
    .filter((e) => e.ticketsTotal >= RULES.minTicketsForMostBooked)
    .sort((a, b) => b.ticketsTotal - a.ticketsTotal || byStart(a, b));
  const mostViewed = events
    .filter((e) => e.views30 >= RULES.minViewsForMostViewed)
    .sort((a, b) => b.views30 - a.views30 || byStart(a, b));
  const window = weekendWindow(now);
  const weekend = events
    .filter((e) => {
      const t = Date.parse(e.startsAt);
      return t >= window.from && t <= window.to;
    })
    .sort(byStart);
  const upcoming = [...events].sort(byStart);
  return { editorsPicks, nearYou, trending, almostSoldOut, mostBooked, mostViewed, weekend, upcoming };
}

function labelFor(e: EventCandidate, section: Section, counties: readonly string[]): Badge | null {
  switch (section) {
    case "editorsPicks":
      return { kind: "editorsPicks", label: "Editor's pick" };
    case "nearYou":
      return { kind: "nearYou", label: `Popular in ${e.countyName || "your county"}` };
    case "trending": {
      const pct = Math.min(999, Math.round((trendingScore(e).ratio - 1) * 100));
      return { kind: "trending", label: `Up ${pct}% this week` };
    }
    case "almostSoldOut": {
      const r = remainingOf(e);
      return r && r.remaining > 0 ? { kind: "almostSoldOut", label: `Only ${r.remaining} left` } : null;
    }
    case "mostBooked":
      return { kind: "mostBooked", label: `${e.ticketsTotal.toLocaleString("en-KE")} tickets sold` };
    case "mostViewed":
      return { kind: "mostViewed", label: `${e.views30.toLocaleString("en-KE")} views this month` };
    case "weekend":
      return { kind: "weekend", label: "This weekend" };
    default:
      void counties;
      return null;
  }
}

/**
 * Every label that is true of this event, in priority order. A card shows all of them, so
 * each label is backed by the same rule that qualifies it (the rail it sits in does not
 * decide its labels).
 */
export function badgesFor(e: EventCandidate, q: ReturnType<typeof qualifiers>, counties: readonly string[]): Badge[] {
  const has = (list: EventCandidate[]) => list.some((x) => x.id === e.id);
  const out: Badge[] = [];
  const sections: Section[] = [];
  if (has(q.editorsPicks)) sections.push("editorsPicks");
  if (has(q.nearYou)) sections.push("nearYou");
  if (has(q.trending)) sections.push("trending");
  if (has(q.almostSoldOut)) sections.push("almostSoldOut");
  if (has(q.mostBooked)) sections.push("mostBooked");
  if (has(q.mostViewed)) sections.push("mostViewed");
  if (has(q.weekend)) sections.push("weekend");
  for (const sec of sections) {
    const b = labelFor(e, sec, counties);
    if (b) out.push(b);
  }
  return out;
}

const RAIL_COPY: Record<Section, { title: string; blurb: string }> = {
  editorsPicks: { title: "Editor's picks", blurb: "Chosen by our editors." },
  nearYou: { title: "Popular near you", blurb: "Events in your county with the most bookings and views this month. Based on where the event is, not where attendees live." },
  trending: { title: "Trending now", blurb: "Growing fastest in bookings and views over the last week." },
  almostSoldOut: { title: "Almost sold out", blurb: "Places are running low. Book before they are gone." },
  mostBooked: { title: "Most booked", blurb: "The most tickets sold to confirmed bookings." },
  mostViewed: { title: "Most viewed", blurb: "The most genuine views this month." },
  weekend: { title: "Happening this weekend", blurb: "Events from Friday to Sunday, Nairobi time." },
  upcoming: { title: "Coming up", blurb: "Upcoming events across EventsHub." },
};

/**
 * Builds the homepage: one hero, then rails in priority order. Each event appears in at
 * most one rail (and never as the hero). A rail with fewer than the minimum cards is
 * dropped, so the page never shows an empty or thin section. "Coming up" is the
 * fallback and always shows when there is anything to show.
 */
export function buildDiscovery(events: readonly EventCandidate[], opts: { counties?: readonly string[]; now?: number } = {}): Discovery {
  const counties = opts.counties ?? [];
  const q = qualifiers(events, counties, opts.now ?? Date.now());
  const heroEvent = q.editorsPicks[0] ?? q.trending[0] ?? q.mostBooked[0] ?? q.upcoming[0] ?? null;
  const hero: Card | null = heroEvent ? { event: heroEvent, badges: badgesFor(heroEvent, q, counties) } : null;

  const placed = new Set<string>(heroEvent ? [heroEvent.id] : []);
  const order: Section[] = ["editorsPicks", "nearYou", "trending", "almostSoldOut", "mostBooked", "mostViewed", "weekend", "upcoming"];
  const rails: Rail[] = [];
  for (const key of order) {
    const pool = q[key as keyof typeof q] as EventCandidate[];
    const picked: Card[] = [];
    for (const e of pool) {
      if (placed.has(e.id)) continue;
      placed.add(e.id);
      picked.push({ event: e, badges: badgesFor(e, q, counties) });
      if (picked.length >= RULES.maxCardsPerRail) break;
    }
    const minimum = key === "upcoming" ? 1 : RULES.minCardsPerRail;
    if (picked.length >= minimum) rails.push({ key, title: RAIL_COPY[key].title, blurb: RAIL_COPY[key].blurb, cards: picked });
    else for (const c of picked) placed.delete(c.event.id); // give back events for later rails
  }
  return { hero, rails };
}

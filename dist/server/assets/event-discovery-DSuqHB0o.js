//#region src/lib/news/event-discovery.ts
var RULES = {
	minTicketsForMostBooked: 5,
	minViewsForMostViewed: 10,
	minEngagementForTrending: 10,
	minGrowthRatio: 1.5,
	minEngagementForNearYou: 3,
	lowStockAbsolute: 10,
	lowStockShare: .15,
	minCardsPerRail: 2,
	maxCardsPerRail: 8
};
/**
* "This weekend" in Nairobi time (UTC+3, no daylight saving): Friday 00:00 to Sunday 23:59.
* On a Saturday or Sunday it is the weekend in progress.
*/
function weekendWindow(now) {
	const nairobi = new Date(now + 108e5);
	const dow = nairobi.getUTCDay();
	const toFriday = dow === 0 ? -2 : dow === 6 ? -1 : (5 - dow + 7) % 7;
	const from = Date.UTC(nairobi.getUTCFullYear(), nairobi.getUTCMonth(), nairobi.getUTCDate() + toFriday, 0, 0, 0) - 108e5;
	return {
		from,
		to: from + 2592e5 - 1
	};
}
/** Availability for one event card: the honest count, not a guess. */
function availabilityLabel(e) {
	if (e.isFree || e.priceCents <= 0) return {
		label: "Free",
		tone: "free"
	};
	const r = remainingOf(e);
	if (r && r.remaining <= 0) return {
		label: "Sold out",
		tone: "sold_out"
	};
	if (r && (r.remaining <= RULES.lowStockAbsolute || r.remaining / r.capacity <= RULES.lowStockShare)) return {
		label: `Only ${r.remaining} left`,
		tone: "limited"
	};
	return {
		label: "Tickets available",
		tone: "available"
	};
}
/** Remaining places, from the event capacity or, when the event has none, its ticket types. Null = not limited. */
function remainingOf(e) {
	if (e.capacity > 0) return {
		remaining: Math.max(0, e.capacity - e.registrationCount),
		capacity: e.capacity
	};
	const limited = e.types.filter((t) => t.capacity !== null && t.capacity !== void 0);
	if (limited.length && limited.length === e.types.length) {
		const capacity = limited.reduce((s, t) => s + (t.capacity || 0), 0);
		const sold = limited.reduce((s, t) => s + t.sold, 0);
		return {
			remaining: Math.max(0, capacity - sold),
			capacity
		};
	}
	return null;
}
/** Trending: smoothed growth ratio of engagement (tickets weigh three times a view). */
function trendingScore(e) {
	const engagement7 = e.tickets7 * 3 + e.views7;
	const previous = e.ticketsPrev7 * 3 + e.viewsPrev7;
	return {
		ratio: (engagement7 + 5) / (previous + 5),
		engagement7
	};
}
function formatPrice(e) {
	if (e.isFree || e.priceCents <= 0) return "Free";
	return `From ${e.currency || "KES"} ${Math.round(e.priceCents / 100).toLocaleString("en-KE")}`;
}
function byStart(a, b) {
	return Date.parse(a.startsAt) - Date.parse(b.startsAt);
}
/** Which events qualify for each section, with the number that qualifies them. Pure. */
function qualifiers(events, counties, now = Date.now()) {
	const countySet = new Set(counties);
	const editorsPicks = events.filter((e) => e.isEditorPick).sort((a, b) => a.editorOrder - b.editorOrder || byStart(a, b));
	const nearYou = countySet.size ? events.filter((e) => e.countySlug && countySet.has(e.countySlug) && e.tickets30 * 3 + e.views30 >= RULES.minEngagementForNearYou).sort((a, b) => b.tickets30 * 3 + b.views30 - (a.tickets30 * 3 + a.views30) || byStart(a, b)) : [];
	const trending = events.filter((e) => {
		const t = trendingScore(e);
		return t.engagement7 >= RULES.minEngagementForTrending && t.ratio >= RULES.minGrowthRatio && e.tickets7 > 0;
	}).sort((a, b) => trendingScore(b).ratio - trendingScore(a).ratio || trendingScore(b).engagement7 - trendingScore(a).engagement7);
	const almostSoldOut = events.filter((e) => {
		const r = remainingOf(e);
		if (!r || r.remaining <= 0 || r.capacity <= 0) return false;
		return r.remaining <= RULES.lowStockAbsolute || r.remaining / r.capacity <= RULES.lowStockShare;
	}).sort((a, b) => {
		const ra = remainingOf(a), rb = remainingOf(b);
		return ra.remaining / ra.capacity - rb.remaining / rb.capacity || byStart(a, b);
	});
	const mostBooked = events.filter((e) => e.ticketsTotal >= RULES.minTicketsForMostBooked).sort((a, b) => b.ticketsTotal - a.ticketsTotal || byStart(a, b));
	const mostViewed = events.filter((e) => e.views30 >= RULES.minViewsForMostViewed).sort((a, b) => b.views30 - a.views30 || byStart(a, b));
	const window = weekendWindow(now);
	return {
		editorsPicks,
		nearYou,
		trending,
		almostSoldOut,
		mostBooked,
		mostViewed,
		weekend: events.filter((e) => {
			const t = Date.parse(e.startsAt);
			return t >= window.from && t <= window.to;
		}).sort(byStart),
		upcoming: [...events].sort(byStart)
	};
}
function labelFor(e, section, counties) {
	switch (section) {
		case "editorsPicks": return {
			kind: "editorsPicks",
			label: "Editor's pick"
		};
		case "nearYou": return {
			kind: "nearYou",
			label: `Popular in ${e.countyName || "your county"}`
		};
		case "trending": return {
			kind: "trending",
			label: `Up ${Math.min(999, Math.round((trendingScore(e).ratio - 1) * 100))}% this week`
		};
		case "almostSoldOut": {
			const r = remainingOf(e);
			return r && r.remaining > 0 ? {
				kind: "almostSoldOut",
				label: `Only ${r.remaining} left`
			} : null;
		}
		case "mostBooked": return {
			kind: "mostBooked",
			label: `${e.ticketsTotal.toLocaleString("en-KE")} tickets sold`
		};
		case "mostViewed": return {
			kind: "mostViewed",
			label: `${e.views30.toLocaleString("en-KE")} views this month`
		};
		case "weekend": return {
			kind: "weekend",
			label: "This weekend"
		};
		default: return null;
	}
}
/**
* Every label that is true of this event, in priority order. A card shows all of them, so
* each label is backed by the same rule that qualifies it (the rail it sits in does not
* decide its labels).
*/
function badgesFor(e, q, counties) {
	const has = (list) => list.some((x) => x.id === e.id);
	const out = [];
	const sections = [];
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
var RAIL_COPY = {
	editorsPicks: {
		title: "Editor's picks",
		blurb: "Chosen by our editors."
	},
	nearYou: {
		title: "Popular near you",
		blurb: "Events in your county with the most bookings and views this month. Based on where the event is, not where attendees live."
	},
	trending: {
		title: "Trending now",
		blurb: "Growing fastest in bookings and views over the last week."
	},
	almostSoldOut: {
		title: "Almost sold out",
		blurb: "Places are running low. Book before they are gone."
	},
	mostBooked: {
		title: "Most booked",
		blurb: "The most tickets sold to confirmed bookings."
	},
	mostViewed: {
		title: "Most viewed",
		blurb: "The most genuine views this month."
	},
	weekend: {
		title: "Happening this weekend",
		blurb: "Events from Friday to Sunday, Nairobi time."
	},
	upcoming: {
		title: "Coming up",
		blurb: "Upcoming events across EventsHub."
	}
};
/**
* Builds the homepage: one hero, then rails in priority order. Each event appears in at
* most one rail (and never as the hero). A rail with fewer than the minimum cards is
* dropped, so the page never shows an empty or thin section. "Coming up" is the
* fallback and always shows when there is anything to show.
*/
function buildDiscovery(events, opts = {}) {
	const counties = opts.counties ?? [];
	const q = qualifiers(events, counties, opts.now ?? Date.now());
	const heroEvent = q.editorsPicks[0] ?? q.trending[0] ?? q.mostBooked[0] ?? q.upcoming[0] ?? null;
	const hero = heroEvent ? {
		event: heroEvent,
		badges: badgesFor(heroEvent, q, counties)
	} : null;
	const placed = new Set(heroEvent ? [heroEvent.id] : []);
	const order = [
		"editorsPicks",
		"nearYou",
		"trending",
		"almostSoldOut",
		"mostBooked",
		"mostViewed",
		"weekend",
		"upcoming"
	];
	const rails = [];
	for (const key of order) {
		const pool = q[key];
		const picked = [];
		for (const e of pool) {
			if (placed.has(e.id)) continue;
			placed.add(e.id);
			picked.push({
				event: e,
				badges: badgesFor(e, q, counties)
			});
			if (picked.length >= RULES.maxCardsPerRail) break;
		}
		const minimum = key === "upcoming" ? 1 : RULES.minCardsPerRail;
		if (picked.length >= minimum) rails.push({
			key,
			title: RAIL_COPY[key].title,
			blurb: RAIL_COPY[key].blurb,
			cards: picked
		});
		else for (const c of picked) placed.delete(c.event.id);
	}
	return {
		hero,
		rails
	};
}
//#endregion
export { buildDiscovery as n, formatPrice as r, availabilityLabel as t };

//# sourceMappingURL=event-discovery-DSuqHB0o.js.map
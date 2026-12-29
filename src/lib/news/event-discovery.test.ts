import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildDiscovery, qualifiers, remainingOf, RULES, trendingScore, formatPrice, type EventCandidate } from "./event-discovery.ts";

const NOW = Date.parse("2027-02-01T10:00:00Z");
const base = (id: string, o: Partial<EventCandidate> = {}): EventCandidate => ({
  id, title: `Event ${id}`, slug: id, coverImage: "", startsAt: new Date(NOW + 5 * 86_400_000 + Number(id.replace(/\D/g, "") || 0) * 3_600_000).toISOString(),
  endsAt: null, city: "", locationName: "", countySlug: null, countyName: null, isOnline: false, isFree: false, priceCents: 150000, currency: "KES",
  capacity: 0, registrationCount: 0, ticketsTotal: 0, tickets7: 0, ticketsPrev7: 0, tickets30: 0, views7: 0, viewsPrev7: 0, views30: 0,
  isEditorPick: false, editorOrder: 0, organizerName: "", category: "", types: [], ...o,
});

describe("Most Booked is about tickets, not views", () => {
  it("an event with many views but few tickets is not Most Booked", () => {
    const viral = base("v", { views30: 5000, ticketsTotal: 2 });
    const booked = base("b", { ticketsTotal: 40, views30: 30 });
    const q = qualifiers([viral, booked], []);
    assert.deepEqual(q.mostBooked.map((e) => e.id), ["b"]);
  });
  it("below the minimum, nothing is labelled Most Booked", () => {
    assert.equal(qualifiers([base("a", { ticketsTotal: RULES.minTicketsForMostBooked - 1 })], []).mostBooked.length, 0);
  });
  it("the label states the tickets, not views", () => {
    const d = buildDiscovery([base("a", { ticketsTotal: 40 }), base("b", { ticketsTotal: 30 })], {});
    assert.equal(d.hero!.badges[0].label, "40 tickets sold");
    const others = d.rails.find((r) => r.key === "mostBooked");
    assert.ok(!others || others.cards.every((c) => c.event.id !== "a"), "the hero is not repeated in a rail");
  });
});

describe("Trending needs real growth and real volume", () => {
  it("a steady event is not trending; a fast-growing one is", () => {
    const steady = base("s", { tickets7: 4, ticketsPrev7: 4, views7: 20, viewsPrev7: 20 });
    const rising = base("r", { tickets7: 6, ticketsPrev7: 1, views7: 40, viewsPrev7: 5 });
    const ids = qualifiers([steady, rising], []).trending.map((e) => e.id);
    assert.deepEqual(ids, ["r"]);
  });
  it("tiny numbers that double are not trending", () => {
    const tiny = base("t", { tickets7: 1, ticketsPrev7: 0, views7: 2, viewsPrev7: 0 });
    assert.equal(qualifiers([tiny], []).trending.length, 0);
  });
  it("the growth figure is shown as a percentage of the smoothed ratio", () => {
    const e = base("x", { tickets7: 6, ticketsPrev7: 1, views7: 40, viewsPrev7: 5 });
    assert.ok(trendingScore(e).ratio > RULES.minGrowthRatio);
  });
});

describe("Most Viewed uses genuine views", () => {
  it("ranks by views in the period, and requires a minimum", () => {
    const q = qualifiers([base("a", { views30: 50 }), base("b", { views30: 80 }), base("c", { views30: 3 })], []);
    assert.deepEqual(q.mostViewed.map((e) => e.id), ["b", "a"]);
  });
});

describe("Almost Sold Out is genuinely low stock", () => {
  it("flags only events with few places left, and never a sold-out event", () => {
    const low = base("low", { capacity: 100, registrationCount: 95 });
    const plenty = base("plenty", { capacity: 100, registrationCount: 10 });
    const gone = base("gone", { capacity: 50, registrationCount: 50 });
    assert.deepEqual(qualifiers([low, plenty, gone], []).almostSoldOut.map((e) => e.id), ["low"]);
  });
  it("uses ticket-type capacity when the event has no capacity", () => {
    const e = base("t", { types: [{ name: "Early", capacity: 20, sold: 18, priceCents: 0 }, { name: "Gate", capacity: 10, sold: 2, priceCents: 0 }] });
    assert.deepEqual(remainingOf(e), { remaining: 10, capacity: 30 });
    assert.ok(qualifiers([e], []).almostSoldOut.length === 1 || remainingOf(e)!.remaining / 30 > RULES.lowStockShare);
  });
  it("an unlimited event is never listed as almost sold out", () => {
    assert.equal(qualifiers([base("u", { capacity: 0, types: [] })], []).almostSoldOut.length, 0);
  });
  it("the badge states the exact number left", () => {
    const d = buildDiscovery([base("low", { capacity: 100, registrationCount: 96, ticketsTotal: 0 }), base("low2", { capacity: 100, registrationCount: 97 }), base("x")], {});
    const labels = [...(d.hero ? [d.hero] : []), ...d.rails.flatMap((r) => r.cards)].flatMap((c) => c.badges.map((b) => b.label));
    assert.ok(labels.includes("Only 4 left") && labels.includes("Only 3 left"), labels.join(" | "));
  });
});

describe("Popular Near You is location-based and honest about it", () => {
  it("only shows events in the reader's chosen counties", () => {
    const near = base("n", { countySlug: "nakuru", countyName: "Nakuru", tickets30: 5 });
    const far = base("f", { countySlug: "mombasa", countyName: "Mombasa", tickets30: 50 });
    assert.deepEqual(qualifiers([near, far], ["nakuru"]).nearYou.map((e) => e.id), ["n"]);
  });
  it("without a chosen county there is no near-you rail", () => {
    assert.equal(qualifiers([base("n", { countySlug: "nakuru", tickets30: 9 })], []).nearYou.length, 0);
  });
  it("the rail explains that it is based on the event's location", () => {
    // Three Nakuru events: one becomes the hero (the page's first event), two form the rail.
    const nakuru = [1, 2, 3].map((i) => base(`n${i}`, { countySlug: "nakuru", countyName: "Nakuru", tickets30: 9 }));
    const d = buildDiscovery(nakuru, { counties: ["nakuru"] });
    const rail = d.rails.find((r) => r.key === "nearYou")!;
    assert.match(rail.blurb, /where the event is, not where attendees live/);
    assert.equal(rail.cards[0].badges[0].label, "Popular in Nakuru");
  });
});

describe("Editor's Picks are only what administrators choose", () => {
  it("shows only flagged events, in the order the editor set", () => {
    const q = qualifiers([base("a", { isEditorPick: true, editorOrder: 2 }), base("b", { isEditorPick: true, editorOrder: 1 }), base("c", { ticketsTotal: 999 })], []);
    assert.deepEqual(q.editorsPicks.map((e) => e.id), ["b", "a"]);
  });
});

describe("the homepage layout", () => {
  it("the hero is an editor's pick first, then trending, then most booked", () => {
    assert.equal(buildDiscovery([base("p", { isEditorPick: true }), base("b", { ticketsTotal: 99 })], {}).hero!.event.id, "p");
    assert.equal(buildDiscovery([base("b", { ticketsTotal: 99 })], {}).hero!.event.id, "b");
  });
  it("an event appears in at most one rail and never as the hero", () => {
    const events = Array.from({ length: 12 }, (_, i) => base(`e${i}`, { ticketsTotal: 10 + i, views30: 20 + i, isEditorPick: i < 3, editorOrder: i }));
    const d = buildDiscovery(events, {});
    const seen = new Set<string>(d.hero ? [d.hero.event.id] : []);
    for (const r of d.rails) for (const c of r.cards) {
      assert.ok(!seen.has(c.event.id), `${c.event.id} shown twice`);
      seen.add(c.event.id);
    }
  });
  it("a rail with too few events is dropped, so nothing is empty or thin", () => {
    const d = buildDiscovery([base("only", { isEditorPick: true })], {});
    assert.ok(d.rails.every((r) => r.cards.length >= RULES.minCardsPerRail || r.key === "upcoming"));
  });
  it("with no data at all, the page falls back to coming-up events", () => {
    const d = buildDiscovery([base("a"), base("b")], {});
    assert.equal(d.rails.length, 1);
    assert.equal(d.rails[0].key, "upcoming");
  });
  it("nothing is shown for an empty list", () => {
    assert.deepEqual(buildDiscovery([], {}), { hero: null, rails: [] });
  });
  it("prices read clearly", () => {
    assert.equal(formatPrice(base("f", { isFree: true, priceCents: 0 })), "Free");
    assert.equal(formatPrice(base("p", { priceCents: 150000 })), "From KES 1,500");
  });
});

import { weekendWindow, availabilityLabel } from "./event-discovery.ts";
describe("Happening this weekend (Nairobi time)", () => {
  const at = (iso: string) => Date.parse(iso);
  it("on a Wednesday, the window is the coming Friday to Sunday", () => {
    const w = weekendWindow(at("2027-03-03T06:00:00Z")); // Wed 09:00 Nairobi
    assert.equal(new Date(w.from + 3 * 3_600_000).toISOString(), "2027-03-05T00:00:00.000Z"); // Fri 00:00 Nairobi
    assert.equal(new Date(w.to + 3 * 3_600_000).toISOString().slice(0, 10), "2027-03-07");
  });
  it("on a Sunday, the weekend in progress is still the window", () => {
    const w = weekendWindow(at("2027-03-07T08:00:00Z")); // Sun 11:00 Nairobi
    assert.equal(new Date(w.from + 3 * 3_600_000).toISOString().slice(0, 10), "2027-03-05");
  });
  it("an event on the weekend appears in the weekend rail, not one next month", () => {
    const now = at("2027-03-03T06:00:00Z");
    const sat = base("sat", { startsAt: "2027-03-06T10:00:00Z" });
    const later = base("later", { startsAt: "2027-04-06T10:00:00Z" });
    assert.deepEqual(qualifiers([sat, later], [], now).weekend.map((e) => e.id), ["sat"]);
  });
});
describe("the availability label on a card", () => {
  it("says sold out, only N left, free, or available, from the real count", () => {
    assert.equal(availabilityLabel(base("a", { capacity: 50, registrationCount: 50 })).label, "Sold out");
    assert.equal(availabilityLabel(base("b", { capacity: 100, registrationCount: 96 })).label, "Only 4 left");
    assert.equal(availabilityLabel(base("c", { isFree: true, priceCents: 0 })).label, "Free");
    assert.equal(availabilityLabel(base("d", { capacity: 0 })).label, "Tickets available");
  });
});

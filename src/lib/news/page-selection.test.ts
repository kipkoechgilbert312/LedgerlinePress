import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_RANK_PREFS } from "./home-rank.ts";
import { computeCentre, mostReadBand, scoreStory, type SelStory } from "./page-selection.ts";

const NOW = Date.parse("2026-12-28T09:00:00Z");
const story = (id: string, o: Partial<SelStory> = {}): SelStory => ({ id, category: "news", publishedOn: new Date(NOW - Number(id.slice(1)) * 3_600_000).toISOString(), views: 0, ...o });
// 30 stories: enough fresh stories left for the numbers band after the lead, mosaic and must-reads.
const unique = Array.from({ length: 30 }, (_, i) => story(`s${i}`, { views: i >= 10 ? (30 - i) * 100 : 0 }));

describe("shared page selection", () => {
  it("scores engagement exactly as the page has always done", () => {
    assert.equal(scoreStory({ id: "x", views: 10, likes: 2, shares: 1, comments: 1 }), 10 + 6 + 5 + 4);
  });
  it("the lead and mosaic are never repeated in the numbers band", () => {
    const c = computeCentre(unique, EMPTY_RANK_PREFS, new Set(), [], NOW);
    const numbers = mostReadBand(unique, c.centre);
    assert.ok(!numbers.some((s) => c.centre.has(s.id)));
  });
  it("the numbers band orders by views, highest first, among the stories not above it", () => {
    const c = computeCentre(unique, EMPTY_RANK_PREFS, new Set(), [], NOW);
    const numbers = mostReadBand(unique, c.centre);
    const scores = numbers.map(scoreStory);
    assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  });
  it("reports the lead, mosaic and must-reads as the page chooses them", () => {
    const c = computeCentre(unique, EMPTY_RANK_PREFS, new Set(), [], NOW);
    assert.equal(c.lead?.id, "s0");
    assert.deepEqual(c.sideStack.map((s) => s.id), ["s1", "s2", "s3", "s4"]);
    assert.equal(c.mustReads.length, 6);
    assert.ok(!c.mustReads.some((s) => ["s0", "s1", "s2", "s3", "s4"].includes(s.id)));
  });
  it("when too few fresh stories remain, the band falls back and the repeat is visible to the diagnostics", () => {
    const small = unique.slice(0, 8);
    const c = computeCentre(small, EMPTY_RANK_PREFS, new Set(), [], NOW);
    const numbers = mostReadBand(small, c.centre);
    assert.equal(numbers.length, 4, "the band is never blank");
    assert.ok(numbers.some((s) => c.centre.has(s.id)), "the repeat happens only in this small-pool case");
  });
  it("a hidden story never reaches the must-reads", () => {
    const c = computeCentre(unique, EMPTY_RANK_PREFS, new Set(), ["s5"], NOW);
    assert.ok(!c.mustReads.some((s) => s.id === "s5"));
  });
});

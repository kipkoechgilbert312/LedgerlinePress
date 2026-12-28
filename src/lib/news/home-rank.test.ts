import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_RANK_PREFS, excludeHidden, freshnessScore, pickForBlock, popularityScore, rankItems, reasonFor, scoreItem, type RankItem, type RankPrefs } from "./home-rank.ts";

const NOW = Date.parse("2026-12-27T12:00:00Z");
const hoursAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const prefs = (p: Partial<RankPrefs> = {}): RankPrefs => ({ ...EMPTY_RANK_PREFS, ...p });

describe("freshness", () => {
  it("is 1 for now and halves every 48 hours", () => {
    assert.equal(freshnessScore(hoursAgo(0), NOW), 1);
    assert.ok(Math.abs(freshnessScore(hoursAgo(48), NOW) - 0.5) < 1e-9);
  });
  it("gives unknown dates a low neutral score", () => {
    assert.equal(freshnessScore(null, NOW), 0.25);
  });
});

describe("scoring", () => {
  it("gives a followed topic more weight than an unfollowed one", () => {
    const p = prefs({ topics: ["business"] });
    const followed: RankItem = { id: "a", category: "business", publishedAt: hoursAgo(5) };
    const other: RankItem = { id: "b", category: "sport", publishedAt: hoursAgo(5) };
    assert.ok(scoreItem(followed, p, NOW) > scoreItem(other, p, NOW));
  });
  it("latest balance rewards freshness more than interests balance does", () => {
    const fresh: RankItem = { id: "f", category: "sport", publishedAt: hoursAgo(1) };
    const old: RankItem = { id: "o", category: "business", publishedAt: hoursAgo(200) };
    const latest = prefs({ topics: ["business"], feedBalance: "latest" });
    const interests = prefs({ topics: ["business"], feedBalance: "interests" });
    const gapLatest = scoreItem(fresh, latest, NOW) - scoreItem(old, latest, NOW);
    const gapInterests = scoreItem(fresh, interests, NOW) - scoreItem(old, interests, NOW);
    assert.ok(gapLatest > gapInterests);
  });
});

describe("rankItems", () => {
  it("keeps breaking news above every weighted item", () => {
    const items: RankItem[] = [
      { id: "x", category: "business", publishedAt: hoursAgo(1) },
      { id: "brk", category: "sport", publishedAt: hoursAgo(500), breaking: true },
    ];
    const ranked = rankItems(items, prefs({ topics: ["business"] }), NOW);
    assert.equal(ranked[0].item.id, "brk");
  });
  it("drops duplicate ids and never mutates its input", () => {
    const items: RankItem[] = [{ id: "a" }, { id: "a" }, { id: "b" }];
    const copy = JSON.stringify(items);
    const ranked = rankItems(items, EMPTY_RANK_PREFS, NOW);
    assert.equal(ranked.length, 2);
    assert.equal(JSON.stringify(items), copy);
  });
  it("returns an empty list for no input", () => {
    assert.deepEqual(rankItems([], EMPTY_RANK_PREFS, NOW), []);
  });
});

describe("pickForBlock", () => {
  it("never repeats an id already used on the page", () => {
    const items: RankItem[] = [{ id: "1", category: "a" }, { id: "2", category: "b" }, { id: "3", category: "c" }];
    const ranked = rankItems(items, EMPTY_RANK_PREFS, NOW);
    const used = new Set(["1"]);
    const picked = pickForBlock(ranked, { count: 3, used });
    assert.ok(!picked.some((p) => p.id === "1"));
    assert.ok(used.has("2") && used.has("3"));
  });
  it("applies the per-category cap while enough variety exists", () => {
    const items: RankItem[] = [
      { id: "1", category: "sport" },
      { id: "2", category: "sport" },
      { id: "3", category: "sport" },
      { id: "4", category: "business" },
    ];
    const ranked = rankItems(items, EMPTY_RANK_PREFS, NOW);
    const picked = pickForBlock(ranked, { count: 3, used: new Set(), maxPerCategory: 2 });
    assert.equal(picked.filter((p) => p.category === "sport").length, 2);
    assert.ok(picked.some((p) => p.category === "business"));
  });
  it("relaxes the caps rather than leaving a block short", () => {
    const items: RankItem[] = [{ id: "1", category: "sport" }, { id: "2", category: "sport" }, { id: "3", category: "sport" }];
    const ranked = rankItems(items, EMPTY_RANK_PREFS, NOW);
    const picked = pickForBlock(ranked, { count: 3, used: new Set(), maxPerCategory: 1 });
    assert.equal(picked.length, 3);
  });
});

describe("reasonFor", () => {
  it("explains a followed topic", () => {
    assert.equal(reasonFor({ id: "a", category: "Business" }, prefs({ topics: ["Business"] })), "Because you follow Business");
  });
  it("returns null for breaking news so it is never framed as a personal pick", () => {
    assert.equal(reasonFor({ id: "a", category: "Business", breaking: true }, prefs({ topics: ["Business"] })), null);
  });
  it("returns null when nothing in the reader's data explains the item", () => {
    assert.equal(reasonFor({ id: "a", category: "sport" }, EMPTY_RANK_PREFS), null);
  });
});

describe("excludeHidden", () => {
  it("removes stories the reader hid", () => {
    const ranked = rankItems([{ id: "a" }, { id: "b" }], EMPTY_RANK_PREFS, NOW);
    assert.deepEqual(excludeHidden(ranked, ["a"]).map((r) => r.item.id), ["b"]);
  });
  it("never removes breaking news, even when hidden", () => {
    const ranked = rankItems([{ id: "brk", breaking: true }, { id: "b" }], EMPTY_RANK_PREFS, NOW);
    assert.deepEqual(excludeHidden(ranked, ["brk", "b"]).map((r) => r.item.id), ["brk"]);
  });
  it("returns everything when nothing is hidden", () => {
    const ranked = rankItems([{ id: "a" }], EMPTY_RANK_PREFS, NOW);
    assert.equal(excludeHidden(ranked, []).length, 1);
    assert.equal(excludeHidden(ranked, undefined).length, 1);
  });
});

describe("feedback and personal signals", () => {
  it("drops muted topics from ranked output, but never breaking news", () => {
    const items: RankItem[] = [
      { id: "a", category: "politics" },
      { id: "b", category: "politics", breaking: true },
      { id: "c", category: "sport" },
    ];
    const ids = rankItems(items, { ...EMPTY_RANK_PREFS, mutedTopics: ["politics"] }, NOW).map((r) => r.item.id);
    assert.deepEqual(ids.sort(), ["b", "c"]);
  });
  it("lowers a topic the reader marked 'less like this'", () => {
    const p = prefs({ lessLike: ["sport"] });
    const less: RankItem = { id: "a", category: "sport", publishedAt: hoursAgo(1) };
    const neutral: RankItem = { id: "b", category: "culture", publishedAt: hoursAgo(1) };
    assert.ok(scoreItem(less, p, NOW) < scoreItem(neutral, p, NOW));
  });
  it("counts a 'more like this' topic as an interest", () => {
    const p = prefs({ moreLike: ["science"] });
    const boosted: RankItem = { id: "a", category: "science", publishedAt: hoursAgo(1) };
    const plain: RankItem = { id: "b", category: "culture", publishedAt: hoursAgo(1) };
    assert.ok(scoreItem(boosted, p, NOW) > scoreItem(plain, p, NOW));
  });
  it("puts unread stories ahead of read ones, without hiding read ones", () => {
    const unread: RankItem = { id: "u", category: "x", publishedAt: hoursAgo(1), read: false };
    const read: RankItem = { id: "r", category: "x", publishedAt: hoursAgo(1), read: true };
    const ranked = rankItems([read, unread], EMPTY_RANK_PREFS, NOW);
    assert.equal(ranked[0].item.id, "u");
    assert.equal(ranked.length, 2);
  });
  it("uses engagement as a popularity tie-break on a log scale", () => {
    assert.equal(popularityScore(null), 0.5);
    assert.ok(popularityScore(10000) > popularityScore(100));
    assert.ok(popularityScore(1_000_000_000) <= 1);
  });
  it("caps stories from one author inside a block", () => {
    const items: RankItem[] = [
      { id: "1", authorId: "ann" },
      { id: "2", authorId: "ann" },
      { id: "3", authorId: "ann" },
      { id: "4", authorId: "bob" },
    ];
    const ranked = rankItems(items, EMPTY_RANK_PREFS, NOW);
    const picked = pickForBlock(ranked, { count: 3, used: new Set(), maxPerAuthor: 2 });
    assert.equal(picked.filter((p) => p.authorId === "ann").length, 2);
  });
  it("labels an editor's selection when nothing more specific applies", () => {
    assert.equal(reasonFor({ id: "a", featured: true }, EMPTY_RANK_PREFS), "Editor's selection");
  });
});

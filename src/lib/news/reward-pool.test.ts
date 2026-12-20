import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { splitPool, computeBonuses, capBonusesPerCreator, similarity, qualityScore, type ArticleMetrics } from "./reward-pool.ts";

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

describe("splitPool reconciles", () => {
  it("allocated plus reserve always equals the pool", () => {
    for (const pool of [0, 1, 99, 100000, 123457]) {
      const r = splitPool({ poolCents: pool, creatorCapBps: 0, minPayoutCents: 0 }, { a: 3, b: 7, c: 11 });
      assert.equal(r.allocatedCents + r.reserveCents, pool);
      assert.equal(sum(r.allocations), r.allocatedCents);
    }
  });
  it("splits in proportion to eligible earnings", () => {
    const r = splitPool({ poolCents: 10000, creatorCapBps: 0, minPayoutCents: 0 }, { a: 100, b: 300 });
    assert.equal(r.allocations.a, 2500);
    assert.equal(r.allocations.b, 7500);
  });
  it("no creator takes more than the cap, and the excess is redistributed", () => {
    const r = splitPool({ poolCents: 10000, creatorCapBps: 1000, minPayoutCents: 0 }, { big: 9000, a: 500, b: 500 });
    assert.equal(r.allocations.big, 1000, "capped at 10%");
    assert.ok(r.cappedUsers.includes("big"));
    assert.equal(r.allocatedCents + r.reserveCents, 10000);
    // Three creators at a 10% cap can only ever take 30% of the pool. The rest stays in reserve, by design.
    assert.equal(r.allocations.a, 1000, "smaller creators also hit the cap");
    assert.equal(r.reserveCents, 7000);
  });
  it("excess flows to uncapped creators when enough of them exist", () => {
    const r = splitPool({ poolCents: 10000, creatorCapBps: 1000, minPayoutCents: 0 }, { big: 9000, a: 100, b: 100, c: 100, d: 100, e: 100, f: 100, g: 100, h: 100, i: 100, j: 100, k: 100 });
    assert.equal(r.allocations.big, 1000);
    assert.equal(r.allocatedCents + r.reserveCents, 10000);
    assert.ok(r.allocations.a > 0 && r.allocations.a <= 1000);
    assert.ok(r.reserveCents < 7000, "uncapped creators absorb part of the excess");
  });
  it("amounts below the minimum stay in reserve, not paid", () => {
    const r = splitPool({ poolCents: 1000, creatorCapBps: 0, minPayoutCents: 500 }, { a: 1, b: 999 });
    assert.equal(r.allocations.a, 0);
    assert.ok(r.belowMinimum.a > 0);
    assert.equal(r.allocatedCents + r.reserveCents, 1000);
  });
  it("creators with no eligible earnings receive nothing", () => {
    const r = splitPool({ poolCents: 500, creatorCapBps: 0, minPayoutCents: 0 }, { a: 0, b: 0 });
    assert.equal(r.allocatedCents, 0);
    assert.equal(r.reserveCents, 500);
  });
  it("never allocates above the cap even after leftover cents are handed out", () => {
    const r = splitPool({ poolCents: 1001, creatorCapBps: 5000, minPayoutCents: 0 }, { a: 1, b: 1, c: 1 });
    for (const v of Object.values(r.allocations)) assert.ok(v <= 501);
    assert.equal(r.allocatedCents + r.reserveCents, 1001);
  });
});

const base: ArticleMetrics = { articleId: "x", userId: "u", category: "news", isRecipe: false, publishedAtMs: Date.parse("2026-06-01T00:00:00Z"), qualifiedReads: 0, completionRate: 0, avgReadSeconds: 0 };
const rules = {
  performance: { enabled: true, minReads: 10, minCompletionPct: 40, minAvgSeconds: 60, amountCents: 500 },
  trending: { enabled: true, topN: 1, amountCents: 300 },
  evergreen: { enabled: true, minAgeDays: 30, minReads: 5, amountCents: 200 },
  recipe: { enabled: true, minReads: 5, amountCents: 400 },
  creatorBonusCapCents: 0,
};
const NOW = Date.parse("2026-07-15T00:00:00Z");

describe("bonuses from read data", () => {
  it("performance bonus needs reads, completion and reading time together", () => {
    const hit = computeBonuses([{ ...base, articleId: "a", qualifiedReads: 12, completionRate: 50, avgReadSeconds: 70 }], { ...rules, trending: { ...rules.trending, enabled: false } }, NOW);
    assert.ok(hit.some((b) => b.kind === "performance"));
    const miss = computeBonuses([{ ...base, articleId: "a", qualifiedReads: 12, completionRate: 10, avgReadSeconds: 70 }], { ...rules, trending: { ...rules.trending, enabled: false } }, NOW);
    assert.ok(!miss.some((b) => b.kind === "performance"));
  });
  it("trending goes to the top N only", () => {
    const arts = [
      { ...base, articleId: "a", qualifiedReads: 50 },
      { ...base, articleId: "b", qualifiedReads: 20 },
    ];
    const t = computeBonuses(arts, { ...rules, performance: { ...rules.performance, enabled: false }, evergreen: { ...rules.evergreen, enabled: false }, recipe: { ...rules.recipe, enabled: false } }, NOW);
    assert.deepEqual(t.map((b) => b.articleId), ["a"]);
  });
  it("evergreen needs the article to be old enough", () => {
    const young = computeBonuses([{ ...base, qualifiedReads: 9, publishedAtMs: NOW - 2 * 86400000 }], { ...rules, performance: { ...rules.performance, enabled: false }, trending: { ...rules.trending, enabled: false }, recipe: { ...rules.recipe, enabled: false } }, NOW);
    assert.equal(young.length, 0);
  });
  it("recipe bonus applies only to recipes", () => {
    const r = computeBonuses([{ ...base, qualifiedReads: 6, isRecipe: true }], { ...rules, performance: { ...rules.performance, enabled: false }, trending: { ...rules.trending, enabled: false }, evergreen: { ...rules.evergreen, enabled: false } }, NOW);
    assert.equal(r[0].kind, "recipe");
  });
  it("a switched-off bonus pays nothing", () => {
    const r = computeBonuses([{ ...base, qualifiedReads: 99, completionRate: 99, avgReadSeconds: 999, isRecipe: true }], { ...rules, performance: { ...rules.performance, enabled: false }, trending: { ...rules.trending, enabled: false }, evergreen: { ...rules.evergreen, enabled: false }, recipe: { ...rules.recipe, enabled: false } }, NOW);
    assert.equal(r.length, 0);
  });
  it("per-creator bonus cap limits the total", () => {
    const bonuses = [
      { articleId: "a", userId: "u", kind: "performance" as const, amountCents: 500 },
      { articleId: "b", userId: "u", kind: "performance" as const, amountCents: 500 },
    ];
    const kept = capBonusesPerCreator(bonuses, 700);
    assert.equal(kept.reduce((a, b) => a + b.amountCents, 0), 700);
  });
});

describe("originality and quality", () => {
  it("identical text is fully similar, unrelated text is not", () => {
    const t = "the quick brown fox jumps over the lazy dog near the river bank today";
    assert.equal(similarity(t, t), 1);
    assert.equal(similarity(t, "completely different sentences about cooking pasta in a pan"), 0);
  });
  it("quality score is explainable and penalised by flagged sessions", () => {
    const clean = qualityScore({ completionRate: 80, avgReadSeconds: 150, qualifiedReads: 100, uniqueReaders: 90, flaggedSessions: 0, totalSessions: 120, originality: 0.9 });
    const dirty = qualityScore({ completionRate: 80, avgReadSeconds: 150, qualifiedReads: 100, uniqueReaders: 90, flaggedSessions: 60, totalSessions: 120, originality: 0.9 });
    assert.ok(clean.score > dirty.score);
    assert.ok(clean.score <= 100 && clean.score >= 0);
  });
});

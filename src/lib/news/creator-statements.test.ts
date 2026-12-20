import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildStatement, parsePeriod, periodOf, explainStatus, referenceAmount, type EarningRow } from "./creator-statements.ts";

const NOW = Date.parse("2026-06-20T12:00:00Z");
const e = (o: Partial<EarningRow>): EarningRow => ({
  id: "e", articleId: "a", kind: "view", amountCents: 100, status: "available", note: "",
  createdAtMs: Date.parse("2026-06-10T08:00:00Z"), availableAtMs: null, reverseReason: "", ...o,
});

describe("periods", () => {
  it("accepts YYYY-MM only", () => {
    assert.ok(parsePeriod("2026-06"));
    assert.equal(parsePeriod("2026-13"), null);
    assert.equal(parsePeriod("June 2026"), null);
  });
  it("maps a timestamp to its period", () => {
    assert.equal(periodOf(Date.parse("2026-06-30T23:59:00Z")), "2026-06");
  });
});

describe("totals", () => {
  it("excludes other months and sums each status", () => {
    const s = buildStatement({
      period: "2026-06", nowMs: NOW, lifetimeEarnedCents: 0, payouts: [],
      earnings: [
        e({ id: "1", amountCents: 500, status: "available" }),
        e({ id: "2", amountCents: 300, status: "pending" }),
        e({ id: "3", amountCents: 200, status: "held" }),
        e({ id: "4", amountCents: 999, createdAtMs: Date.parse("2026-05-02T00:00:00Z") }),
      ],
    });
    assert.equal(s.totals.earnedCents, 1000);
    assert.equal(s.totals.availableCents, 500);
    assert.equal(s.totals.pendingCents, 300);
    assert.equal(s.totals.heldCents, 200);
  });
  it("reversed amounts are shown but never counted as earned", () => {
    const s = buildStatement({
      period: "2026-06", nowMs: NOW, lifetimeEarnedCents: 0, payouts: [],
      earnings: [e({ amountCents: 400, status: "reversed", reverseReason: "duplicate view" })],
    });
    assert.equal(s.totals.earnedCents, 0);
    assert.equal(s.totals.reversedCents, 400);
    assert.match(s.lines[0].explanation, /duplicate view/);
  });
  it("lifetime total is carried through unchanged", () => {
    const s = buildStatement({ period: "2026-06", nowMs: NOW, lifetimeEarnedCents: 123456, earnings: [], payouts: [] });
    assert.equal(s.lifetimeEarnedCents, 123456);
  });
});

describe("explanations and holds", () => {
  it("lists held amounts under holds", () => {
    const s = buildStatement({ period: "2026-06", nowMs: NOW, lifetimeEarnedCents: 0, payouts: [], earnings: [e({ status: "held" })] });
    assert.equal(s.holds.length, 1);
  });
  it("tells a creator when a pending amount becomes available", () => {
    const text = explainStatus({ status: "pending", availableAtMs: Date.parse("2026-07-01T00:00:00Z"), reverseReason: "" }, NOW);
    assert.match(text, /2026-07-01/);
  });
});

describe("reference currencies", () => {
  it("shows a converted amount only when a rate exists", () => {
    assert.equal(referenceAmount(129000, "USD", {}, "KES"), null, "no rate, no reference amount");
    const r = referenceAmount(129000, "USD", { USD: 0.0077 }, "KES");
    assert.equal(r?.amountCents, 993);
  });
  it("reports KES itself as base", () => {
    assert.equal(referenceAmount(100, "KES", {}, "KES")?.amountCents, 100);
  });
});

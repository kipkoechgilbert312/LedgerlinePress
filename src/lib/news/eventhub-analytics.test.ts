import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseWindow, dailySeries, percent, formatCents, dayKey } from "./eventhub-analytics.ts";

const NOW = Date.parse("2026-06-15T12:00:00Z");

describe("window", () => {
  it("accepts only the supported windows and defaults to 30 days", () => {
    assert.equal(parseWindow(7), 7);
    assert.equal(parseWindow("90"), 90);
    assert.equal(parseWindow(13), 30);
    assert.equal(parseWindow("DROP"), 30);
  });
});

describe("daily series", () => {
  it("returns one entry per day, oldest first, with zero days kept", () => {
    const s = dailySeries(7, [], NOW);
    assert.equal(s.length, 7);
    assert.equal(s[0].day, dayKey(NOW - 6 * 86400000));
    assert.equal(s[6].day, "2026-06-15");
    assert.ok(s.every((d) => d.grossCents === 0));
  });
  it("adds sales to their own day and ignores sales outside the window", () => {
    const s = dailySeries(7, [
      { atMs: NOW - 1000, grossCents: 500, tickets: 2 },
      { atMs: NOW - 1000, grossCents: 300, tickets: 1 },
      { atMs: NOW - 30 * 86400000, grossCents: 9999, tickets: 9 },
    ], NOW);
    const today = s.find((d) => d.day === "2026-06-15")!;
    assert.equal(today.grossCents, 800);
    assert.equal(today.tickets, 3);
    assert.equal(s.reduce((a, d) => a + d.grossCents, 0), 800);
  });
});

describe("helpers", () => {
  it("percent handles zero and rounds to one decimal", () => {
    assert.equal(percent(1, 0), 0);
    assert.equal(percent(1, 3), 33.3);
  });
  it("formats cents as KES without decimals", () => {
    assert.equal(formatCents(150000), "KES 1,500");
  });
});

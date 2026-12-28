import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { diagnoseSection, filterRows, highlights, type DiagnosticInput } from "./section-diagnostics.ts";

const T = "2026-12-28T09:00:00.000Z";
const base: DiagnosticInput = { key: "k", name: "Section", eligible: 5, displayed: 4, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", refreshedAt: T };

describe("section diagnostics", () => {
  it("reports eligible and displayed counts from the selection", () => {
    const d = diagnoseSection(base);
    assert.equal(d.eligible, 5);
    assert.equal(d.displayed, 4);
    assert.equal(d.status, "active");
    assert.equal(d.lastRefreshed, T);
  });
  it("marks a disabled, hidden or failed section as such", () => {
    assert.equal(diagnoseSection({ ...base, disabled: true }).status, "disabled");
    assert.equal(diagnoseSection({ ...base, hidden: true }).status, "hidden");
    const failed = diagnoseSection({ ...base, failed: true, displayed: 0 });
    assert.equal(failed.status, "failed");
    assert.equal(failed.fallbackReason, "source failure");
  });
  it("marks a section with no eligible content as unavailable with a clear reason", () => {
    const d = diagnoseSection({ ...base, eligible: 0, displayed: 0 });
    assert.equal(d.status, "unavailable");
    assert.equal(d.fallbackReason, "no matches");
    assert.equal(d.zeroResult, true);
  });
  it("marks a band below its minimum as unavailable, with insufficient content as the reason", () => {
    const d = diagnoseSection({ ...base, eligible: 1, displayed: 0, belowMinimum: true });
    assert.equal(d.status, "unavailable");
    assert.equal(d.fallbackReason, "insufficient content");
  });
  it("records a fallback when a personalised source has no matches", () => {
    const d = diagnoseSection({ ...base, personalizedRequested: true, matched: 0, displayed: 4 });
    assert.equal(d.fallbackUsed, true);
    assert.equal(d.fallbackReason, "no matches");
    assert.equal(d.source, "editorial");
  });
  it("names the source as personalised when matches were used", () => {
    const d = diagnoseSection({ ...base, personalizedRequested: true, matched: 3, rankingMode: "personalized" });
    assert.equal(d.source, "personalized");
    assert.equal(d.fallbackUsed, false);
  });
  it("names freshness and popularity ranking modes as their source", () => {
    assert.equal(diagnoseSection({ ...base, rankingMode: "freshness" }).source, "latest");
    assert.equal(diagnoseSection({ ...base, rankingMode: "popularity" }).source, "popular");
  });
  it("counts repeated content", () => {
    assert.equal(diagnoseSection({ ...base, repeated: 2 }).repeated, 2);
  });
  it("highlights zero-result sections, repeated content and failed sections", () => {
    const rows = [
      diagnoseSection({ ...base, key: "a", name: "A", displayed: 0, eligible: 3 }),
      diagnoseSection({ ...base, key: "b", name: "B", repeated: 1 }),
      diagnoseSection({ ...base, key: "c", name: "C", failed: true, displayed: 0 }),
    ];
    const h = highlights(rows);
    assert.deepEqual(h.zeroResult, ["A"]);
    assert.deepEqual(h.repeated, ["B"]);
    assert.deepEqual(h.failed, ["C"]);
  });
  it("filters by status and keeps everything for 'all'", () => {
    const rows = [diagnoseSection(base), diagnoseSection({ ...base, key: "h", hidden: true })];
    assert.equal(filterRows(rows, "all").length, 2);
    assert.deepEqual(filterRows(rows, "hidden").map((r) => r.key), ["h"]);
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isWithinQualifyingWindow, clampWindowDays } from "./qualifying-window.ts";

const DAY = 86_400_000;
const pub = Date.parse("2026-01-01T00:00:00Z");

describe("lifetime (enabled)", () => {
  it("keeps an article qualifying for any age", () => {
    assert.equal(isWithinQualifyingWindow(pub, pub + 900 * DAY, { evergreenEnabled: true, windowDays: 30 }).ok, true);
  });
});

describe("window (disabled)", () => {
  it("qualifies inside the window and stops after it", () => {
    const s = { evergreenEnabled: false, windowDays: 30 };
    assert.equal(isWithinQualifyingWindow(pub, pub + 29 * DAY, s).ok, true);
    assert.equal(isWithinQualifyingWindow(pub, pub + 31 * DAY, s).ok, false);
  });
  it("reports when the window ends", () => {
    const r = isWithinQualifyingWindow(pub, pub, { evergreenEnabled: false, windowDays: 30 });
    assert.equal(r.endsAt, pub + 30 * DAY);
  });
  it("zero days means no limit", () => {
    assert.equal(isWithinQualifyingWindow(pub, pub + 5000 * DAY, { evergreenEnabled: false, windowDays: 0 }).ok, true);
  });
});

describe("inputs", () => {
  it("clamps window days into range", () => {
    assert.equal(clampWindowDays(-5), 0);
    assert.equal(clampWindowDays("90"), 90);
    assert.equal(clampWindowDays(999999), 3650);
  });
  it("rejects invalid dates", () => {
    assert.equal(isWithinQualifyingWindow(Number.NaN, pub, { evergreenEnabled: false, windowDays: 30 }).ok, false);
  });
});

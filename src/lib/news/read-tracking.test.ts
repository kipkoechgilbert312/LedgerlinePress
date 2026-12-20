import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { initialState, applyBeat, startFraudReasons, isGenuine, MAX_CREDIT_PER_BEAT } from "./read-tracking.ts";

const T0 = Date.parse("2026-06-01T10:00:00Z");
const beat = (t: number, extra: any = {}) => ({ nowMs: T0 + t * 1000, visible: true, focused: true, scrollPct: 0, ...extra });
const opts = { minQualifySeconds: 15 };

describe("crediting time", () => {
  it("credits visible, focused time between beats", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(15), opts));
    ({ state: s } = applyBeat(s, beat(30), opts));
    assert.equal(s.activeSeconds, 30);
  });
  it("credits nothing while the tab is hidden", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(15, { visible: false }), opts));
    assert.equal(s.activeSeconds, 0);
  });
  it("credits nothing while the window is unfocused", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(15, { focused: false }), opts));
    assert.equal(s.activeSeconds, 0);
  });
  it("caps any single gap so a long pause cannot inflate reading time", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(3600), opts));
    assert.equal(s.activeSeconds, MAX_CREDIT_PER_BEAT);
  });
});

describe("qualification and completion", () => {
  it("qualifies once the minimum time is reached", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(15), opts));
    assert.equal(isGenuine(s), true);
  });
  it("completion needs deep scroll and enough time", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(15, { scrollPct: 95 }), opts));
    assert.equal(s.completed, false, "not enough time yet");
    ({ state: s } = applyBeat(s, beat(30, { scrollPct: 95 }), opts));
    assert.equal(s.completed, true);
  });
  it("scroll never moves backwards", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(15, { scrollPct: 80 }), opts));
    ({ state: s } = applyBeat(s, beat(30, { scrollPct: 10 }), opts));
    assert.equal(s.maxScrollPct, 80);
  });
});

describe("fraud filtering", () => {
  it("flags beats faster than the minimum gap and excludes the session", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(1), opts));
    ({ state: s } = applyBeat(s, beat(2), opts));
    assert.equal(s.flagged, "too_fast");
    assert.equal(isGenuine(s), false);
  });
  it("ignores clock regressions instead of crediting them", () => {
    let s = initialState(T0);
    ({ state: s } = applyBeat(s, beat(60), opts));
    const r = applyBeat(s, beat(10), opts);
    assert.ok(r.notes.includes("clock_regression"));
    assert.equal(r.state.activeSeconds, s.activeSeconds);
  });
  it("start-time signals exclude repeat, burst, proxy and no-JS sessions", () => {
    assert.deepEqual(startFraudReasons({ sessionsTodayForVisitorArticle: 0, sessionsIn10MinForIp: 0, isProxy: false, jsEnabled: true }), []);
    assert.ok(startFraudReasons({ sessionsTodayForVisitorArticle: 9, sessionsIn10MinForIp: 0, isProxy: false, jsEnabled: true }).includes("repeat_session"));
    assert.ok(startFraudReasons({ sessionsTodayForVisitorArticle: 0, sessionsIn10MinForIp: 99, isProxy: true, jsEnabled: false }).length === 3);
  });
});

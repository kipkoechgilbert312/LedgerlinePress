import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ANON_KEY, ANON_TTL_MS, clearAnonPrefs, readAnonPrefs, writeAnonPrefs, type KeyValueStore } from "./anon-prefs.ts";
import { EMPTY_HOME_PREFS } from "./home-prefs.ts";

function memory(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const NOW = 1_800_000_000_000;
const prefs = { ...EMPTY_HOME_PREFS, topics: ["business"], locations: ["nakuru"] };

describe("anonymous preferences", () => {
  it("persists to localStorage only with full cookie consent", () => {
    const local = memory();
    const session = memory();
    assert.equal(writeAnonPrefs(prefs, "all", local, session, NOW), "local");
    assert.ok(local.data.has(ANON_KEY));
    assert.equal(session.data.has(ANON_KEY), false);
  });
  it("keeps choices for the visit only when consent is essential", () => {
    const local = memory();
    const session = memory();
    assert.equal(writeAnonPrefs(prefs, "essential", local, session, NOW), "session");
    assert.equal(local.data.has(ANON_KEY), false);
    assert.ok(session.data.has(ANON_KEY));
  });
  it("keeps choices for the visit when consent is missing", () => {
    assert.equal(writeAnonPrefs(prefs, null, memory(), memory(), NOW), "session");
  });
  it("reads back what was written", () => {
    const local = memory();
    writeAnonPrefs(prefs, "all", local, memory(), NOW);
    const back = readAnonPrefs(local, null, NOW + 1000);
    assert.deepEqual(back.topics, ["business"]);
    assert.deepEqual(back.locations, ["nakuru"]);
  });
  it("discards choices older than 90 days", () => {
    const local = memory();
    writeAnonPrefs(prefs, "all", local, null, NOW);
    const back = readAnonPrefs(local, null, NOW + ANON_TTL_MS + 1);
    assert.deepEqual(back, EMPTY_HOME_PREFS);
    assert.equal(local.data.has(ANON_KEY), false);
  });
  it("ignores malformed stored values", () => {
    const local = memory();
    local.setItem(ANON_KEY, "{not json");
    assert.deepEqual(readAnonPrefs(local, null, NOW), EMPTY_HOME_PREFS);
    local.setItem(ANON_KEY, JSON.stringify({ savedAt: NOW, prefs: { topics: ["<x>"] } }));
    assert.deepEqual(readAnonPrefs(local, null, NOW).topics, []);
  });
  it("never reads anonymous hidden stories", () => {
    const local = memory();
    local.setItem(ANON_KEY, JSON.stringify({ savedAt: NOW, prefs: { hiddenStories: ["x"] } }));
    assert.deepEqual(readAnonPrefs(local, null, NOW).hiddenStories, []);
  });
  it("clears both stores", () => {
    const local = memory();
    const session = memory();
    writeAnonPrefs(prefs, "all", local, session, NOW);
    clearAnonPrefs(local, session);
    assert.equal(local.data.has(ANON_KEY), false);
  });
});

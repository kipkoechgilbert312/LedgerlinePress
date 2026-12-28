import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PERSONAS, PERSONA_IDS, personaById, previewForPersona } from "./home-personas.ts";
import type { RankItem } from "./home-rank.ts";

const NOW = Date.parse("2026-12-27T12:00:00Z");
const items: RankItem[] = Array.from({ length: 30 }, (_, i) => ({
  id: `s${i}`,
  category: ["business", "sport", "politics", "entertainment", "technology", "local"][i % 6],
  publishedAt: new Date(NOW - i * 3_600_000).toISOString(),
}));

describe("personas", () => {
  it("defines every persona exactly once", () => {
    assert.deepEqual(PERSONAS.map((p) => p.id).sort(), [...PERSONA_IDS].sort());
  });
  it("only authors are shown the contributions module", () => {
    assert.deepEqual(PERSONAS.filter((p) => p.showsContributions).map((p) => p.id), ["author"]);
  });
  it("anonymous personas are never signed in", () => {
    for (const p of PERSONAS.filter((x) => x.id.includes("anonymous") || x.id === "first-time-anonymous")) {
      assert.equal(p.signedIn, false, p.id);
    }
  });
  it("looks personas up by id", () => {
    assert.equal(personaById("author")?.id, "author");
    assert.equal(personaById("nope"), undefined);
  });
});

describe("previewForPersona", () => {
  it("never repeats a story across the blocks it previews", () => {
    const p = previewForPersona(personaById("reader-many-follows")!, items, NOW);
    const mustAndMissed = [...p.mustReads, ...p.missed];
    assert.equal(new Set(mustAndMissed).size, mustAndMissed.length);
  });
  it("gives a reader with no follows a complete page", () => {
    const p = previewForPersona(personaById("reader-no-follows")!, items, NOW);
    assert.equal(p.complete, true);
  });
  it("gives a many-follows reader a varied feed, not one topic", () => {
    const p = previewForPersona(personaById("reader-many-follows")!, items, NOW);
    const cats = new Set(p.mustReads.map((id) => items.find((i) => i.id === id)!.category));
    assert.ok(cats.size >= 3, `expected at least 3 categories, got ${cats.size}`);
  });
  it("is empty and not complete when there are no stories", () => {
    const p = previewForPersona(personaById("first-time-anonymous")!, [], NOW);
    assert.equal(p.complete, false);
  });
});

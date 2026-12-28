import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MIN_SECTION_ITEMS, applyPositions, dedupeSections, familyOf, familyOfWithRule, orderSections, FAMILY_RULES } from "./section-families.ts";

const sec = (slug: string, title: string, ids: string[], category?: string) => ({
  slug,
  title,
  stories: ids.map((id) => ({ id, category })),
});

describe("familyOf", () => {
  it("classifies the inventory headings into the strategy families", () => {
    assert.equal(familyOf({ title: "Top Stories Today" }), "editorial");
    assert.equal(familyOf({ title: "Breaking News" }), "editorial");
    assert.equal(familyOf({ title: "Most Read Today" }), "popularity");
    assert.equal(familyOf({ title: "Just In" }), "freshness");
    assert.equal(familyOf({ title: "Recommended for You" }), "personal");
    assert.equal(familyOf({ title: "In Case You Missed It" }), "public-interest");
    assert.equal(familyOf({ title: "Good News Today" }), "people");
    assert.equal(familyOf({ title: "Business Spotlight" }), "editorial");
    assert.equal(familyOf({ title: "Jobs You Should Know About" }), "business-career");
    assert.equal(familyOf({ title: "Entertainment Buzz" }), "popularity");
    assert.equal(familyOf({ title: "Hidden Gems" }), "discovery");
    assert.equal(familyOf({ title: "Something unusual" }), "general");
  });
  it("uses the slug as well as the title", () => {
    assert.equal(familyOf({ slug: "most-read-today", title: "" }), "popularity");
  });
});

describe("dedupeSections", () => {
  it("never repeats a story already on the page", () => {
    const out = dedupeSections([sec("a", "A", ["1", "2", "3"])], new Set(["2"]));
    assert.deepEqual(out[0].stories.map((s) => s.id), ["1", "3"]);
  });
  it("never repeats a story across sections", () => {
    const out = dedupeSections([sec("a", "A", ["1", "2"]), sec("b", "B", ["2", "3", "4"])], new Set());
    assert.deepEqual(out.map((o) => o.stories.map((s) => s.id)), [["1", "2"], ["3", "4"]]);
  });
  it("drops a section that has no fresh stories left after de-duplication", () => {
    const out = dedupeSections([sec("a", "A", ["1", "2"]), sec("b", "B", ["2", "1"])], new Set());
    assert.equal(out.length, 1);
    assert.ok(MIN_SECTION_ITEMS >= 2);
  });
  it("hides a section left with too few stories rather than showing it half empty", () => {
    const out = dedupeSections([sec("a", "A", ["1", "2"])], new Set(["1"]));
    assert.equal(out.length, 0);
  });
  it("does not mutate its input", () => {
    const input = [sec("a", "A", ["1", "2", "3"])];
    const before = JSON.stringify(input);
    dedupeSections(input, new Set(["1"]));
    assert.equal(JSON.stringify(input), before);
  });
});

describe("orderSections", () => {
  it("returns the admin order when the reader follows nothing", () => {
    const secs = [sec("x", "Most Read", ["1", "2"], "sport"), sec("y", "Recommended for You", ["3", "4"], "business")];
    assert.deepEqual(orderSections(secs, []).map((s) => s.slug), ["x", "y"]);
  });
  it("moves a personalisable section up for a followed topic", () => {
    const secs = [sec("x", "Most Read", ["1", "2"], "sport"), sec("y", "Recommended for You", ["3", "4"], "business")];
    assert.deepEqual(orderSections(secs, ["business"]).map((s) => s.slug), ["y", "x"]);
  });
  it("never moves a locked editorial section", () => {
    const secs = [
      sec("top", "Top Stories", ["1", "2"], "sport"),
      sec("x", "Most Read", ["3", "4"], "sport"),
      sec("y", "Recommended for You", ["5", "6"], "business"),
    ];
    const out = orderSections(secs, ["business"]).map((s) => s.slug);
    assert.equal(out[0], "top");
  });
  it("editorial families are marked locked", () => {
    assert.equal(FAMILY_RULES.editorial.lockPosition, true);
    assert.equal(FAMILY_RULES.editorial.personalise, false);
  });
});

describe("admin section rules", () => {
  it("uses a per-section minimum", () => {
    const out = dedupeSections([sec("a", "A", ["1", "2", "3"])], new Set(["1"]), { a: { minItems: 2 } });
    assert.equal(out.length, 1);
    const hidden = dedupeSections([sec("a", "A", ["1", "2", "3"])], new Set(["1"]), { a: { minItems: 3 } });
    assert.equal(hidden.length, 0);
  });
  it("caps the number of stories shown", () => {
    const out = dedupeSections([sec("a", "A", ["1", "2", "3", "4"])], new Set(), { a: { maxItems: 2 } });
    assert.equal(out[0].stories.length, 2);
  });
  it("keeps a protected section even when it is short", () => {
    const out = dedupeSections([sec("notice", "Notice", ["1"])], new Set(), { notice: { protected: true, minItems: 3 } });
    assert.equal(out.length, 1);
  });
  it("lets an admin change a section's family", () => {
    assert.equal(familyOfWithRule({ title: "Something unusual" }, { family: "business-career" }), "business-career");
    assert.equal(familyOfWithRule({ title: "Something unusual" }, { family: "not-a-family" as any }), "general");
  });
  it("lets an admin make a locked section personalisable, or stop a section moving", () => {
    const secs = [sec("x", "Most Read", ["1", "2"], "sport"), sec("y", "Recommended for You", ["3", "4"], "business")];
    assert.deepEqual(orderSections(secs, ["business"], { y: { personalise: false } }).map((s) => s.slug), ["x", "y"]);
  });
  it("places a section with a position rule in that slot when it is free", () => {
    const secs = [sec("a", "A", ["1"]), sec("b", "B", ["2"]), sec("c", "C", ["3"])];
    assert.deepEqual(applyPositions(secs, { c: { position: 0 } }).map((s) => s.slug), ["c", "a", "b"]);
  });
  it("leaves order alone when no position rule is set", () => {
    const secs = [sec("a", "A", ["1"]), sec("b", "B", ["2"])];
    assert.deepEqual(applyPositions(secs, {}).map((s) => s.slug), ["a", "b"]);
  });
});

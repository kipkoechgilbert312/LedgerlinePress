import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validParentage, validMerge, slugify } from "./community-locations.ts";

describe("hierarchy", () => {
  it("a country has no parent", () => {
    assert.equal(validParentage("country", null), null);
    assert.ok(validParentage("country", "region"));
  });
  it("each level sits directly under the level above it", () => {
    assert.equal(validParentage("region", "country"), null);
    assert.equal(validParentage("ward", "city"), null);
    assert.ok(validParentage("city", "country"), "skipping a level is refused");
    assert.ok(validParentage("ward", "region"), "skipping a level is refused");
    assert.ok(validParentage("district", null), "a non-country needs a parent");
  });
});

describe("merging", () => {
  it("only same-kind locations merge, and never into themselves", () => {
    assert.equal(validMerge("city", "city", "a", "b"), null);
    assert.ok(validMerge("city", "ward", "a", "b"));
    assert.ok(validMerge("city", "city", "a", "a"));
    assert.ok(validMerge("city", "city", "", "b"));
  });
});

describe("slugs", () => {
  it("makes URL-safe slugs and strips accents", () => {
    assert.equal(slugify("Nairobi County"), "nairobi-county");
    assert.equal(slugify("Kisumu  City!"), "kisumu-city");
    assert.equal(slugify("Záfira"), "zafira");
  });
});

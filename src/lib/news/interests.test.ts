import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { INTEREST_CATALOGUE, INTEREST_GROUPS, interestKey, interestLabel, isInterestKey, parseInterest } from "./interests.ts";

describe("interest catalogue", () => {
  it("covers every group the strategy asks for", () => {
    assert.deepEqual([...INTEREST_GROUPS].sort(), ["career", "hope", "recipe", "sector", "team"]);
    for (const g of INTEREST_GROUPS) assert.ok(INTEREST_CATALOGUE[g].length > 0, g);
  });
  it("accepts only catalogue values", () => {
    assert.ok(parseInterest(interestKey("team", "gor-mahia")));
    assert.equal(parseInterest("team:unknown-club"), null);
    assert.equal(parseInterest("ethnicity:anything"), null);
    assert.equal(parseInterest("nocolon"), null);
  });
  it("gives labels for known interests only", () => {
    assert.equal(interestLabel("sector:finance"), "Finance");
    assert.equal(interestLabel("sector:nope"), null);
  });
  it("rejects non-string keys", () => {
    assert.equal(isInterestKey(42), false);
  });
});

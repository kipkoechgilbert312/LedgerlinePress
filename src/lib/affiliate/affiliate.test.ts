/**
 * Automated tests for affiliate network helpers.
 * Run: node --experimental-strip-types --test src/lib/affiliate/affiliate.test.ts
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generatePublicCode, generateClickToken, hashToken, safePath, minorInt } from "./utils.ts";

describe("affiliate utils", () => {
  it("generates non-empty public codes", () => {
    const a = generatePublicCode();
    const b = generatePublicCode();
    assert.ok(a.length >= 6);
    assert.notEqual(a, b);
  });

  it("hashes tokens deterministically", () => {
    const t = generateClickToken();
    assert.equal(hashToken(t), hashToken(t));
    assert.notEqual(hashToken(t), hashToken(t + "x"));
  });

  it("sanitizes paths", () => {
    assert.equal(safePath("/jobs"), "/jobs");
    assert.equal(safePath("https://evil.com"), "/");
    assert.equal(safePath("//evil.com"), "/");
  });

  it("minorInt rounds", () => {
    assert.equal(minorInt(10.6), 11);
    assert.equal(minorInt("100"), 100);
    assert.equal(minorInt(null), 0);
  });
});

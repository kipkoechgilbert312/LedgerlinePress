import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { slugify, validateCommunity, followAllowed, notifyDefault, similarityScore, cursorOk, canManageCommunities } from "./community-directory-rules.ts";

describe("communities", () => {
  it("makes URL-safe slugs, including from accented names", () => {
    assert.equal(slugify("  Nairobi West Youth!! "), "nairobi-west-youth");
    assert.equal(slugify("Café Kisumu"), "cafe-kisumu");
  });
  it("requires a topic for interest communities and a location for location communities", () => {
    assert.ok(validateCommunity({ name: "Health", description: "", kind: "interest", categoryId: "", locationId: "" }).length > 0);
    assert.deepEqual(validateCommunity({ name: "Health", description: "", kind: "interest", categoryId: "c1", locationId: "" }), []);
    assert.ok(validateCommunity({ name: "Kisumu", description: "", kind: "location", categoryId: "", locationId: "" }).length > 0);
    assert.deepEqual(validateCommunity({ name: "Kisumu", description: "", kind: "location", categoryId: "", locationId: "l1" }), []);
  });
  it("checks name length, description length, and kind", () => {
    assert.ok(validateCommunity({ name: "ab", description: "", kind: "interest", categoryId: "c", locationId: "" }).length > 0);
    assert.ok(validateCommunity({ name: "Health", description: "x".repeat(301), kind: "interest", categoryId: "c", locationId: "" }).length > 0);
    assert.ok(validateCommunity({ name: "Health", description: "", kind: "category", categoryId: "c", locationId: "" }).length > 0);
  });
  it("follows only active communities; notifications default on", () => {
    assert.equal(followAllowed("active"), true);
    assert.equal(followAllowed("hidden"), false);
    assert.equal(notifyDefault(undefined), true);
    assert.equal(notifyDefault(false), false);
  });
  it("ranks shared topic and place highest for similar communities", () => {
    const target = { kind: "interest", categoryId: "health", locationId: "nbo" };
    const sameTopic = similarityScore(target, { kind: "interest", categoryId: "health", locationId: "msa" });
    const samePlace = similarityScore(target, { kind: "location", categoryId: "", locationId: "nbo" });
    const none = similarityScore(target, { kind: "location", categoryId: "x", locationId: "y" });
    assert.ok(sameTopic > none && samePlace > none);
    assert.equal(sameTopic, similarityScore(target, { kind: "interest", categoryId: "health", locationId: "msa" }));
  });
  it("accepts ISO cursors only", () => {
    assert.equal(cursorOk("2026-12-01T10:00:00.000Z"), true);
    assert.equal(cursorOk(""), true);
    assert.equal(cursorOk("yesterday"), false);
  });
  it("lets staff manage communities and members not", () => {
    assert.equal(canManageCommunities("editor"), true);
    assert.equal(canManageCommunities("subscriber"), false);
  });
});

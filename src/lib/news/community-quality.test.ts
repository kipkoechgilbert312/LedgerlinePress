import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findDuplicate, similarity, spamFlags } from "./community-quality.ts";

const original = "The water pump at the Kiambu market has been broken for two weeks and traders are asking for repairs.";

describe("duplicates", () => {
  it("flags a near-identical repost", () => {
    const repost = "The water pump at the Kiambu market has been broken for two weeks, and traders are asking for repairs!";
    assert.equal(findDuplicate(repost, [{ id: "p1", body: original }]), "p1");
  });
  it("does not flag an unrelated update", () => {
    assert.equal(findDuplicate("A new library opened on Moi Avenue with free wifi and reading rooms for students.", [{ id: "p1", body: original }]), null);
  });
  it("ignores links when comparing", () => {
    const withLink = original + " https://example.com/a https://example.com/b";
    assert.ok(similarity(withLink, original) > 0.9);
  });
  it("returns the closest match above the threshold", () => {
    const others = [{ id: "weak", body: "The water pump at the market is broken." }, { id: "strong", body: original }];
    assert.equal(findDuplicate(original, others), "strong");
  });
});

describe("spam signals", () => {
  it("flags several links", () => {
    assert.ok(spamFlags({ body: "Buy here https://a.co https://b.co https://c.co now please", postsLastHour: 0 }).includes("repeated_links"));
  });
  it("flags a posting burst", () => {
    assert.ok(spamFlags({ body: original, postsLastHour: 5 }).includes("posting_burst"));
  });
  it("flags mostly capitals", () => {
    assert.ok(spamFlags({ body: "THE ROAD IS CLOSED AND NOBODY HAS TOLD THE PEOPLE WHO LIVE HERE", postsLastHour: 0 }).includes("shouting"));
  });
  it("flags repeated characters and solicitation", () => {
    const flags = spamFlags({ body: "Heyyyyyyyyy, click here for guaranteed returns on your money today", postsLastHour: 0 });
    assert.ok(flags.includes("repeated_characters"));
    assert.ok(flags.includes("solicitation"));
  });
  it("gives an ordinary update no flags", () => {
    assert.deepEqual(spamFlags({ body: original, postsLastHour: 1 }), []);
  });
});

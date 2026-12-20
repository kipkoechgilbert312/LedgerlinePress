import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mostRead, mostShared, mostDiscussed, inCategories, enough, dedupe } from "./homepage-sections.ts";

const s = (id: string, o: Partial<{ views: number; shares: number; comments: number; category: string }> = {}) => ({
  id, views: 0, shares: 0, comments: 0, category: "news", ...o,
});

describe("labels mean exactly one metric", () => {
  const items = [s("a", { views: 500, shares: 2, comments: 9 }), s("b", { views: 300, shares: 40, comments: 1 }), s("c", { views: 0, shares: 0, comments: 30 })];
  it("Most Read ranks by views only", () => assert.deepEqual(mostRead(items).map((x) => x.id), ["a", "b"]));
  it("Most Shared ranks by shares only", () => assert.deepEqual(mostShared(items).map((x) => x.id), ["b", "a"]));
  it("Most Discussed ranks by comments only", () => assert.deepEqual(mostDiscussed(items).map((x) => x.id), ["c", "a", "b"]));
});

describe("sections need real data", () => {
  it("Most Shared is hidden when fewer than two stories have shares", () => {
    assert.deepEqual(mostShared([s("a", { shares: 5 }), s("b")]), []);
  });
  it("Most Read is hidden when nothing has been read yet", () => {
    assert.deepEqual(mostRead([s("a"), s("b")]), []);
  });
  it("a category block needs at least two stories", () => {
    assert.deepEqual(inCategories([s("a", { category: "business" })], ["business"]), []);
    assert.equal(inCategories([s("a", { category: "business" }), s("b", { category: "business" })], ["business"]).length, 2);
  });
  it("enough() hides short lists", () => {
    assert.deepEqual(enough([1]), []);
    assert.deepEqual(enough([1, 2]), [1, 2]);
  });
});

describe("dedupe", () => {
  it("keeps the first occurrence of each story", () => {
    assert.deepEqual(dedupe([{ id: "x" }, { id: "y" }, { id: "x" }]).map((z) => z.id), ["x", "y"]);
  });
});

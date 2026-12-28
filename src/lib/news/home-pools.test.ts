import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { freshFirst } from "./home-pools.ts";

const list = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }, { id: "e" }];

describe("freshFirst", () => {
  it("skips stories the page already shows", () => {
    assert.deepEqual(freshFirst(list, 2, 0, new Set(["a"])).map((s) => s.id), ["b", "c"]);
  });
  it("falls back to the full list when too few fresh stories remain", () => {
    assert.deepEqual(freshFirst(list, 3, 0, new Set(["a", "b", "c", "d"])).map((s) => s.id), ["a", "b", "c"]);
  });
  it("keeps offsets working on the fresh list", () => {
    assert.deepEqual(freshFirst(list, 2, 1, new Set(["a"])).map((s) => s.id), ["c", "d"]);
  });
  it("returns the plain slice when nothing is avoided", () => {
    assert.deepEqual(freshFirst(list, 2).map((s) => s.id), ["a", "b"]);
  });
  it("does not change its input", () => {
    const copy = JSON.stringify(list);
    freshFirst(list, 2, 0, new Set(["a"]));
    assert.equal(JSON.stringify(list), copy);
  });
});

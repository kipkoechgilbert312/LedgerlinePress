import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { THEMED_BANDS, bandAppears, bandStories } from "./themed-bands.ts";

const stories = [
  { id: "1", category: "Politics" },
  { id: "2", category: "elections" },
  { id: "3", category: "business" },
  { id: "4", category: "hope" },
  { id: "5", category: "sport" },
];

describe("themed bands", () => {
  it("filters by category, case-insensitively", () => {
    assert.deepEqual(bandStories(stories, THEMED_BANDS.politics).map((s) => s.id), ["1", "2"]);
  });
  it("treats a band with no category list as every story", () => {
    assert.equal(bandStories(stories, THEMED_BANDS.live).length, stories.length);
  });
  it("shows a band only when it has its minimum number of stories", () => {
    assert.equal(bandAppears(stories, THEMED_BANDS.politics), true);
    assert.equal(bandAppears(stories, THEMED_BANDS.opinion), false);
    assert.equal(bandAppears(stories, THEMED_BANDS.business), false, "one business story is below the minimum of two");
  });
  it("defines every band the homepage shows, once", () => {
    const keys = Object.keys(THEMED_BANDS);
    assert.equal(new Set(keys).size, keys.length);
    assert.equal(keys.length, 9);
  });
});

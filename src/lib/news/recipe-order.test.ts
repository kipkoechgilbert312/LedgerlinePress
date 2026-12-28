import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { preferRecipes, recipeMatches } from "./recipe-order.ts";

describe("recipe matching", () => {
  it("matches Kenyan cuisine, breakfast, drinks and quick meals", () => {
    assert.ok(recipeMatches({ cuisine: "Kenyan" }, "kenyan"));
    assert.ok(recipeMatches({ course: "Breakfast" }, "breakfast"));
    assert.ok(recipeMatches({ course: "Drinks" }, "drinks"));
    assert.ok(recipeMatches({ totalTimeMin: 20 }, "quick-meals"));
    assert.equal(recipeMatches({ totalTimeMin: 90 }, "quick-meals"), false);
  });
  it("matches vegetarian recipes by their own words", () => {
    assert.ok(recipeMatches({ title: "Vegetarian stew" }, "vegetarian"));
  });
  it("matches nothing for an unknown interest", () => {
    assert.equal(recipeMatches({ cuisine: "Kenyan" }, "not-a-thing"), false);
  });
});

describe("preferRecipes", () => {
  const items = [
    { id: "1", cuisine: "Italian" },
    { id: "2", cuisine: "Kenyan" },
    { id: "3", course: "Breakfast" },
  ];
  it("moves matching recipes to the front and keeps the rest in order", () => {
    assert.deepEqual(preferRecipes(items, ["kenyan"]).map((r) => r.id), ["2", "1", "3"]);
  });
  it("keeps the original order when there are no recipe interests", () => {
    assert.deepEqual(preferRecipes(items, []).map((r) => r.id), ["1", "2", "3"]);
  });
  it("never drops a recipe", () => {
    assert.equal(preferRecipes(items, ["baking"]).length, items.length);
  });
});

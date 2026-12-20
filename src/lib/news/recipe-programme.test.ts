import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateRecipeDraft, parseRecipeSort, RECIPE_SORT_SQL, recipePayload, recipeBody } from "./recipe-programme.ts";

const good = {
  title: "Coconut rice with beans",
  dek: "A weeknight favourite that feeds the whole family.",
  coverUrl: "https://cdn.example.com/rice.jpg",
  prepTimeMin: 10,
  cookTimeMin: 25,
  servings: 4,
  difficulty: "easy",
  ingredients: ["2 cups rice", "1 can beans", "1 cup coconut milk"],
  steps: ["Rinse the rice.", "Simmer everything for 25 minutes."],
  submit: true,
};

describe("validateRecipeDraft", () => {
  it("accepts a complete recipe and normalises it", () => {
    const r = validateRecipeDraft(good as any);
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.equal(r.value.category, "lifestyle");
      assert.equal(r.value.ingredients.length, 3);
    }
  });
  it("reports every problem at once", () => {
    const r = validateRecipeDraft({ ...good, title: "x", coverUrl: "http://insecure/a.jpg", ingredients: ["one"], steps: [] } as any);
    assert.equal(r.ok, false);
    if (!r.ok) assert.ok(r.errors.length >= 4);
  });
  it("requires an https cover photo", () => {
    const r = validateRecipeDraft({ ...good, coverUrl: "" } as any);
    assert.equal(r.ok, false);
  });
  it("drops duplicate and blank ingredient lines", () => {
    const r = validateRecipeDraft({ ...good, ingredients: ["Rice", "rice", "  ", "Beans", "Salt"] } as any);
    assert.equal(r.ok, true);
    if (r.ok) assert.deepEqual(r.value.ingredients, ["Rice", "rice", "Beans", "Salt"]);
  });
});

describe("sorting", () => {
  it("defaults to most viewed for unknown input", () => {
    assert.equal(parseRecipeSort("drop table"), "most_viewed");
    assert.equal(parseRecipeSort("most_liked"), "most_liked");
  });
  it("every sort has a fixed SQL fragment with no user input", () => {
    for (const v of Object.values(RECIPE_SORT_SQL)) assert.ok(!/[';]/.test(v));
  });
});

describe("payload", () => {
  it("builds the total time and the method body", () => {
    const r: any = validateRecipeDraft(good as any);
    assert.equal(recipePayload(r.value).totalTimeMin, 35);
    assert.match(recipeBody(r.value), /^1\. Rinse the rice\./);
  });
});

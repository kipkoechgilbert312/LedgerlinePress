/**
 * Recipe ordering for the homepage strip (strategy 5.7: "saved or cooked categories
 * first"). Uses the reader's recipe interests and each recipe's own cuisine, course and
 * time. Stable: recipes that match come first, the rest keep their order.
 */

export type RecipeLike = {
  cuisine?: string | null;
  course?: string | null;
  totalTimeMin?: number | null;
  title?: string | null;
  dek?: string | null;
};

/** Recipe interest values as stored in interests.ts ("recipe:<value>"). */
export function recipeMatches(r: RecipeLike, value: string): boolean {
  const cuisine = String(r.cuisine || "").toLowerCase();
  const course = String(r.course || "").toLowerCase();
  const text = `${r.title || ""} ${r.dek || ""}`.toLowerCase();
  const time = typeof r.totalTimeMin === "number" ? r.totalTimeMin : null;
  switch (value) {
    case "kenyan":
      return cuisine.includes("kenya") || cuisine.includes("east african");
    case "breakfast":
      return course.includes("breakfast");
    case "drinks":
      return course.includes("drink") || course.includes("beverage");
    case "baking":
      return course.includes("bak") || course.includes("dessert");
    case "quick-meals":
      return time !== null && time > 0 && time <= 30;
    case "vegetarian":
      return text.includes("vegetarian") || text.includes("veggie") || text.includes("vegan");
    default:
      return false;
  }
}

export function preferRecipes<T extends RecipeLike>(items: readonly T[], interestValues: readonly string[]): T[] {
  if (!interestValues.length) return [...items];
  const matches = (r: T) => interestValues.some((v) => recipeMatches(r, v));
  return [...items.filter(matches), ...items.filter((r) => !matches(r))];
}

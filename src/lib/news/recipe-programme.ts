/**
 * Recipe programme rules. Pure: no database or framework imports.
 * Recipes are stories with the recipe post format, so they reuse the existing
 * publishing, moderation and SEO pipeline.
 */

export const RECIPE_SORTS = ["most_viewed", "most_liked", "latest"] as const;
export type RecipeSort = (typeof RECIPE_SORTS)[number];

export const RECIPE_SORT_LABELS: Record<RecipeSort, string> = {
  most_viewed: "Most Viewed",
  most_liked: "Most Liked",
  latest: "Latest",
};

/** Whitelisted ORDER BY fragments. Never built from user input. */
export const RECIPE_SORT_SQL: Record<RecipeSort, string> = {
  most_viewed: "a.views desc, coalesce(a.published_at, a.created_at) desc",
  most_liked: "(select count(*) from likes l where l.article_id = a.id) desc, coalesce(a.published_at, a.created_at) desc",
  latest: "coalesce(a.published_at, a.created_at) desc",
};

export function parseRecipeSort(v: unknown): RecipeSort {
  return (RECIPE_SORTS as readonly string[]).includes(String(v)) ? (String(v) as RecipeSort) : "most_viewed";
}

export type RecipeDraft = {
  title: string;
  dek: string;
  category: string;
  coverUrl: string;
  prepTimeMin: number;
  cookTimeMin: number;
  servings: number;
  difficulty: "easy" | "medium" | "hard";
  cuisine: string;
  course: string;
  ingredients: string[];
  steps: string[];
  tips: string;
  nutritionNote: string;
  submit: boolean;
};

const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const list = (v: unknown, max: number, limit: number) =>
  (Array.isArray(v) ? v : String(v ?? "").split("\n"))
    .map((x) => clean(x, max))
    .filter(Boolean)
    .filter((x, i, a) => a.indexOf(x) === i)
    .slice(0, limit);

/** Validates and normalises a submission. Returns every problem found, not just the first. */
export function validateRecipeDraft(
  raw: Record<string, unknown>,
): { ok: true; value: RecipeDraft } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const title = clean(raw.title, 120);
  const dek = clean(raw.dek, 240);
  const coverUrl = clean(raw.coverUrl, 500);
  const category = clean(raw.category, 40) || "lifestyle";
  const prep = Math.trunc(Number(raw.prepTimeMin) || 0);
  const cook = Math.trunc(Number(raw.cookTimeMin) || 0);
  const servings = Math.trunc(Number(raw.servings) || 0);
  const difficulty = (["easy", "medium", "hard"] as const).includes(raw.difficulty as any)
    ? (raw.difficulty as RecipeDraft["difficulty"])
    : "easy";
  const ingredients = list(raw.ingredients, 200, 40);
  const steps = list(raw.steps, 600, 30);

  if (title.length < 5) errors.push("Give the recipe a title of at least 5 characters.");
  if (dek.length < 10) errors.push("Add a short description of at least 10 characters.");
  if (!/^https:\/\//.test(coverUrl)) errors.push("Add a cover photo. It is required for every recipe.");
  if (prep < 0 || prep > 600) errors.push("Preparation time must be between 0 and 600 minutes.");
  if (cook < 0 || cook > 600) errors.push("Cooking time must be between 0 and 600 minutes.");
  if (prep + cook <= 0) errors.push("Enter a preparation or cooking time.");
  if (servings < 1 || servings > 50) errors.push("Servings must be between 1 and 50.");
  if (ingredients.length < 3) errors.push("List at least three ingredients.");
  if (steps.length < 2) errors.push("Write at least two method steps.");

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      title,
      dek,
      category,
      coverUrl,
      prepTimeMin: prep,
      cookTimeMin: cook,
      servings,
      difficulty,
      cuisine: clean(raw.cuisine, 60),
      course: clean(raw.course, 60),
      ingredients,
      steps,
      tips: clean(raw.tips, 1200),
      nutritionNote: clean(raw.nutritionNote, 300),
      submit: raw.submit === true,
    },
  };
}

/** Recipe payload in the shape the existing recipe parser and schema builder expect. */
export function recipePayload(d: RecipeDraft) {
  return {
    prepTimeMin: d.prepTimeMin,
    cookTimeMin: d.cookTimeMin,
    totalTimeMin: d.prepTimeMin + d.cookTimeMin,
    servings: d.servings,
    difficulty: d.difficulty,
    cuisine: d.cuisine,
    course: d.course,
    calories: 0,
    ingredients: d.ingredients,
    steps: d.steps,
    tips: d.tips,
    nutritionNote: d.nutritionNote,
  };
}

/** Story body for a recipe: the method as numbered text, so the article still reads well without the recipe card. */
export function recipeBody(d: RecipeDraft): string {
  return d.steps.map((s, i) => `${i + 1}. ${s}`).join("\n\n");
}

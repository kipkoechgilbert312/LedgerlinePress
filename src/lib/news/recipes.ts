/**
 * Recipe post format (Varient-style structured recipes) + Recipe schema.org for Google.
 */
export type RecipeData = {
  prepTimeMin: number;
  cookTimeMin: number;
  totalTimeMin: number;
  servings: number;
  difficulty: "easy" | "medium" | "hard" | "";
  cuisine: string;
  course: string; // breakfast, dinner, dessert…
  calories: number;
  ingredients: string[];
  steps: string[];
  tips: string;
  nutritionNote: string;
};

export const EMPTY_RECIPE: RecipeData = {
  prepTimeMin: 15,
  cookTimeMin: 30,
  totalTimeMin: 45,
  servings: 4,
  difficulty: "easy",
  cuisine: "",
  course: "",
  calories: 0,
  ingredients: [""],
  steps: [""],
  tips: "",
  nutritionNote: "",
};

export function parseRecipe(raw: unknown): RecipeData {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!v || typeof v !== "object") return { ...EMPTY_RECIPE };
    const o = v as Record<string, any>;
    const ingredients = Array.isArray(o.ingredients)
      ? o.ingredients.map((x) => String(x).trim()).filter(Boolean).slice(0, 60)
      : [];
    const steps = Array.isArray(o.steps)
      ? o.steps.map((x) => String(x).trim()).filter(Boolean).slice(0, 40)
      : [];
    const diff = String(o.difficulty || "");
    return {
      prepTimeMin: Math.max(0, Number(o.prepTimeMin) || 0),
      cookTimeMin: Math.max(0, Number(o.cookTimeMin) || 0),
      totalTimeMin: Math.max(0, Number(o.totalTimeMin) || 0),
      servings: Math.max(1, Number(o.servings) || 1),
      difficulty: (["easy", "medium", "hard"].includes(diff) ? diff : "") as RecipeData["difficulty"],
      cuisine: String(o.cuisine || "").slice(0, 80),
      course: String(o.course || "").slice(0, 80),
      calories: Math.max(0, Number(o.calories) || 0),
      ingredients: ingredients.length ? ingredients : [""],
      steps: steps.length ? steps : [""],
      tips: String(o.tips || "").slice(0, 2000),
      nutritionNote: String(o.nutritionNote || "").slice(0, 500),
    };
  } catch {
    return { ...EMPTY_RECIPE };
  }
}

export function recipeToIsoDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `PT${m}M`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `PT${h}H${rem}M` : `PT${h}H`;
}

/** Google-friendly Recipe structured data */
export function buildRecipeJsonLd(input: {
  title: string;
  description: string;
  image?: string | string[];
  authorName: string;
  datePublished: string;
  canonical: string;
  siteName: string;
  recipe: RecipeData;
}): Record<string, any> {
  const r = input.recipe;
  const images = Array.isArray(input.image)
    ? input.image.filter(Boolean)
    : input.image
      ? [input.image]
      : [];
  const ld: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: input.title,
    description: input.description,
    author: { "@type": "Person", name: input.authorName },
    datePublished: input.datePublished,
    mainEntityOfPage: input.canonical,
    recipeYield: String(r.servings),
    recipeIngredient: r.ingredients.filter(Boolean),
    recipeInstructions: r.steps.filter(Boolean).map((text, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text,
    })),
    publisher: { "@type": "Organization", name: input.siteName },
  };
  if (images.length) ld.image = images.length === 1 ? images[0] : images;
  if (r.prepTimeMin) ld.prepTime = recipeToIsoDuration(r.prepTimeMin);
  if (r.cookTimeMin) ld.cookTime = recipeToIsoDuration(r.cookTimeMin);
  if (r.totalTimeMin || r.prepTimeMin || r.cookTimeMin) {
    ld.totalTime = recipeToIsoDuration(r.totalTimeMin || r.prepTimeMin + r.cookTimeMin);
  }
  if (r.cuisine) ld.recipeCuisine = r.cuisine;
  if (r.course) ld.recipeCategory = r.course;
  if (r.calories > 0) {
    ld.nutrition = {
      "@type": "NutritionInformation",
      calories: `${r.calories} calories`,
    };
  }
  if (r.tips) ld.notes = r.tips;
  return ld;
}

export function isRecipeRole(role: string): boolean {
  return role === "recipe_chef";
}

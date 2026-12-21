import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
//#region src/lib/news/recipes.ts
var recipes_exports = /* @__PURE__ */ __exportAll({
	EMPTY_RECIPE: () => EMPTY_RECIPE,
	buildRecipeJsonLd: () => buildRecipeJsonLd,
	isRecipeRole: () => isRecipeRole,
	parseRecipe: () => parseRecipe,
	recipeToIsoDuration: () => recipeToIsoDuration
});
var EMPTY_RECIPE = {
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
	nutritionNote: ""
};
function parseRecipe(raw) {
	try {
		const v = typeof raw === "string" ? JSON.parse(raw) : raw;
		if (!v || typeof v !== "object") return { ...EMPTY_RECIPE };
		const o = v;
		const ingredients = Array.isArray(o.ingredients) ? o.ingredients.map((x) => String(x).trim()).filter(Boolean).slice(0, 60) : [];
		const steps = Array.isArray(o.steps) ? o.steps.map((x) => String(x).trim()).filter(Boolean).slice(0, 40) : [];
		const diff = String(o.difficulty || "");
		return {
			prepTimeMin: Math.max(0, Number(o.prepTimeMin) || 0),
			cookTimeMin: Math.max(0, Number(o.cookTimeMin) || 0),
			totalTimeMin: Math.max(0, Number(o.totalTimeMin) || 0),
			servings: Math.max(1, Number(o.servings) || 1),
			difficulty: [
				"easy",
				"medium",
				"hard"
			].includes(diff) ? diff : "",
			cuisine: String(o.cuisine || "").slice(0, 80),
			course: String(o.course || "").slice(0, 80),
			calories: Math.max(0, Number(o.calories) || 0),
			ingredients: ingredients.length ? ingredients : [""],
			steps: steps.length ? steps : [""],
			tips: String(o.tips || "").slice(0, 2e3),
			nutritionNote: String(o.nutritionNote || "").slice(0, 500)
		};
	} catch {
		return { ...EMPTY_RECIPE };
	}
}
function recipeToIsoDuration(minutes) {
	const m = Math.max(0, Math.round(minutes));
	if (m < 60) return `PT${m}M`;
	const h = Math.floor(m / 60);
	const rem = m % 60;
	return rem ? `PT${h}H${rem}M` : `PT${h}H`;
}
/** Google-friendly Recipe structured data */
function buildRecipeJsonLd(input) {
	const r = input.recipe;
	const images = Array.isArray(input.image) ? input.image.filter(Boolean) : input.image ? [input.image] : [];
	const ld = {
		"@context": "https://schema.org",
		"@type": "Recipe",
		name: input.title,
		description: input.description,
		author: {
			"@type": "Person",
			name: input.authorName
		},
		datePublished: input.datePublished,
		mainEntityOfPage: input.canonical,
		recipeYield: String(r.servings),
		recipeIngredient: r.ingredients.filter(Boolean),
		recipeInstructions: r.steps.filter(Boolean).map((text, i) => ({
			"@type": "HowToStep",
			position: i + 1,
			text
		})),
		publisher: {
			"@type": "Organization",
			name: input.siteName
		}
	};
	if (images.length) ld.image = images.length === 1 ? images[0] : images;
	if (r.prepTimeMin) ld.prepTime = recipeToIsoDuration(r.prepTimeMin);
	if (r.cookTimeMin) ld.cookTime = recipeToIsoDuration(r.cookTimeMin);
	if (r.totalTimeMin || r.prepTimeMin || r.cookTimeMin) ld.totalTime = recipeToIsoDuration(r.totalTimeMin || r.prepTimeMin + r.cookTimeMin);
	if (r.cuisine) ld.recipeCuisine = r.cuisine;
	if (r.course) ld.recipeCategory = r.course;
	if (r.calories > 0) ld.nutrition = {
		"@type": "NutritionInformation",
		calories: `${r.calories} calories`
	};
	if (r.tips) ld.notes = r.tips;
	return ld;
}
function isRecipeRole(role) {
	return role === "recipe_chef";
}
//#endregion
export { isRecipeRole as n, recipes_exports as r, EMPTY_RECIPE as t };

//# sourceMappingURL=recipes-V1H50Og8.js.map
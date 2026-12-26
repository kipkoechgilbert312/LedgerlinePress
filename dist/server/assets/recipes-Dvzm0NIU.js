import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
//#region src/lib/news/recipes.ts
var recipes_exports = /* @__PURE__ */ __exportAll({
	EMPTY_RECIPE: () => EMPTY_RECIPE,
	buildRecipeHubJsonLd: () => buildRecipeHubJsonLd,
	buildRecipeJsonLd: () => buildRecipeJsonLd,
	isRecipeRole: () => isRecipeRole,
	parseRecipe: () => parseRecipe,
	recipeToIsoDuration: () => recipeToIsoDuration,
	validateRecipeForPublish: () => validateRecipeForPublish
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
/**
* Validate recipe structured data before publish / submit.
* Google Recipe rich results need name, image, ingredients, instructions at minimum.
*/
function validateRecipeForPublish(recipe, meta) {
	const issues = [];
	const ings = (recipe.ingredients || []).map((x) => String(x).trim()).filter(Boolean);
	const steps = (recipe.steps || []).map((x) => String(x).trim()).filter(Boolean);
	if (!String(meta.title || "").trim() || String(meta.title).trim().length < 8) issues.push({
		field: "title",
		message: "Recipe title must be at least 8 characters for SEO.",
		severity: "error"
	});
	if ((meta.imageCount ?? 0) < 1) issues.push({
		field: "image",
		message: "Add at least one recipe photo (Google Recipe rich results require an image).",
		severity: "error"
	});
	if (ings.length < 2) issues.push({
		field: "ingredients",
		message: "Add at least 2 ingredients.",
		severity: "error"
	});
	if (steps.length < 2) issues.push({
		field: "steps",
		message: "Add at least 2 method steps.",
		severity: "error"
	});
	if (!recipe.servings || recipe.servings < 1) issues.push({
		field: "servings",
		message: "Servings must be at least 1.",
		severity: "error"
	});
	if ((recipe.totalTimeMin || recipe.prepTimeMin + recipe.cookTimeMin) < 1) issues.push({
		field: "time",
		message: "Set prep and/or cook time (helps Google and readers).",
		severity: "warning"
	});
	if (!recipe.cuisine) issues.push({
		field: "cuisine",
		message: "Cuisine helps discovery (optional but recommended).",
		severity: "warning"
	});
	if (!recipe.course) issues.push({
		field: "course",
		message: "Course (breakfast, dinner…) helps SEO categories.",
		severity: "warning"
	});
	if (!String(meta.description || "").trim()) issues.push({
		field: "description",
		message: "Add a short description/dek for SEO snippets.",
		severity: "warning"
	});
	return {
		ok: issues.filter((i) => i.severity === "error").length === 0,
		issues
	};
}
/** Google-friendly Recipe structured data (rich results eligible). */
function buildRecipeJsonLd(input) {
	const r = input.recipe;
	const images = Array.isArray(input.image) ? input.image.filter(Boolean) : input.image ? [input.image] : [];
	const totalMin = r.totalTimeMin || r.prepTimeMin + r.cookTimeMin;
	const ld = {
		"@context": "https://schema.org",
		"@type": "Recipe",
		name: input.title,
		description: input.description,
		author: {
			"@type": "Person",
			name: input.authorName || "Recipe chef"
		},
		datePublished: input.datePublished || void 0,
		dateModified: input.dateModified || input.datePublished || void 0,
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": input.canonical
		},
		url: input.canonical,
		recipeYield: String(r.servings),
		recipeIngredient: r.ingredients.filter(Boolean),
		recipeInstructions: r.steps.filter(Boolean).map((text, i) => ({
			"@type": "HowToStep",
			position: i + 1,
			name: `Step ${i + 1}`,
			text
		})),
		publisher: {
			"@type": "Organization",
			name: input.siteName,
			logo: {
				"@type": "ImageObject",
				url: "/logo.svg"
			}
		},
		isAccessibleForFree: true
	};
	if (images.length) ld.image = images.length === 1 ? images[0] : images;
	if (r.prepTimeMin) ld.prepTime = recipeToIsoDuration(r.prepTimeMin);
	if (r.cookTimeMin) ld.cookTime = recipeToIsoDuration(r.cookTimeMin);
	if (totalMin) ld.totalTime = recipeToIsoDuration(totalMin);
	if (r.cuisine) ld.recipeCuisine = r.cuisine;
	if (r.course) ld.recipeCategory = r.course;
	if (r.difficulty) ld.keywords = [
		r.difficulty,
		r.cuisine,
		r.course
	].filter(Boolean).join(", ");
	if (input.keywords?.length) ld.keywords = [.../* @__PURE__ */ new Set([...ld.keywords ? String(ld.keywords).split(", ") : [], ...input.keywords])].join(", ");
	if (r.calories > 0) ld.nutrition = {
		"@type": "NutritionInformation",
		calories: `${r.calories} calories`
	};
	if (r.tips) ld.notes = r.tips;
	if (input.aggregateRating && input.aggregateRating.ratingCount > 0) ld.aggregateRating = {
		"@type": "AggregateRating",
		ratingValue: input.aggregateRating.ratingValue,
		ratingCount: input.aggregateRating.ratingCount
	};
	return ld;
}
/** CollectionPage / ItemList for the recipes hub (indexable discovery). */
function buildRecipeHubJsonLd(input) {
	return [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: `Recipes · ${input.siteName}`,
		description: input.description,
		url: input.canonical,
		isPartOf: {
			"@type": "WebSite",
			name: input.siteName
		},
		mainEntity: {
			"@type": "ItemList",
			itemListElement: input.items.slice(0, 30).map((it, i) => ({
				"@type": "ListItem",
				position: i + 1,
				url: it.url,
				name: it.name,
				...it.image ? { image: it.image } : {}
			}))
		}
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Home",
			item: "/"
		}, {
			"@type": "ListItem",
			position: 2,
			name: "Recipes",
			item: input.canonical
		}]
	}];
}
function isRecipeRole(role) {
	return role === "recipe_chef";
}
//#endregion
export { recipes_exports as a, parseRecipe as i, buildRecipeHubJsonLd as n, validateRecipeForPublish as o, isRecipeRole as r, EMPTY_RECIPE as t };

//# sourceMappingURL=recipes-Dvzm0NIU.js.map
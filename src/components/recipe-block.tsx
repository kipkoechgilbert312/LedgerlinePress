import type { RecipeData } from "@/lib/news/recipes";

export function RecipeBlock({ recipe }: { recipe: RecipeData }) {
  if (!recipe) return null;
  const total = recipe.totalTimeMin || recipe.prepTimeMin + recipe.cookTimeMin;
  return (
    <div className="my-8 overflow-hidden rounded-xl border border-line bg-card">
      <div className="border-b border-line bg-claret/10 px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-widest text-claret">Recipe</p>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          {recipe.prepTimeMin ? <span><strong>Prep</strong> {recipe.prepTimeMin} min</span> : null}
          {recipe.cookTimeMin ? <span><strong>Cook</strong> {recipe.cookTimeMin} min</span> : null}
          {total ? <span><strong>Total</strong> {total} min</span> : null}
          {recipe.servings ? <span><strong>Serves</strong> {recipe.servings}</span> : null}
          {recipe.difficulty ? <span className="capitalize"><strong>Level</strong> {recipe.difficulty}</span> : null}
          {recipe.cuisine ? <span><strong>Cuisine</strong> {recipe.cuisine}</span> : null}
          {recipe.course ? <span><strong>Course</strong> {recipe.course}</span> : null}
          {recipe.calories ? <span><strong>Cal</strong> ~{recipe.calories}</span> : null}
        </div>
      </div>
      <div className="grid gap-6 p-4 sm:grid-cols-2">
        <div>
          <h3 className="font-serif text-xl font-semibold">Ingredients</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {recipe.ingredients.filter(Boolean).map((ing, i) => (
              <li key={i}>{ing}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-serif text-xl font-semibold">Method</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
            {recipe.steps.filter(Boolean).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
      {recipe.tips ? (
        <div className="border-t border-line px-4 py-3 text-sm">
          <strong>Tips:</strong> {recipe.tips}
        </div>
      ) : null}
      {recipe.nutritionNote ? (
        <div className="border-t border-line px-4 py-3 text-xs text-mute">{recipe.nutritionNote}</div>
      ) : null}
    </div>
  );
}

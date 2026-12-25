import type { RecipeData } from "@/lib/news/recipes";

/**
 * Enticing, "yummy" recipe card for story pages — times, servings, ingredients & method.
 */
export function RecipeBlock({ recipe }: { recipe: RecipeData }) {
  if (!recipe) return null;
  const total = recipe.totalTimeMin || recipe.prepTimeMin + recipe.cookTimeMin;
  return (
    <div className="my-10 overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-b from-amber-50/80 via-white to-orange-50/40 shadow-lg shadow-amber-900/5">
      <div className="relative border-b border-amber-200/70 bg-gradient-to-r from-amber-700 via-orange-600 to-rose-700 px-5 py-5 text-white sm:px-7">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.25),transparent_55%)]" />
        <p className="relative text-[11px] font-bold uppercase tracking-[0.22em] text-amber-100">
          Kitchen · Recipe card
        </p>
        <p className="relative mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
          Cook this dish
        </p>
        <div className="relative mt-4 flex flex-wrap gap-2">
          {recipe.prepTimeMin ? (
            <StatPill label="Prep" value={`${recipe.prepTimeMin} min`} />
          ) : null}
          {recipe.cookTimeMin ? (
            <StatPill label="Cook" value={`${recipe.cookTimeMin} min`} />
          ) : null}
          {total ? <StatPill label="Total" value={`${total} min`} /> : null}
          {recipe.servings ? <StatPill label="Serves" value={String(recipe.servings)} /> : null}
          {recipe.difficulty ? (
            <StatPill label="Level" value={recipe.difficulty} />
          ) : null}
          {recipe.cuisine ? <StatPill label="Cuisine" value={recipe.cuisine} /> : null}
          {recipe.course ? <StatPill label="Course" value={recipe.course} /> : null}
          {recipe.calories ? <StatPill label="Cal" value={`~${recipe.calories}`} /> : null}
        </div>
      </div>

      <div className="grid gap-0 sm:grid-cols-2">
        <div className="border-b border-amber-100 p-5 sm:border-b-0 sm:border-r sm:p-7">
          <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-amber-950">
            <span className="text-amber-600">◈</span> Ingredients
          </h3>
          <ul className="mt-4 space-y-2.5">
            {recipe.ingredients.filter(Boolean).map((ing, i) => (
              <li key={i} className="flex gap-3 text-sm leading-snug text-slate-800">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-amber-500 to-orange-600" />
                <span>{ing}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 sm:p-7">
          <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-amber-950">
            <span className="text-orange-600">◆</span> Method
          </h3>
          <ol className="mt-4 space-y-4">
            {recipe.steps.filter(Boolean).map((step, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-800">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-orange-700 text-xs font-bold text-white shadow-sm">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {recipe.tips ? (
        <div className="border-t border-amber-100 bg-amber-50/50 px-5 py-4 text-sm text-amber-950 sm:px-7">
          <strong className="text-amber-800">Chef tip:</strong> {recipe.tips}
        </div>
      ) : null}
      {recipe.nutritionNote ? (
        <div className="border-t border-amber-100 px-5 py-3 text-xs text-slate-500 sm:px-7">
          {recipe.nutritionNote}
        </div>
      ) : null}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur capitalize">
      <span className="text-amber-100/80 font-medium normal-case">{label}</span>
      <span>{value}</span>
    </span>
  );
}

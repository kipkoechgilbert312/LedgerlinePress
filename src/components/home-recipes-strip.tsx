/**
 * Homepage recipe strip — yummy recipe cards pulled live from the kitchen.
 * Round-robin rotation happens on the server; renders nothing when empty.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getHomeRecipesFn } from "@/lib/news/recipes-function";
import { OptimizedImage } from "@/components/optimized-image";

type HomeRecipe = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  imageUrl: string;
  authorName: string;
  totalTimeMin: number;
  difficulty: string;
  cuisine: string;
  course: string;
  likes: number;
};

export function HomeRecipesStrip() {
  const [items, setItems] = useState<HomeRecipe[]>([]);

  useEffect(() => {
    let cancelled = false;
    void getHomeRecipesFn()
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) setItems(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!items.length) return null;

  return (
    <section aria-labelledby="home-recipes-title" className="mb-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-700">Ledgerline kitchen</p>
          <h2 id="home-recipes-title" className="font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl">
            Yummy recipes to cook today
          </h2>
        </div>
        <Link to="/recipes" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline">
          All recipes →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((r) => (
          <Link
            key={r.id}
            to="/story/$slug"
            params={{ slug: r.slug }}
            className="group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-amber-50">
              {r.imageUrl ? (
                <OptimizedImage
                  src={r.imageUrl}
                  alt={`${r.title} — recipe photo`}
                  width={480}
                  height={360}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 via-orange-100 to-rose-200 font-serif text-4xl font-bold text-orange-500/80">
                  {(r.title || "·").slice(0, 1)}
                </div>
              )}
              {r.totalTimeMin ? (
                <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-orange-900 shadow-sm">
                  ⏱ {r.totalTimeMin} min
                </span>
              ) : null}
            </div>
            <div className="p-3 sm:p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-orange-800/70">
                {[r.difficulty, r.cuisine || r.course].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-1 font-serif text-[15px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">
                {r.title}
              </p>
              <p className="mt-2 text-[11px] font-medium text-slate-400">
                {r.authorName}
                {r.likes ? ` · ♥ ${r.likes}` : ""}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

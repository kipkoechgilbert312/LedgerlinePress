/**
 * Homepage recipe strip — yummy recipe cards pulled live from the kitchen.
 * Round-robin rotation happens on the server; renders nothing when empty.
 */
import { T } from "@/lib/site-copy";
import { preferRecipes } from "@/lib/news/recipe-order";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getHomeRecipesFn } from "@/lib/news/recipes-function";
import { listRecipeCategoriesFn } from "@/lib/news/recipe-admin-function";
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

export function HomeRecipesStrip({ preferred = [] }: { preferred?: string[] } = {}) {
  const [items, setItems] = useState<HomeRecipe[]>([]);
  const [cats, setCats] = useState<{ slug: string; label: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    void getHomeRecipesFn()
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) setItems(rows);
      })
      .catch(() => null);
    void listRecipeCategoriesFn()
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) {
          setCats(rows.filter((c: any) => c.enabled !== false).map((c: any) => ({ slug: String(c.slug), label: String(c.label) })));
        }
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!items.length && !cats.length) return null;
  const shown: HomeRecipe[] = preferRecipes<HomeRecipe>(items, preferred);

  return (
    <section aria-labelledby="home-recipes-title" className="mb-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-700"><T k="homerecipesstrip_ledgerline_kitchen" /></p>
          <h2 id="home-recipes-title" className="font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl"><T k="homerecipesstrip_yummy_recipes_to_cook_today" />{" "}</h2>
        </div>
        <Link to="/recipes" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline"><T k="homerecipesstrip_all_recipes" />{" "}</Link>
      </div>

      {cats.length ? (
        <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
          {cats.map((c: { slug: string; label: string }) => (
            <Link
              key={c.slug}
              to="/recipes"
              className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-900 no-underline transition hover:bg-orange-100"
            >
              {c.label}
            </Link>
          ))}
        </div>
      ) : null}

      {shown.length ? (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {shown.map((r) => (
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
                  ⏱ {r.totalTimeMin}{" "}<T k="homerecipesstrip_min" />{" "}</span>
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
      ) : null}
    </section>
  );
}

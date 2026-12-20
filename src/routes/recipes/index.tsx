import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getRecipeProgrammeFn, listPublicRecipesFn } from "@/lib/news/recipe-programme-function";
import { RECIPE_SORTS, RECIPE_SORT_LABELS, type RecipeSort } from "@/lib/news/recipe-programme";
import { pageMeta } from "@/lib/news/seo-engine";

export const Route = createFileRoute("/recipes/")({
  head: () =>
    pageMeta({
      title: "Recipes · LedgerlinePress",
      description: "Tested home recipes from LedgerlinePress creators, ranked by readers.",
      path: "/recipes",
    }),
  component: RecipesPage,
});

function RecipeCard({ r }: { r: any }) {
  return (
    <Link
      to="/story/$slug"
      params={{ slug: r.slug }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white no-underline shadow-[0_1px_2px_rgba(7,21,45,0.05)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(18,54,106,0.28)]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5F8FC]">
        {r.cover ? (
          <img src={r.cover} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-3xl text-[#12366A]/40">{r.title.slice(0, 1)}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#176BFF] sm:text-[11px]">{r.category || "Recipe"}</p>
        <h3 className="mt-1 font-serif text-[15px] font-semibold leading-snug text-[#07152D] group-hover:text-[#12366A] sm:text-[17px]">{r.title}</h3>
        <p className="mt-1 hidden text-xs text-[#64748B] sm:block">
          {[r.totalTimeMin ? `${r.totalTimeMin} min` : "", r.servings ? `${r.servings} servings` : "", r.difficulty].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] text-[#64748B]">
          <span>{r.views.toLocaleString()} views</span>
          <span>{r.likes.toLocaleString()} likes</span>
        </div>
        <p className="mt-1 hidden truncate text-[11px] text-[#94A3B8] sm:block">{r.authorName} · {r.publishedOn}</p>
      </div>
    </Link>
  );
}

function RecipesPage() {
  const { user } = useCurrentUserState();
  const [sort, setSort] = useState<RecipeSort>("most_viewed");
  const [recipes, setRecipes] = useState<any[] | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    void getRecipeProgrammeFn().then((s: any) => setEnabled(s?.authorRecipesEnabled === true)).catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setRecipes(null);
    void listPublicRecipesFn({ data: { sort, limit: 24 } })
      .then((rows: any) => {
        if (!cancelled) setRecipes(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setRecipes([]);
      });
    return () => {
      cancelled = true;
    };
  }, [sort]);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">Kitchen</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#07152D] sm:text-4xl">Recipes</h1>
            <p className="mt-1 text-sm text-[#64748B]">Home cooking from LedgerlinePress creators, ranked by what readers choose.</p>
          </div>
          {enabled && user ? (
            <Link to="/recipes/submit" className={btnClass + " bg-[#176BFF] text-white hover:bg-[#12366A]"}>
              Submit a recipe
            </Link>
          ) : null}
        </div>

        <nav aria-label="Sort recipes" className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {RECIPE_SORTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => setSort(s)}
              className={
                "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-[13px] " +
                (sort === s ? "bg-[#07152D] text-white" : "border border-slate-200 bg-white text-[#12366A] hover:border-[#176BFF]/50")
              }
            >
              {RECIPE_SORT_LABELS[s]}
            </button>
          ))}
        </nav>

        <div className="mt-5">
          {recipes === null ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : recipes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-[#64748B]">
              No recipes published yet. Creators can submit recipes once they are opened for authors.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {recipes.map((r) => (
                <RecipeCard key={r.id} r={r} />
              ))}
            </div>
          )}
        </div>
      </div>
    </SiteFrame>
  );
}

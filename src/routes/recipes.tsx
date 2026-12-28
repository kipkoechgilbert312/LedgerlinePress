import { withRule } from "@/lib/news/seo-page";
/**
 * Recipes kitchen — recipe cards only. No call-to-action blocks on this page:
 * sections (most read, most viewed, quick wins, …) are all admin/engagement driven.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getRecipeHubSectionsFn } from "@/lib/news/recipes-function";
import { relativeTime } from "@/lib/news/format";
import { OptimizedImage } from "@/components/optimized-image";
import { buildRecipeHubJsonLd } from "@/lib/news/recipes";

export const Route = createFileRoute("/recipes")({
  head: ({ matches }) => withRule("/recipes", matches, {
    meta: [
      { title: "Recipes kitchen · Cook, learn & share · LedgerlinePress" },
      {
        name: "description",
        content:
          "Trending recipes, most-read dishes, quick weeknight wins and chef picks — cook, learn and share on LedgerlinePress. Recipes with ingredients, method and photos.",
      },
      { name: "robots", content: "index,follow,max-image-preview:large,max-snippet:-1" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Recipes kitchen · LedgerlinePress" },
      {
        property: "og:description",
        content: "Yummy, structured recipes with photos — discoverable cooking guides from LedgerlinePress.",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/recipes" }],
  }),
  component: RecipesKitchenPage,
});

type Card = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  imageUrl: string;
  authorName: string;
  publishedAt: string | null;
  views: number;
  likes: number;
  shares: number;
  cuisine: string;
  course: string;
  difficulty: string;
  totalTimeMin: number;
  servings: number;
};

type Section = {
  key: string;
  title: string;
  subtitle: string;
  layout: string;
  stories: Card[];
};

function RecipesKitchenPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void getRecipeHubSectionsFn()
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) setSections(rows);
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-6xl px-3 pb-16 pt-6 sm:px-4 sm:pt-8">
        <header className="mb-8 border-b border-amber-100 pb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-700">Ledgerline kitchen</p>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Recipes that make you want to cook
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Trending plates, most-read classics, quick weeknight wins and chef picks — with ingredients, method and photos on every recipe.
          </p>
        </header>

        {sections.length ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                buildRecipeHubJsonLd({
                  siteName: "LedgerlinePress",
                  canonical: "/recipes",
                  description: "Trending recipes, most-read dishes and chef picks on LedgerlinePress.",
                  items: sections
                    .flatMap((s) => s.stories)
                    .slice(0, 24)
                    .map((st) => ({
                      name: st.title,
                      url: `/story/${st.slug}`,
                      image: st.imageUrl || undefined,
                    })),
                }),
              ).replace(/</g, "\\u003c"),
            }}
          />
        ) : null}

        {loading ? <p className="mt-12 text-center text-sm text-slate-500">Warming the oven…</p> : null}

        {!loading && !sections.length ? (
          <p className="mt-12 text-center text-sm text-slate-500">New recipes are cooking. Check back soon.</p>
        ) : null}

        <div className="space-y-12">
          {sections.map((sec, idx) => (
            <section
              key={sec.key}
              aria-labelledby={`rk-${sec.key}`}
              className={
                idx % 2 === 1
                  ? "rounded-3xl border border-amber-100 bg-gradient-to-b from-amber-50/60 to-white p-4 sm:p-6"
                  : "rounded-3xl border border-orange-100/80 bg-white p-4 shadow-sm sm:p-6"
              }
            >
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-amber-100 pb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange-700/80">
                    {idx % 3 === 0 ? "Kitchen desk" : idx % 3 === 1 ? "Reader favourites" : "Chef circle"}
                  </p>
                  <h2 id={`rk-${sec.key}`} className="mt-0.5 font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {sec.title}
                  </h2>
                  {sec.subtitle ? <p className="mt-1 text-sm text-slate-500">{sec.subtitle}</p> : null}
                </div>
              </div>

              {sec.layout === "lead" ? (
                <LeadRecipes stories={sec.stories} />
              ) : sec.layout === "compact" ? (
                <CompactRecipes stories={sec.stories} numbered />
              ) : (
                <GridRecipes stories={sec.stories} />
              )}
            </section>
          ))}
        </div>
      </div>
    </SiteFrame>
  );
}

function RecipeMeta({ c }: { c: Card }) {
  const bits = [
    c.totalTimeMin ? `${c.totalTimeMin} min` : null,
    c.difficulty || null,
    c.cuisine || null,
    c.course || null,
  ].filter(Boolean);
  return (
    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-orange-800/70">
      {bits.join(" · ")}
      {c.publishedAt ? ` · ${relativeTime(c.publishedAt)}` : ""}
    </p>
  );
}

function Thumb({ src, title, priority = false }: { src: string; title: string; priority?: boolean }) {
  if (src) {
    return (
      <OptimizedImage
        src={src}
        alt={title ? `${title} — recipe photo` : "Recipe photo"}
        width={640}
        height={480}
        priority={priority}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 via-orange-100 to-rose-200 font-serif text-4xl font-bold text-orange-500/80">
      {(title || "·").slice(0, 1)}
    </div>
  );
}

function TimeBadge({ minutes }: { minutes: number }) {
  if (!minutes) return null;
  return (
    <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-orange-900 shadow-sm">
      ⏱ {minutes} min
    </span>
  );
}

function GridRecipes({ stories }: { stories: Card[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((st) => (
        <Link
          key={st.id}
          to="/story/$slug"
          params={{ slug: st.slug }}
          className="group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-amber-50">
            <Thumb src={st.imageUrl} title={st.title} />
            <TimeBadge minutes={st.totalTimeMin} />
          </div>
          <div className="p-4">
            <RecipeMeta c={st} />
            <p className="mt-1 font-serif text-[16px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">
              {st.title}
            </p>
            {st.dek ? <p className="mt-1 text-xs text-slate-500 line-clamp-2">{st.dek}</p> : null}
            <p className="mt-2 text-[11px] font-medium text-slate-400">
              {st.authorName}
              {st.likes ? ` · ♥ ${st.likes}` : ""}
              {st.views ? ` · ${st.views} views` : ""}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function LeadRecipes({ stories }: { stories: Card[] }) {
  const lead = stories[0];
  const rest = stories.slice(1, 5);
  if (!lead) return null;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Link
        to="/story/$slug"
        params={{ slug: lead.slug }}
        className="group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-amber-50">
          <Thumb src={lead.imageUrl} title={lead.title} priority />
          <TimeBadge minutes={lead.totalTimeMin} />
        </div>
        <div className="p-5">
          <RecipeMeta c={lead} />
          <p className="mt-1 font-serif text-xl font-bold text-slate-900 line-clamp-3 group-hover:text-orange-900">{lead.title}</p>
          {lead.dek ? <p className="mt-2 text-sm text-slate-600 line-clamp-3">{lead.dek}</p> : null}
        </div>
      </Link>
      <ul className="space-y-0 divide-y divide-amber-100">
        {rest.map((st) => (
          <li key={st.id} className="py-3 first:pt-0">
            <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex gap-3 no-underline">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-amber-50 sm:h-[84px] sm:w-32">
                <Thumb src={st.imageUrl} title={st.title} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">{st.title}</p>
                <RecipeMeta c={st} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CompactRecipes({ stories, numbered }: { stories: Card[]; numbered?: boolean }) {
  return (
    <ol className="divide-y divide-amber-100">
      {stories.map((st, i) => (
        <li key={st.id}>
          <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex items-start gap-3 py-3 no-underline first:pt-0 last:pb-0">
            {numbered ? <span className="w-8 shrink-0 font-serif text-2xl font-bold leading-none text-orange-300">{i + 1}</span> : null}
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-amber-50 sm:h-[72px] sm:w-28">
              <Thumb src={st.imageUrl} title={st.title} />
            </div>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">{st.title}</span>
              <RecipeMeta c={st} />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

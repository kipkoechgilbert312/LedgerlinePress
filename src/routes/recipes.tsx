/**
 * Recipes kitchen — yummy discovery hub with many editorial-style sections.
 * Cards link to full story pages (comments, likes, shares, reactions already on /story/$slug).
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getRecipeHubSectionsFn } from "@/lib/news/recipes-function";
import { relativeTime } from "@/lib/news/format";
import { OptimizedImage } from "@/components/optimized-image";
import { buildRecipeHubJsonLd } from "@/lib/news/recipes";

export const Route = createFileRoute("/recipes")({
  head: () => ({
    meta: [
      { title: "Recipes kitchen · Cook, learn & share · LedgerlinePress" },
      {
        name: "description",
        content:
          "Trending recipes, most-read dishes, quick weeknight wins and chef picks — cook, learn and share on LedgerlinePress. Indexable recipe guides with ingredients, method and photos.",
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
        {/* Hero */}
        <header className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-amber-700 via-orange-600 to-rose-700 px-6 py-10 text-white shadow-2xl shadow-orange-900/25 sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-yellow-300/20 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-rose-400/20 blur-3xl" />
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-100">Ledgerline kitchen</p>
          <h1 className="mt-2 max-w-2xl font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Recipes that make you want to cook
          </h1>
          <p className="mt-3 max-w-xl text-sm text-amber-50/95 sm:text-base">
            Trending plates, most-read classics, quick weeknight wins and chef picks — with full ingredients, method, comments and shares on every recipe.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/author/dashboard"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-orange-900 no-underline shadow-lg"
            >
              Post a recipe & earn
            </Link>
            <Link
              to="/section/$category"
              params={{ category: "food" }}
              className="rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white no-underline backdrop-blur"
            >
              Food section
            </Link>
          </div>
        </header>

        {sections.length ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                buildRecipeHubJsonLd({
                  siteName: "LedgerlinePress",
                  canonical: "/recipes",
                  description:
                    "Trending recipes, most-read dishes and chef picks on LedgerlinePress.",
                  items: sections
                    .flatMap((s) => s.stories)
                    .slice(0, 24)
                    .map((st) => ({
                      name: st.title,
                      url: `/story/${st.slug}`,
                      image: st.imageUrl || undefined,
                    })),
                }),
              ).replace(/</g, "\u003c"),
            }}
          />
        ) : null}

        {loading ? (
          <p className="mt-12 text-center text-sm text-slate-500">Warming the oven…</p>
        ) : null}

        {!loading && !sections.length ? (
          <div className="mt-12 rounded-3xl border border-dashed border-amber-300 bg-amber-50/50 px-6 py-16 text-center">
            <p className="font-serif text-2xl font-bold text-amber-950">Kitchen opening soon</p>
            <p className="mt-2 text-sm text-amber-900/80">
              Recipe chefs can publish from the author studio. Approved recipes appear here automatically.
            </p>
            <Link
              to="/author/dashboard"
              className="mt-6 inline-flex rounded-full bg-orange-700 px-5 py-2.5 text-sm font-bold text-white no-underline"
            >
              Open author studio
            </Link>
          </div>
        ) : null}

        <div className="mt-12 space-y-12">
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
                  {sec.subtitle ? (
                    <p className="mt-1 text-sm text-slate-500">{sec.subtitle}</p>
                  ) : null}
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

        {/* CTA strip */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 text-center text-white sm:px-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">Cook · Publish · Earn</p>
          <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Authors & recipe chefs welcome</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300">
            Submit recipes with yummy photos. They go through the same review flow as articles — under review, approved, published — and earn on views, likes and shares.
          </p>
          <Link
            to="/author/dashboard"
            className="mt-6 inline-flex rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-sm font-bold text-white no-underline shadow-lg"
          >
            Start in author studio
          </Link>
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
        height={440}
        priority={priority}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100 font-serif text-3xl font-bold text-orange-400/80">
      {(title || "·").slice(0, 1)}
    </div>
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
          className="group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="aspect-[16/11] overflow-hidden bg-amber-50">
            <Thumb src={st.imageUrl} title={st.title} />
          </div>
          <div className="p-3.5">
            <RecipeMeta c={st} />
            <p className="mt-1 font-serif text-[15px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">
              {st.title}
            </p>
            {st.dek ? <p className="mt-1 text-xs text-slate-500 line-clamp-2">{st.dek}</p> : null}
            <p className="mt-2 text-[10px] font-medium text-slate-400">
              {st.authorName}
              {st.likes ? ` · ${st.likes} likes` : ""}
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
        <div className="aspect-[16/10] overflow-hidden bg-amber-50">
          <Thumb src={lead.imageUrl} title={lead.title} priority />
        </div>
        <div className="p-4">
          <RecipeMeta c={lead} />
          <p className="mt-1 font-serif text-xl font-bold text-slate-900 line-clamp-3 group-hover:text-orange-900">
            {lead.title}
          </p>
          {lead.dek ? <p className="mt-2 text-sm text-slate-600 line-clamp-3">{lead.dek}</p> : null}
        </div>
      </Link>
      <ul className="space-y-0 divide-y divide-amber-100">
        {rest.map((st) => (
          <li key={st.id} className="py-3 first:pt-0">
            <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex gap-3 no-underline">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-amber-50 sm:h-[72px] sm:w-28">
                <Thumb src={st.imageUrl} title={st.title} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">
                  {st.title}
                </p>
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
          <Link
            to="/story/$slug"
            params={{ slug: st.slug }}
            className="group flex items-start gap-3 py-3 no-underline first:pt-0 last:pb-0"
          >
            {numbered ? (
              <span className="w-8 shrink-0 font-serif text-2xl font-bold leading-none text-orange-200">
                {i + 1}
              </span>
            ) : null}
            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-amber-50 sm:h-16 sm:w-24">
              <Thumb src={st.imageUrl} title={st.title} />
            </div>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900">
                {st.title}
              </span>
              <RecipeMeta c={st} />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

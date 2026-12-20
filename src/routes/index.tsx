import { OptimizedImage } from "@/components/optimized-image";
import { LiveScoresStrip } from "@/components/football-widgets";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { AutoRotatingAd } from "@/components/ad-slot";
import { PageAd } from "@/components/page-ad";
import { DistributionPlacement } from "@/components/distribution-placement";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";
import { FairHomeFeed } from "@/components/fair-home-feed";
import { HomepageEditorialSections } from "@/components/homepage-editorial-sections";
import { getHome } from "@/lib/news/home-function";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import type { StoryCard } from "@/lib/news/types";
import { stripMarkdownPlain } from "@/components/markdown-safe";


export const Route = createFileRoute("/")({
  loader: () => getHome(),
  // Prefer SSR data immediately — no pending flash of empty homepage
  pendingMs: 0,
  staleTime: 120_000,
  gcTime: 600_000,
  head: ({ loaderData }) => {
    const name = loaderData?.chrome?.siteName ?? "LedgerlinePress";
    const desc =
      loaderData?.chrome?.tagline ??
      "News, analysis, jobs and local stories — updated continuously.";
    const title = `${name} — News, Jobs & Local Stories`;
    const origin =
      (typeof process !== "undefined" && (process.env.BETTER_AUTH_URL || process.env.SITE_URL)) ||
      "";
    const siteUrl = String(origin || "").replace(/\/$/, "") || "https://www.ledgerlinepress.com";

    // Collect up to 10 story URLs for ItemList schema (helps Google News / Discover)
    const pack: any[] = [];
    const seen = new Set<string>();
    for (const key of ["highlights", "stories", "trending", "forYou"] as const) {
      const arr = (loaderData as any)?.[key];
      if (!Array.isArray(arr)) continue;
      for (const s of arr) {
        if (!s?.slug || seen.has(s.slug)) continue;
        seen.add(s.slug);
        pack.push(s);
        if (pack.length >= 10) break;
      }
      if (pack.length >= 10) break;
    }
    if ((loaderData as any)?.lead?.slug && !seen.has((loaderData as any).lead.slug)) {
      pack.unshift((loaderData as any).lead);
    }

    const websiteLd = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name,
      url: siteUrl,
      description: desc,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    };
    const orgLd = {
      "@context": "https://schema.org",
      "@type": "NewsMediaOrganization",
      name,
      url: siteUrl,
      description: desc,
      logo: (loaderData as any)?.chrome?.logoUrl || undefined,
    };
    const itemListLd =
      pack.length > 0
        ? {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: pack.slice(0, 10).map((s: any, i: number) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${siteUrl}/story/${s.slug}`,
              name: s.title,
            })),
          }
        : null;

    const scripts = [
      { type: "application/ld+json", children: JSON.stringify(websiteLd) },
      { type: "application/ld+json", children: JSON.stringify(orgLd) },
    ];
    if (itemListLd) scripts.push({ type: "application/ld+json", children: JSON.stringify(itemListLd) });

    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { property: "og:type", content: "website" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: siteUrl },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "robots", content: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" },
        { name: "news_keywords", content: "Kenya news, Africa news, jobs, entertainment, business" },
        { name: "google-adsense-account", content: "" },
      ],
      links: [
        { rel: "alternate", type: "application/rss+xml", title: `${name} RSS`, href: "/rss.xml" },
        { rel: "preconnect", href: siteUrl },
      ],
      scripts,
    };
  },
  component: Home,
});

const SECTIONS = [
  { slug: "politics", label: "Politics" },
  { slug: "business", label: "Business" },
  { slug: "sport", label: "Sport" },
  { slug: "world", label: "World" },
  { slug: "entertainment", label: "Entertainment", href: "/entertainment" as string | undefined },
  { slug: "culture", label: "Culture" },
  { slug: "health", label: "Health" },
  { slug: "technology", label: "Technology" },
  { slug: "local", label: "Local" },
];

function storyImage(story: StoryCard | null | undefined): string {
  if (!story) return "";
  const s = story as any;
  const photos = Array.isArray(s.photos) ? s.photos : [];
  const images = Array.isArray(s.images) ? s.images : Array.isArray(s.imageUrls) ? s.imageUrls : [];
  const firstPhoto =
    typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "";
  const firstImage =
    typeof images[0] === "string" ? images[0] : images[0]?.url || images[0]?.src || "";
  const direct =
    s.imageUrl ||
    s.image_url ||
    s.heroUrl ||
    s.hero_url ||
    s.coverImage ||
    s.cover_url ||
    s.featuredImage ||
    s.featured_image ||
    s.thumbnail ||
    s.thumbnail_url ||
    s.mediaUrl ||
    s.ogImage ||
    firstPhoto ||
    firstImage ||
    "";
  if (direct && typeof direct === "string" && (direct.startsWith("http") || direct.startsWith("/"))) {
    return String(direct);
  }
  // Extract first markdown or HTML image from body when card fields are empty
  const body = String(s.body || s.content || s.excerpt || s.summary || "");
  const md = body.match(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/);
  if (md?.[1]) return md[1];
  const html = body.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (html?.[1]) return html[1];
  return direct ? String(direct) : "";
}

function dekOf(story: StoryCard | null | undefined): string {
  if (!story) return "";
  const raw =
    (story as any).dek ||
    (story as any).summary ||
    (story as any).excerpt ||
    (story as any).seoDescription ||
    "";
  return stripMarkdownPlain(String(raw)).slice(0, 180);
}

function Home() {
  const raw = Route.useLoaderData();
  const fallbackEmpty = {
    chrome: undefined as any,
    today: new Date().toISOString().slice(0, 10),
    lead: null,
    stories: [] as StoryCard[],
    highlights: [] as StoryCard[],
    trending: [] as StoryCard[],
    forYou: [] as StoryCard[],
    sponsored: [],
  };
  const initial =
    raw && typeof raw === "object" && (raw as any).chrome ? raw : fallbackEmpty;
  const [data, setData] = useState(initial as any);
  useEffect(() => {
    if (raw && typeof raw === "object" && (raw as any).chrome) setData(raw);
  }, [raw]);
  // If SSR/loader returned empty, retry once so the page is not stuck blank
  useEffect(() => {
    const count =
      (data?.stories?.length || 0) +
      (data?.highlights?.length || 0) +
      (data?.forYou?.length || 0) +
      (data?.trending?.length || 0) +
      (data?.lead ? 1 : 0);
    if (count > 0) return;
    let cancelled = false;
    const t = window.setTimeout(() => {
      void getHome()
        .then((again) => {
          if (cancelled || !again) return;
          const n =
            (again.stories?.length || 0) +
            (again.highlights?.length || 0) +
            (again.forYou?.length || 0) +
            (again.trending?.length || 0) +
            (again.lead ? 1 : 0);
          if (n > 0) setData(again as any);
        })
        .catch(() => {});
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [data]);

  const allStories = [
    ...((data as any).highlights ?? []),
    ...((data as any).lead ? [(data as any).lead] : []),
    ...((data as any).trending ?? []),
    ...((data as any).forYou ?? []),
    ...((data as any).stories ?? []),
  ];
  const seen = new Set<string>();
  const unique = allStories.filter((s) => {
    if (!s?.id || seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });

  const lead = unique[0];
  const sideStack = unique.slice(1, 4);
  const topRow = unique.slice(4, 8);
  const mid = unique.slice(8, 14);
  const rest = unique.slice(14, 26);
  const mostRead = [...unique]
    .sort(
      (a, b) =>
        (b.views || 0) + (b.likes || 0) * 3 + (b.shares || 0) * 5 -
        ((a.views || 0) + (a.likes || 0) * 3 + (a.shares || 0) * 5),
    )
    .slice(0, 8);
  const liveRail = ((data as any).trending as StoryCard[] | undefined)?.length
    ? ((data as any).trending as StoryCard[]).slice(0, 5)
    : mostRead.slice(0, 5);

  const siteName = (data as any)?.chrome?.siteName || "LedgerlinePress";
  const today = (data as any)?.today || new Date().toISOString().slice(0, 10);

  return (
    <SiteFrame chrome={(data as any)?.chrome} today={today}>
      <div className="ll-home-premium border-b border-line/80 bg-gradient-to-b from-slate-50 via-white to-white">
      <div className="bg-white text-[#0a0a0a]">
        {/* BBC-style red news bar */}
        <div className="bg-[#b80000] text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2 sm:px-4">
            <div className="flex items-center gap-3">
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-black tracking-wide text-[#b80000]">
                NEWS
              </span>
              <p className="hidden text-xs font-medium sm:block sm:text-sm">
                {siteName} · Independent reporting, updated continuously
              </p>
            </div>
            <p className="text-[11px] font-medium opacity-90">{today}</p>
          </div>
        </div>

        {/* Section nav — BBC/CNN hybrid */}
        <nav
          className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur"
          aria-label="Sections"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-0 overflow-x-auto px-2 sm:px-4">
            <Link
              to="/"
              className="shrink-0 border-b-[3px] border-[#b80000] px-3 py-2.5 text-[12px] font-bold text-[#0a0a0a]"
            >
              Home
            </Link>
            {SECTIONS.map((s) =>
              (s as any).href ? (
                <Link
                  key={s.slug}
                  to={(s as any).href}
                  className="shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-fuchsia-700 hover:text-fuchsia-900"
                >
                  {s.label}
                </Link>
              ) : (
                <Link
                  key={s.slug}
                  to="/section/$category"
                  params={{ category: s.slug }}
                  className="shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]"
                >
                  {s.label}
                </Link>
              ),
            )}
            <Link
              to="/discover"
              className="shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]"
            >
              Discover
            </Link>
            <Link
              to="/jobs"
              className="ml-auto shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]"
            >
              Jobs
            </Link>
          </div>
        </nav>

        <PageAd pageKey="home" placement="home" className="mx-auto max-w-6xl px-3 pt-3" />
        <DistributionPlacement
          placement="home_sponsored"
          limit={3}
          title="Sponsored & promoted"
          className="mx-auto max-w-6xl px-3 pt-4"
        />
        <DistributionPlacement
          placement="home_rail"
          limit={3}
          title="More from LedgerlinePress"
          className="mx-auto max-w-6xl px-3 pt-2"
        />

        <div className="mx-auto max-w-6xl px-3 pt-6 sm:px-4">
          <CrossDiscoveryRail
            placement="home_discover"
            limit={8}
            heading="Discover across LedgerlinePress"
          />
        </div>

        <div className="border-b border-neutral-200">
          <LiveScoresStrip />
        </div>

        {/* Horizontal swipe headlines (Opera Mini–style cards) */}
        {unique.length > 0 ? (
          <section className="border-b border-neutral-200 bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-3 pt-4 sm:px-4">
              <h2 className="text-base font-bold text-[#0a0a0a]">Headlines</h2>
              <Link to="/headlines" className="text-xs font-semibold text-neutral-500 no-underline hover:text-claret">
                See more ›
              </Link>
            </div>
            <div className="mx-auto max-w-6xl overflow-x-auto px-3 pb-4 pt-2 sm:px-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex snap-x snap-mandatory gap-3">
                {unique.slice(0, 12).map((story) => {
                  const img = storyImage(story);
                  return (
                    <Link
                      key={story.id}
                      to="/story/$slug"
                      params={{ slug: story.slug }}
                      className="w-[78%] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm no-underline transition hover:shadow-md sm:w-[240px]"
                    >
                      <div className="aspect-[16/10] w-full bg-neutral-100">
                        {img ? (
                          <OptimizedImage
                            src={img}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 text-xs font-semibold text-neutral-500">
                            {categoryLabel(story.category)}
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-[14px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3">
                          {story.title}
                        </p>
                        <p className="mt-1.5 text-[11px] text-neutral-500">
                          {categoryLabel(story.category)}
                          {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {/* CNN-style multi-column hero */}
        <div className="mx-auto max-w-6xl px-3 py-5 sm:px-4 sm:py-7">
          {!lead ? null : (
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-7">
              {/* Lead story — large image + headline */}
              <article className="lg:col-span-7">
                <LeadHero story={lead} />
              </article>

              {/* Middle stack — CNN secondary stories */}
              <div className="space-y-0 divide-y divide-neutral-200 border-t border-neutral-200 lg:col-span-3 lg:border-t-0 lg:border-l lg:pl-5">
                {sideStack.map((story) => (
                  <SideStackCard key={story.id} story={story} />
                ))}
              </div>

              {/* Right rail — LIVE / catch up */}
              <aside className="lg:col-span-2">
                <div className="rounded-lg border border-neutral-200 bg-neutral-50">
                  <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2">
                    <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-[#b80000]" />
                    <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#b80000]">
                      Live updates
                    </h2>
                  </div>
                  <ul className="divide-y divide-neutral-200">
                    {liveRail.map((story) => (
                      <li key={story.id}>
                        <Link
                          to="/story/$slug"
                          params={{ slug: story.slug }}
                          className="block px-3 py-2.5 transition hover:bg-white"
                        >
                          <p className="text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3">
                            {story.title}
                          </p>
                          <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                            {categoryLabel(story.category)}
                            {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          )}
        </div>

        {/* Top stories band */}
        <div className="border-t border-neutral-900 bg-white">
          <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#0a0a0a]">
                Top stories
              </h2>
              <div className="h-px flex-1 bg-neutral-200" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(topRow.length ? topRow : mid.slice(0, 4)).map((story) => (
                <MidCard key={story.id} story={story} />
              ))}
            </div>
          </div>
        </div>

        {/* Mixed ecosystem feed — news, jobs, memes, entertainment, ads, community */}
        <div className="border-t border-neutral-200 bg-[#fafafa]">
          <div className="mx-auto grid max-w-6xl gap-6 px-3 py-6 sm:px-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#0a0a0a]">For you</h2>
                </div>
                <Link to="/discover" className="text-xs font-bold text-[#b80000] hover:underline">
                  Open Discover →
                </Link>
              </div>
              <div className="mb-10"><HomepageEditorialSections /></div>
              <FairHomeFeed
                stories={unique}
                sponsored={((data as any).sponsored || []) as any}
                jobsEnabled
                limit={60}
                adsEnabled
              />
              {mid.length ? (
                <div className="mt-8">
                  <h3 className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-[#0a0a0a]">
                    More headlines
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {mid.map((story) => (
                      <MidCard key={story.id} story={story} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-14 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
                <div className="bg-[#0a0a0a] px-4 py-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-white">
                    Most read
                  </h2>
                </div>
                <ol className="divide-y divide-neutral-100">
                  {mostRead.map((story, i) => (
                    <li key={story.id}>
                      <Link
                        to="/story/$slug"
                        params={{ slug: story.slug }}
                        className="flex gap-3 px-4 py-3 transition hover:bg-neutral-50"
                      >
                        <span className="w-7 shrink-0 font-serif text-2xl font-bold leading-none text-neutral-300">
                          {i + 1}
                        </span>
                        <span>
                          <span className="block text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2">
                            {story.title}
                          </span>
                          <span className="mt-1 block text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                            {categoryLabel(story.category)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </div>

        {/* More to explore */}
        {rest.length ? (
          <div className="border-t border-neutral-200 bg-white">
            <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4">
              <h2 className="mb-4 font-serif text-2xl font-bold text-[#0a0a0a]">More to explore</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((story) => (
                  <MidCard key={story.id} story={story} />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
      </div>
    </SiteFrame>
  );
}

function LeadHero({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block">
      <div className="overflow-hidden rounded-lg bg-neutral-100">
        {img ? (
          <OptimizedImage
            src={img}
            alt=""
            className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center bg-neutral-200 text-neutral-400">
            {story.title.slice(0, 1)}
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#b80000]">
          {categoryLabel(story.category)}
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold leading-[1.15] text-[#0a0a0a] group-hover:underline sm:text-3xl md:text-[2.1rem]">
          {story.title}
        </h2>
        {dekOf(story) ? (
          <p className="mt-2 text-[15px] leading-relaxed text-neutral-600 line-clamp-3">{dekOf(story)}</p>
        ) : null}
        <p className="mt-2 text-xs text-neutral-500">
          {story.authorName || "Desk"}
          {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
        </p>
      </div>
    </Link>
  );
}

function SideStackCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link
      to="/story/$slug"
      params={{ slug: story.slug }}
      className="group flex gap-3 py-3 first:pt-0 last:pb-0"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[#b80000]">
          {categoryLabel(story.category)}
        </p>
        <h3 className="mt-0.5 text-[15px] font-bold leading-snug text-[#0a0a0a] group-hover:underline line-clamp-3">
          {story.title}
        </h3>
      </div>
      {img ? (
        <div className="h-[72px] w-[96px] shrink-0 overflow-hidden rounded bg-neutral-100">
          <OptimizedImage src={img} alt="" className="h-full w-full object-cover" />
        </div>
      ) : null}
    </Link>
  );
}

function MidCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block">
      <div className="overflow-hidden rounded-lg bg-neutral-100">
        {img ? (
          <OptimizedImage
            src={img}
            alt=""
            className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center bg-neutral-200 text-sm text-neutral-400">
            Story
          </div>
        )}
      </div>
      <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-[#b80000]">
        {categoryLabel(story.category)}
      </p>
      <h3 className="mt-0.5 text-[15px] font-bold leading-snug text-[#0a0a0a] group-hover:underline line-clamp-3">
        {story.title}
      </h3>
      {dekOf(story) ? (
        <p className="mt-1 text-xs leading-relaxed text-neutral-600 line-clamp-2">{dekOf(story)}</p>
      ) : null}
    </Link>
  );
}

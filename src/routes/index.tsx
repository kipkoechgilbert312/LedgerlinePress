import { OptimizedImage } from "@/components/optimized-image";
import { LiveScoresStrip } from "@/components/football-widgets";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { DistributionPlacement } from "@/components/distribution-placement";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";
import { FairHomeFeed } from "@/components/fair-home-feed";
import { HomepageEditorialSections } from "@/components/homepage-editorial-sections";
import { HomeRecipesStrip } from "@/components/home-recipes-strip";
import { getHome } from "@/lib/news/home-function";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import type { StoryCard } from "@/lib/news/types";
import { stripMarkdownPlain } from "@/components/markdown-safe";

export const Route = createFileRoute("/")({
  loader: () => getHome(),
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
        {
          name: "robots",
          content: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
        },
        { name: "news_keywords", content: "Kenya news, Africa news, jobs, entertainment, business" },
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

/** 50+ discovery headings used across the homepage */
const DISCOVERY_TITLES = {
  mostRead: "Most Read",
  mostShared: "Most Shared",
  trendingNow: "Trending Now",
  breaking: "Breaking Stories",
  topToday: "Top Stories Today",
  latest: "Latest Headlines",
  bigStories: "The Big Stories",
  talkingAbout: "Stories Everyone Is Talking About",
  mustReads: "Today's Must-Reads",
  developing: "Developing Stories",
  missed: "You May Have Missed",
  worthTime: "Worth Your Time",
  beforeYouGo: "Read Before You Go",
  behind: "The Stories Behind the Headlines",
  needToKnow: "What You Need to Know",
  biggerPicture: "The Bigger Picture",
  beyond: "Beyond the Headlines",
  icymi: "In Case You Missed It",
  readersLoving: "Readers Are Loving",
  dontMiss: "Don't Miss These Stories",
  exclusive: "Exclusive Reports",
  investigations: "Special Investigations",
  untold: "Untold Stories",
  inside: "Inside the Story",
  fullPicture: "The Full Picture",
  hidden: "Hidden Truths",
  voices: "Voices That Matter",
  human: "The Human Story",
  spotlight: "Under the Spotlight",
  deserve: "Stories That Deserve Attention",
  discussed: "Most Discussed",
  commented: "Most Commented",
  reacted: "Most Reacted To",
  community: "Community Spotlight",
  peoplesChoice: "People's Choice",
  aroundYou: "Around Your Community",
  localVoices: "Voices From Your Area",
  conversations: "Conversations That Matter",
  readersSaying: "What Readers Are Saying",
  pulse: "The Community Pulse",
  entertainment: "Entertainment Buzz",
  hotEnt: "What's Hot in Entertainment",
  celebrity: "Celebrity Watch",
  inspiring: "Inspiring Lives",
  goodNews: "Good News Today",
  difference: "People Making a Difference",
  lifeChanging: "Life-Changing Stories",
  weekend: "Weekend Reads",
  smile: "Stories to Make You Smile",
  share: "Something Worth Sharing",
  discoveries: "Amazing Discoveries",
  positive: "The Positive Side",
  culture: "Culture and Lifestyle",
  food: "Food Worth Exploring",
  inspire: "Stories That Inspire",
  business: "Business Spotlight",
  money: "Money and Markets",
  opportunities: "Opportunities You Shouldn't Miss",
  career: "Career Moves",
  jobs: "Jobs You Should Know About",
  entrepreneurs: "Entrepreneurs to Watch",
  innovation: "The Innovation Corner",
  futureTech: "Future of Technology",
  oppsAround: "Opportunities Around You",
  success: "Success Stories",
} as const;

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

function scoreStory(s: StoryCard) {
  const a = s as any;
  return (a.views || 0) + (a.likes || 0) * 3 + (a.shares || 0) * 5 + (a.comments || 0) * 4;
}

function take(list: StoryCard[], n: number, offset = 0) {
  return list.slice(offset, offset + n);
}

function filterCat(list: StoryCard[], ...slugs: string[]) {
  const set = new Set(slugs.map((s) => s.toLowerCase()));
  return list.filter((s) => set.has(String(s.category || "").toLowerCase()));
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
  const initial = raw && typeof raw === "object" && (raw as any).chrome ? raw : fallbackEmpty;
  const [data, setData] = useState(initial as any);
  useEffect(() => {
    if (raw && typeof raw === "object" && (raw as any).chrome) setData(raw);
  }, [raw]);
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

  const unique = useMemo(() => {
    const allStories = [
      ...((data as any).highlights ?? []),
      ...((data as any).lead ? [(data as any).lead] : []),
      ...((data as any).trending ?? []),
      ...((data as any).forYou ?? []),
      ...((data as any).stories ?? []),
    ];
    const seen = new Set<string>();
    return allStories.filter((s) => {
      if (!s?.id || seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    }) as StoryCard[];
  }, [data]);

  const ranked = useMemo(
    () => [...unique].sort((a, b) => scoreStory(b) - scoreStory(a)),
    [unique],
  );
  const shared = useMemo(
    () =>
      [...unique].sort(
        (a, b) =>
          ((b as any).shares || 0) * 10 + ((b as any).likes || 0) -
          (((a as any).shares || 0) * 10 + ((a as any).likes || 0)),
      ),
    [unique],
  );
  const discussed = useMemo(
    () => [...unique].sort((a, b) => ((b as any).comments || 0) - ((a as any).comments || 0)),
    [unique],
  );

  const lead = unique[0];
  const sideStack = unique.slice(1, 5);
  const liveRail = ((data as any).trending as StoryCard[] | undefined)?.length
    ? ((data as any).trending as StoryCard[]).slice(0, 6)
    : ranked.slice(0, 6);

  const siteName = (data as any)?.chrome?.siteName || "LedgerlinePress";
  const today = (data as any)?.today || new Date().toISOString().slice(0, 10);

  // Partition pools for 50+ titled sections (skip when empty)
  const pools = {
    mostRead: take(ranked, 8),
    mostShared: take(shared, 6),
    trending: take(liveRail.length ? liveRail : ranked, 6),
    mustReads: take(unique, 6, 1),
    talking: take(ranked, 5, 2),
    missed: take(unique, 6, 8),
    worth: take(unique, 4, 10),
    exclusive: take(unique, 4, 3),
    investigations: take(unique, 4, 12),
    human: take(unique, 4, 14),
    discussed: take(discussed, 6),
    community: take(unique, 5, 6),
    entertainment: take(filterCat(unique, "entertainment", "culture", "lifestyle"), 6),
    business: take(filterCat(unique, "business", "technology", "economy"), 6),
    sport: take(filterCat(unique, "sport", "sports", "football"), 4),
    goodNews: take(unique, 4, 16),
    inspire: take(unique, 4, 18),
    weekend: take(unique, 6, 5),
    topGrid: take(unique, 8, 4),
    developing: take(unique, 5, 2),
    behind: take(unique, 4, 9),
    culture: take(filterCat(unique, "culture", "food", "health"), 4),
    innovation: take(filterCat(unique, "technology", "science", "innovation"), 4),
    rest: take(unique, 12, 20),
  };

  return (
    <SiteFrame chrome={(data as any)?.chrome} today={today}>
      <div className="ll-home-premium bg-[#f7f5f2] text-[#0a0a0a]">
        {/* Masthead strip */}
        <div className="border-b border-neutral-200 bg-[#0b1220] text-white">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="rounded-sm bg-rose-600 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                Live
              </span>
              <p className="truncate text-xs font-medium text-white/85 sm:text-sm">
                {siteName} · Independent reporting · Updated continuously
              </p>
            </div>
            <p className="shrink-0 text-[11px] font-medium text-white/70">{today}</p>
          </div>
        </div>

        {/* Section ribbon */}
        <nav
          className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur"
          aria-label="Sections"
        >
          <div className="mx-auto flex max-w-[1400px] items-center gap-0 overflow-x-auto px-2 sm:px-4 [scrollbar-width:none]">
            <Link
              to="/"
              className="shrink-0 border-b-[3px] border-rose-700 px-3 py-2.5 text-[12px] font-bold text-[#0a0a0a]"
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
              to="/hope"
              className="shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-rose-700 hover:text-rose-900"
            >
              Hope
            </Link>
            <Link
              to="/events"
              className="shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-indigo-700 hover:text-indigo-900"
            >
              Events
            </Link>
            <Link
              to="/jobs"
              className="ml-auto shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-[12px] font-semibold text-neutral-600 hover:text-[#0a0a0a]"
            >
              Jobs
            </Link>
          </div>
        </nav>

        <PageAd pageKey="home" placement="home" className="mx-auto max-w-[1400px] px-3 pt-3" />
        <DistributionPlacement
          placement="home_sponsored"
          limit={3}
          title="Sponsored & promoted"
          className="mx-auto max-w-[1400px] px-3 pt-3"
        />
        <DistributionPlacement
          placement="home_featured"
          limit={2}
          title="Featured placements"
          className="mx-auto max-w-[1400px] px-3 pt-2"
        />

        <div className="mx-auto max-w-[1400px] px-3 pt-3 sm:px-5">
          <LiveScoresStrip />
        </div>

        {/* ===== HERO: 3-column desktop ===== */}
        <div className="mx-auto max-w-[1400px] px-3 py-5 sm:px-5 lg:py-7">
          {lead ? (
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-6">
              {/* LEFT rail — discovery */}
              <aside className="order-2 space-y-6 lg:order-1 lg:col-span-3">
                <SectionBlock
                  title={DISCOVERY_TITLES.trendingNow}
                  href="/discover"
                  linkLabel="Explore"
                >
                  <RankedList stories={pools.trending} accent="rose" />
                </SectionBlock>

                <SectionBlock
                  title={DISCOVERY_TITLES.developing}
                  href="/headlines"
                  linkLabel="View all"
                >
                  <CompactList stories={pools.developing} />
                </SectionBlock>

                <SectionBlock
                  title={DISCOVERY_TITLES.community}
                  href="/hope"
                  linkLabel="Hope Stories"
                >
                  <CompactList stories={pools.community} />
                </SectionBlock>

                <QuickLinks />
              </aside>

              {/* CENTRE — lead + secondary */}
              <div className="order-1 space-y-8 lg:order-2 lg:col-span-6">
                <section aria-labelledby="lead-heading">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
                    {DISCOVERY_TITLES.bigStories}
                  </p>
                  <LeadHero story={lead} />
                </section>

                <div className="grid gap-4 sm:grid-cols-2">
                  {sideStack.map((story) => (
                    <MidCard key={story.id} story={story} />
                  ))}
                </div>

                <SectionBlock
                  title={DISCOVERY_TITLES.mustReads}
                  href="/discover"
                  linkLabel="View all"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {pools.mustReads.map((story) => (
                      <HorizontalCard key={story.id} story={story} />
                    ))}
                  </div>
                </SectionBlock>
              </div>

              {/* RIGHT rail */}
              <aside className="order-3 space-y-6 lg:col-span-3">
                <SectionBlock
                  title={DISCOVERY_TITLES.mostRead}
                  href="/discover"
                  linkLabel="View all"
                  dark
                >
                  <RankedList stories={pools.mostRead} numbered />
                </SectionBlock>

                <SectionBlock
                  title={DISCOVERY_TITLES.mostShared}
                  href="/discover"
                  linkLabel="Explore"
                >
                  <CompactList stories={pools.mostShared} />
                </SectionBlock>

                <ModulePromo
                  title={DISCOVERY_TITLES.jobs}
                  body="Open roles, career moves and opportunities near you."
                  href="/jobs"
                  cta="Browse jobs"
                  tone="slate"
                />
                <ModulePromo
                  title={DISCOVERY_TITLES.opportunities}
                  body="Events, tenders and community openings."
                  href="/events"
                  cta="See events"
                  tone="indigo"
                />
              </aside>
            </div>
          ) : (
            <EmptyHome />
          )}
        </div>

        {/* ===== Admin-managed discovery sections (Desk → Editorial sections) ===== */}
        <Band>
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">Curated for you</p>
              <h2 className="font-serif text-2xl font-bold text-[#0a0a0a]">Discover more</h2>
            </div>
            <Link to="/discover" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline">
              Open Discover →
            </Link>
          </div>

      {/* Professional CV builder */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg">
          <div className="grid gap-6 p-6 sm:grid-cols-[1.2fr_1fr] sm:p-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300">Career tools</p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight">Professional CV builder</h2>
              <p className="mt-2 text-sm text-white/75">
                Executive, sales, and HR-style templates. Preview free. Download a clean, print-ready CV after payment — M-Pesa, bank, PayPal or USDT.
              </p>
              <a
                href="/services/cv-builder"
                className="mt-5 inline-flex rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-amber-300"
              >
                Build your CV
              </a>
            </div>
            <ul className="grid gap-2 text-sm text-white/80 sm:content-center">
              <li className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">Executive Navy — leadership layouts</li>
              <li className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">Sales &amp; Growth — achievement-focused</li>
              <li className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">HR Classic — compliance &amp; people roles</li>
              <li className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">Modern Clean — universal professional</li>
            </ul>
          </div>
        </div>
      </section>

<HomepageEditorialSections limitSections={40} />
        </Band>

        {/* Platform modules — always available */}
        <Band soft>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ModulePromo title={DISCOVERY_TITLES.career} body="Guides and moves for your next role." href="/careers" cta="Careers" tone="emerald" />
            <ModulePromo title={DISCOVERY_TITLES.jobs} body="Fresh openings on the jobs board." href="/jobs" cta="Jobs board" tone="slate" />
            <ModulePromo title={DISCOVERY_TITLES.entrepreneurs} body="Founders and builders to watch." href="/directory" cta="BizConnect" tone="sky" />
            <ModulePromo title={DISCOVERY_TITLES.futureTech} body="Technology shaping tomorrow." href="/section/$category" params={{ category: "technology" }} cta="Tech" tone="violet" />
          </div>
        </Band>

        {/* ===== Recipes kitchen (round-robin cards) ===== */}
        <Band>
          <HomeRecipesStrip />
        </Band>

        {/* ===== Cross discovery + fair feed ===== */}
        <Band>
          <SectionHeader title="For you across Ledgerline" href="/discover" linkLabel="Open Discover" />
          <CrossDiscoveryRail />
          <div className="mt-8">
            <FairHomeFeed
              stories={unique}
              sponsored={((data as any).sponsored || []) as any}
              jobsEnabled
              limit={48}
              adsEnabled
            />
          </div>
        </Band>

        {/* ===== Rest grid ===== */}
        {pools.rest.length ? (
          <Band soft>
            <SectionHeader title={DISCOVERY_TITLES.icymi} href="/discover" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pools.rest.map((story) => (
                <MidCard key={story.id} story={story} />
              ))}
            </div>
          </Band>
        ) : null}

        <div className="border-t border-neutral-200 bg-white py-10 text-center">
          <p className="text-sm text-neutral-500">Keep exploring</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {[
              { to: "/discover", label: "Discover" },
              { to: "/hope", label: "Hope Stories" },
              { to: "/events", label: "Events" },
              { to: "/jobs", label: "Jobs" },
              { to: "/entertainment", label: "Entertainment" },
              { to: "/directory", label: "BizConnect" },
            ].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 no-underline hover:border-rose-400 hover:text-rose-800"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}

/* ---------- layout primitives ---------- */

function Band({ children, soft }: { children: ReactNode; soft?: boolean }) {
  return (
    <div className={soft ? "border-t border-neutral-200/80 bg-[#f3f0eb]" : "border-t border-neutral-200 bg-white"}>
      <div className="mx-auto max-w-[1400px] px-3 py-8 sm:px-5 lg:py-10">{children}</div>
    </div>
  );
}

function SectionHeader({
  title,
  href,
  linkLabel = "View all",
  params,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  params?: Record<string, string>;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <h2 className="font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl">{title}</h2>
      {href ? (
        <Link
          to={href as any}
          params={params as any}
          className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline"
        >
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}

function SectionBlock({
  title,
  href,
  linkLabel = "View all",
  params,
  children,
  dark,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  params?: Record<string, string>;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <section
      className={
        dark
          ? "overflow-hidden rounded-2xl border border-neutral-800 bg-[#0b1220] text-white shadow-sm"
          : "overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-sm"
      }
    >
      <div
        className={
          dark
            ? "flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3"
            : "flex items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3"
        }
      >
        <h2 className={"text-[12px] font-bold uppercase tracking-[0.12em] " + (dark ? "text-white" : "text-[#0a0a0a]")}>
          {title}
        </h2>
        {href ? (
          <Link
            to={href as any}
            params={params as any}
            className={"text-[11px] font-semibold no-underline " + (dark ? "text-rose-300 hover:text-white" : "text-rose-700 hover:underline")}
          >
            {linkLabel} →
          </Link>
        ) : null}
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}

function QuickLinks() {
  const links = [
    { to: "/hope", label: "Hope Stories" },
    { to: "/events", label: "Events" },
    { to: "/jobs", label: "Jobs" },
    { to: "/entertainment", label: "Entertainment" },
    { to: "/directory", label: "BizConnect" },
    { to: "/classifieds", label: "SokoHub" },
    { to: "/heartbridge", label: "HeartBridge" },
    { to: "/polls", label: "Polls" },
  ];
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-500">Explore the platform</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className="block rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-2 text-center text-[11px] font-semibold text-neutral-800 no-underline hover:border-rose-300 hover:bg-rose-50"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ModulePromo({
  title,
  body,
  href,
  cta,
  tone,
  params,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
  tone: "slate" | "indigo" | "emerald" | "sky" | "violet";
  params?: Record<string, string>;
}) {
  const tones: Record<string, string> = {
    slate: "from-slate-900 to-slate-700",
    indigo: "from-indigo-900 to-indigo-700",
    emerald: "from-emerald-900 to-emerald-700",
    sky: "from-sky-900 to-sky-700",
    violet: "from-violet-900 to-violet-700",
  };
  return (
    <Link
      to={href as any}
      params={params as any}
      className={`block overflow-hidden rounded-2xl bg-gradient-to-br ${tones[tone]} p-4 text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">{title}</p>
      <p className="mt-1 text-sm font-semibold leading-snug">{body}</p>
      <span className="mt-3 inline-block text-xs font-bold text-white/95">{cta} →</span>
    </Link>
  );
}

function EmptyHome() {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
      <p className="font-serif text-2xl font-bold text-neutral-800">Stories are loading</p>
      <p className="mt-2 text-sm text-neutral-500">Check back shortly for the latest from the desk.</p>
      <Link to="/discover" className="mt-4 inline-block text-sm font-semibold text-rose-700 underline">
        Open Discover
      </Link>
    </div>
  );
}

/* ---------- story cards ---------- */

function LeadHero({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block no-underline">
      <div className="overflow-hidden rounded-2xl bg-neutral-200 shadow-md ring-1 ring-black/5">
        {img ? (
          <OptimizedImage
            src={img}
            alt=""
            className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 font-serif text-4xl font-bold text-neutral-400">
            {(story.title || "L").slice(0, 1)}
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
          {categoryLabel(story.category)}
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold leading-[1.15] tracking-tight text-[#0a0a0a] group-hover:text-rose-900 sm:text-3xl lg:text-[2.15rem]">
          {story.title}
        </h1>
        {dekOf(story) ? (
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-600 line-clamp-3">
            {dekOf(story)}
          </p>
        ) : null}
        <p className="mt-2 text-xs text-neutral-500">
          {story.authorName || "Desk"}
          {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
        </p>
      </div>
    </Link>
  );
}

function MidCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block no-underline">
      <div className="overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-black/5">
        {img ? (
          <OptimizedImage
            src={img}
            alt=""
            className="aspect-[16/10] w-full object-cover transition duration-400 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-semibold text-neutral-400">
            {(story.title || "·").slice(0, 1)}
          </div>
        )}
      </div>
      <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-rose-700">
        {categoryLabel(story.category)}
      </p>
      <h3 className="mt-0.5 text-[15px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900">
        {story.title}
      </h3>
      {dekOf(story) ? (
        <p className="mt-1 text-xs leading-relaxed text-neutral-600 line-clamp-2">{dekOf(story)}</p>
      ) : null}
    </Link>
  );
}

function HorizontalCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link
      to="/story/$slug"
      params={{ slug: story.slug }}
      className="group flex gap-3 rounded-xl border border-neutral-100 bg-white p-2 no-underline shadow-sm transition hover:border-rose-200 hover:shadow-md"
    >
      <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
        {img ? (
          <OptimizedImage src={img} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-neutral-400">
            {(story.title || "·").slice(0, 1)}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <p className="text-[10px] font-bold uppercase tracking-wide text-rose-700">
          {categoryLabel(story.category)}
        </p>
        <h3 className="mt-0.5 text-[13px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900">
          {story.title}
        </h3>
      </div>
    </Link>
  );
}

function MiniImageCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block no-underline">
      <div className="overflow-hidden rounded-lg bg-neutral-100">
        {img ? (
          <OptimizedImage src={img} alt="" className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.03]" />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center bg-neutral-200 text-neutral-400">
            {(story.title || "·").slice(0, 1)}
          </div>
        )}
      </div>
      <h3 className="mt-1.5 text-[12px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900">
        {story.title}
      </h3>
    </Link>
  );
}

function FeaturedSoftCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link
      to="/story/$slug"
      params={{ slug: story.slug }}
      className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
        {img ? (
          <OptimizedImage src={img} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 font-serif text-3xl text-neutral-400">
            {(story.title || "·").slice(0, 1)}
          </div>
        )}
      </div>
      <div className="p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wide text-rose-700">
          {categoryLabel(story.category)}
        </p>
        <h3 className="mt-1 text-[15px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900">
          {story.title}
        </h3>
        {dekOf(story) ? (
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 line-clamp-2">{dekOf(story)}</p>
        ) : null}
      </div>
    </Link>
  );
}

function RankedList({
  stories,
  numbered,
  accent = "rose",
}: {
  stories: StoryCard[];
  numbered?: boolean;
  accent?: "rose" | "slate";
}) {
  if (!stories.length) return null;
  return (
    <ol className="divide-y divide-neutral-100">
      {stories.map((story, i) => (
        <li key={story.id}>
          <Link
            to="/story/$slug"
            params={{ slug: story.slug }}
            className="flex gap-3 py-2.5 no-underline transition first:pt-0 last:pb-0 hover:opacity-90"
          >
            {numbered ? (
              <span
                className={
                  "w-7 shrink-0 font-serif text-2xl font-bold leading-none " +
                  (accent === "rose" ? "text-rose-200" : "text-neutral-300")
                }
              >
                {i + 1}
              </span>
            ) : (
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" />
            )}
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-snug text-inherit line-clamp-2 group-hover:underline">
                {story.title}
              </span>
              <span className="mt-1 block text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                {categoryLabel(story.category)}
                {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function CompactList({ stories }: { stories: StoryCard[] }) {
  if (!stories.length) return null;
  return (
    <ul className="space-y-0 divide-y divide-neutral-100">
      {stories.map((story) => {
        const img = storyImage(story);
        return (
          <li key={story.id}>
            <Link
              to="/story/$slug"
              params={{ slug: story.slug }}
              className="group flex gap-3 py-2.5 no-underline first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2 group-hover:text-rose-800">
                  {story.title}
                </p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                  {categoryLabel(story.category)}
                </p>
              </div>
              {img ? (
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-neutral-100">
                  <OptimizedImage src={img} alt="" className="h-full w-full object-cover" />
                </div>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

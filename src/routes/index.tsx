import { HomeMePages } from "@/components/home-me-pages";
import { FranchiseRail } from "@/components/franchise-rail";
import { PersonalHomeBar } from "@/components/personal-home-bar";
import { ContributionsModule } from "@/components/contributions-module";
import { CareerNextStep } from "@/components/career-next-step";
import { getMyContextFn } from "@/lib/news/home-prefs-function";
import { getMyJobSignalsFn } from "@/lib/news/listing-ranked-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { platformOrder, type PlatformCard } from "@/lib/news/platform-order";
import { OPEN_PERSONALIZE_EVENT } from "@/components/personal-home-bar";
import { interestLabel } from "@/lib/news/interests";
import { excludeHidden, reasonFor } from "@/lib/news/home-rank";
import { detectLocation } from "@/lib/news/locations";
import { THEMED_BANDS, bandStories } from "@/lib/news/themed-bands";
import { scoreStory } from "@/lib/news/page-selection";
import { freshFirst } from "@/lib/news/home-pools";
import { useHomePrefs } from "@/lib/news/use-home-prefs";
import { pickForBlock, rankItems, type RankItem, type RankPrefs } from "@/lib/news/home-rank";
import { getCrossRecommendationsFn } from "@/lib/news/api-functions";
import { T, useCopy } from "@/lib/site-copy";
import { LiveScoresStrip } from "@/components/football-widgets";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { SponsoredArticleSlot } from "@/components/sponsored-article-slot";
import { HouseAdSlot } from "@/components/house-ad";
import { DistributionPlacement } from "@/components/distribution-placement";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";
import { FairHomeFeed } from "@/components/fair-home-feed";
import { HomepageEditorialSections } from "@/components/homepage-editorial-sections";
import { HomeMagazine } from "@/components/home-magazine";
import { HomeRecipesStrip } from "@/components/home-recipes-strip";
import { Band, SectionHeader, SectionBlock, ModulePromo, LeadHero, storyImage, dekOf } from "@/components/home-cards";
import { SectionFrame, TickerBoard, TimelineFeed, ChipIndex, PodiumLeaderboard, SpotlightMosaic, CardGrid3, MagazineBento, ReelStrip, StackedFeature, VersusBoard, QuoteOpinion, HopeWarm, HeadlineMarquee, LocalBoard, StatTiles, FilmStrip, AgendaList, NewspaperColumns } from "@/components/home-layouts";
import { HomeJobsBand, HomeEventsBand } from "@/components/home-live-blocks";
import { HomeBreakingHero } from "@/components/home-breaking-hero";
import { BreakingMasthead } from "@/components/breaking-masthead";
import { NewsSlider } from "@/components/home-news-slider";
import { listEnabledNavHrefsFn } from "@/lib/news/enabled-nav-function";
import { hubVisible } from "@/lib/news/nav-hubs";
import { getHome } from "@/lib/news/home-function";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import type { StoryCard } from "@/lib/news/types";
import { stripMarkdownPlain } from "@/components/markdown-safe";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [home, enabledNavHrefs, cross] = await Promise.all([
      getHome(),
      listEnabledNavHrefsFn().catch(() => null),
      getCrossRecommendationsFn({ data: { placement: "home", limit: 8 } }).catch(() => null),
    ]);
    return { ...(home || {}), enabledNavHrefs, crossItems: (cross as any)?.items || [] } as any;
  },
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




function take(list: StoryCard[], n: number, offset = 0) {
  return list.slice(offset, offset + n);
}

function filterCat(list: StoryCard[], ...slugs: string[]) {
  const set = new Set(slugs.map((s) => s.toLowerCase()));
  return list.filter((s) => set.has(String(s.category || "").toLowerCase()));
}

function Home() {
  const raw = Route.useLoaderData();
  const enabledNavHrefs: string[] | null = (raw as any).enabledNavHrefs ?? null;
  const hubOn = (href: string) => hubVisible(href, enabledNavHrefs);
  const home = useHomePrefs();
  const prefs = home.prefs;
  const visible = (key: string) => !prefs.hidden.includes(key);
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

  const today = (data as any)?.today || new Date().toISOString().slice(0, 10);

  // Personal ranking (strategy sections 4 and 8). Editorial breaking news ranks first.
  const rankPrefs: RankPrefs = useMemo(
    () => ({
      topics: prefs.topics,
      franchises: prefs.franchises,
      activity: home.recentCategories,
      locations: prefs.locations,
      feedBalance: prefs.feedBalance,
      hiddenItems: prefs.hiddenStories,
      moreLike: prefs.moreLike,
      lessLike: prefs.lessLike,
      mutedTopics: prefs.mutedTopics,
    }),
    [prefs, home.recentCategories],
  );
  const [editorialIds, setEditorialIds] = useState<string[]>([]);
  const { user: viewer, isPending: viewerPending } = useCurrentUserState();
  const [myRole, setMyRole] = useState("");
  const [jobSignals, setJobSignals] = useState<{ skills: string[] }>({ skills: [] });
  useEffect(() => {
    // Private: the signed-in owner's own CV skills, used only to order the jobs band for them.
    if (viewerPending || !viewer) {
      setJobSignals({ skills: [] });
      return;
    }
    let cancelled = false;
    getMyJobSignalsFn()
      .then((x: any) => {
        if (!cancelled && x) setJobSignals({ skills: Array.isArray(x.skills) ? x.skills.slice(0, 30) : [] });
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [viewer?.id, viewerPending]);
  useEffect(() => {
    // Private: the signed-in owner's own role only, used to order the platform cards.
    if (viewerPending || !viewer) {
      setMyRole("");
      return;
    }
    let cancelled = false;
    getMyContextFn()
      .then((c: any) => {
        if (!cancelled) setMyRole(String(c?.role || ""));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [viewer?.id, viewerPending]);
  const readIds = useMemo(() => new Set(home.readStoryIds), [home.readStoryIds]);
  // The reader's own choices, used only to order listings (never stored with listings).
  const careerChoices = prefs.interests.filter((i) => i.startsWith("career:")).map((i) => i.slice(7));
  const listingWords = [
    ...prefs.topics,
    ...prefs.interests.filter((i) => !i.startsWith("career:") && !i.startsWith("recipe:")).map((i) => interestLabel(i) || "").filter(Boolean),
  ];
  const rankedUnique = useMemo(
    () =>
      rankItems(
        unique.map((s) => ({
          id: s.id,
          category: s.category,
          publishedAt: s.publishedOn,
          quality: null,
          location: detectLocation(s.title, s.dek, s.category),
          featured: !!s.featured,
          authorId: s.authorId ?? null,
          read: readIds.has(s.id),
          engagement: (s.views || 0) + (s.likes || 0) + (s.shares || 0) + (s.comments || 0),
        }) as RankItem),
        rankPrefs,
      ),
    [unique, rankPrefs, readIds],
  );
  const rankedVisible = useMemo(() => excludeHidden(rankedUnique, prefs.hiddenStories), [rankedUnique, prefs.hiddenStories]);
  const storyById = useMemo(() => new Map(unique.map((s) => [s.id, s] as const)), [unique]);
  const storiesFromRanked = (ranked: typeof rankedUnique) =>
    ranked.map((r) => storyById.get(r.item.id)).filter((s): s is StoryCard => !!s);
  const storiesFromItems = (items: RankItem[]) =>
    items.map((i) => storyById.get(i.id)).filter((s): s is StoryCard => !!s);

  // The lead and mosaic are already on the page; nothing below repeats them.
  const pageUsed = new Set<string>(unique.slice(0, 5).map((s) => s.id));
  const mustReadsPick = storiesFromItems(pickForBlock(rankedVisible, { count: 6, used: pageUsed }));
  const restPick = storiesFromItems(pickForBlock(rankedVisible, { count: 12, used: new Set<string>([...pageUsed, ...editorialIds]) }));

  // Left rail: trending inside followed topics when there are enough, otherwise sitewide.
  const followedTrend = storiesFromRanked(rankedVisible).filter((s) => prefs.topics.includes(s.category));
  const trendingPick = followedTrend.length >= 3 ? followedTrend : liveRail.length ? liveRail : ranked;

  // Partition pools for 50+ titled sections (skip when empty)
  // Followed Hope themes (or any preferred categories) move to the front; the order of the rest is kept.
  const prefer = (list: StoryCard[], cats: string[]) => (cats.length ? [...list.filter((s) => cats.includes(s.category)), ...list.filter((s) => !cats.includes(s.category))] : list);
  // Stories already shown in the lead, mosaic and must-reads never repeat in a band below (strategy 4).
  const centreAvoid = new Set<string>([lead?.id, ...sideStack.map((x) => x.id), ...mustReadsPick.map((x) => x.id)].filter((x): x is string => !!x));
  const pick = (list: StoryCard[], n: number, offset = 0) => freshFirst(list, n, offset, centreAvoid);

  const pools = {
    mostRead: pick(ranked, 8),
    mostShared: pick(shared, 6),
    trending: pick(trendingPick, 6),
    mustReads: mustReadsPick,
    talking: pick(ranked, 5, 2),
    missed: pick(unique, 6, 8),
    worth: pick(unique, 4, 10),
    exclusive: pick(unique, 4, 3),
    investigations: pick(unique, 4, 12),
    human: pick(unique, 4, 14),
    discussed: pick(discussed, 6),
    community: pick(prefer(unique, prefs.interests.some((i) => i.startsWith("hope:")) ? ["hope", "community"] : []), 5, 6),
    entertainment: pick(filterCat(unique, "entertainment", "culture", "lifestyle"), 6),
    business: pick(filterCat(unique, "business", "technology", "economy"), 6),
    sport: pick(filterCat(unique, "sport", "sports", "football"), 4),
    goodNews: pick(unique, 4, 16),
    inspire: pick(unique, 4, 18),
    weekend: pick(unique, 6, 5),
    topGrid: pick(unique, 8, 4),
    developing: pick(unique, 5, 2),
    behind: pick(unique, 4, 9),
    culture: pick(filterCat(unique, "culture", "food", "health"), 4),
    innovation: pick(filterCat(unique, "technology", "science", "innovation"), 4),
    rest: restPick,
  };

  // The four platform cards. Role changes only their order; each card is always present.
  const platformCard = (card: PlatformCard) => {
    if (card === "career") {
      return <ModulePromo title={DISCOVERY_TITLES.career} body={(<T k="home_guides_and_moves_for_your_next_role" />) as any} href="/careers" cta="Careers" tone="emerald" />;
    }
    if (card === "biz") {
      return hubOn("/directory") ? <ModulePromo title={DISCOVERY_TITLES.entrepreneurs} body={(<T k="home_founders_and_builders_to_watch" />) as any} href="/directory" cta="BizConnect" tone="sky" /> : null;
    }
    return <ModulePromo title={DISCOVERY_TITLES.futureTech} body={(<T k="home_technology_shaping_tomorrow" />) as any} href="/section/$category" params={{ category: "technology" }} cta="Tech" tone="violet" />;
  };

  // Lower-page blocks, rendered in the reader's saved order (strategy section 6: move up/down).
  const lowerBlocks: Record<string, ReactNode> = {
    "editorial-sections": (
      <>
      <Band>
                <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500"><T k="home_curated_for_you" /></p>
                    <h2 className="font-serif text-2xl font-bold text-[#0a0a0a]"><T k="home_discover_more" /></h2>
                  </div>
                  <Link to="/discover" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline"><T k="index_open_discover" />{" "}</Link>
                </div>

            <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
              <div className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg">
                <div className="grid gap-6 p-6 sm:grid-cols-[1.2fr_1fr] sm:p-8">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300"><T k="cv_home_kicker" /></p>
                    <h2 className="mt-2 font-serif text-3xl tracking-tight"><T k="cv_home_title" /></h2>
                    <p className="mt-2 text-sm text-white/75"><T k="cv_home_text" /></p>
                    <a
                      href="/services/cv-builder"
                      className="mt-5 inline-flex rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-amber-300"
                    >
                      <T k="cv_home_button" />
                    </a>
                  </div>
                  <CvPoints />
                </div>
              </div>
            </section>

      {visible("editorial-sections") ? (
                <HomepageEditorialSections
                  limitSections={40}
                  excludeIds={[lead?.id, ...sideStack.map((x) => x.id), ...mustReadsPick.map((x) => x.id)].filter((x): x is string => !!x)}
                  topics={prefs.topics}
                  onShownIds={setEditorialIds}
            hiddenKeys={prefs.hidden}
                />
              ) : null}
              </Band>
      </>
    ),
    "platform-modules": (
      visible("platform-modules") ? (
              <Band soft>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="contents">
                    {platformOrder(myRole).map((card) => (
                      <div key={card} className="contents">{platformCard(card)}</div>
                    ))}
                  </div>
                </div>
              </Band>
              ) : null
    ),
    "live-jobs": (
      visible("live-jobs") ? <HomeJobsBand careerInterests={careerChoices} counties={prefs.locations} skills={jobSignals.skills} employment={prefs.jobPrefs.filter((j) => j.startsWith("employment:")).map((j) => j.slice(11))} experience={prefs.jobPrefs.filter((j) => j.startsWith("experience:")).map((j) => j.slice(11))} /> : null
    ),
    "live-events": (
      visible("live-events") ? <HomeEventsBand counties={prefs.locations} interestWords={listingWords} /> : null
    ),
    "themed-bands": (
      (() => {
                const ent = take(bandStories(unique, THEMED_BANDS.entertainment), THEMED_BANDS.entertainment.take);
                const pol = take(bandStories(unique, THEMED_BANDS.politics), THEMED_BANDS.politics.take);
                const opi = take(bandStories(unique, THEMED_BANDS.opinion), THEMED_BANDS.opinion.take);
                const hope = take(bandStories(unique, THEMED_BANDS.hope), THEMED_BANDS.hope.take);
                const biz = take(bandStories(unique, THEMED_BANDS.business), THEMED_BANDS.business.take);
                const live = unique.slice(0, THEMED_BANDS.live.take);
                const local = take(bandStories(unique, THEMED_BANDS.local), THEMED_BANDS.local.take);
                const numbers = take(pools.mostRead || [], THEMED_BANDS.numbers.take);
                if (!visible("themed-bands")) return null;
          const localPicks = prefs.locations.length ? unique.filter((st) => prefs.locations.includes(detectLocation(st.title, st.dek, st.category) ?? "")) : [];
                return (
                  <Band soft>
                    <div className="space-y-8">
                      {live.length >= THEMED_BANDS.live.minItems ? (
                        <SectionFrame variant="marquee" eyebrow="Live now" title={(<T k="home_breaking_across_ledgerline" />) as any} href="/discover" linkLabel="Open Discover">
                          <HeadlineMarquee stories={live} />
                        </SectionFrame>
                      ) : null}
                      {numbers.length >= THEMED_BANDS.numbers.minItems ? (
                        <SectionFrame variant="stats" eyebrow="By the numbers" title={(<T k="home_most_read_right_now" />) as any} href="/discover">
                          <StatTiles stories={numbers} />
                        </SectionFrame>
                      ) : null}
                      {(prefs.locations.length ? localPicks : local).length >= THEMED_BANDS.local.minItems ? (
                        <SectionFrame variant="local" eyebrow="Local" title={(<T k="home_your_neighbourhood" />) as any} href="/section/$category" params={{ category: "local" }}>
                          <LocalBoard stories={prefs.locations.length ? localPicks : local} />
                          {!prefs.locations.length ? (
                            <p className="mt-3 text-sm text-neutral-700">
                              Showing national highlights.{" "}
                              <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_PERSONALIZE_EVENT))} className="font-bold text-rose-700 underline">Choose your county</button> to see local news here.
                            </p>
                          ) : null}
                        </SectionFrame>
                      ) : null}
                      {ent.length >= THEMED_BANDS.entertainment.minItems ? (
                        <SectionFrame variant="reel" eyebrow="Entertainment" title={(<T k="home_watch_and_read_the_buzz" />) as any} href="/entertainment" linkLabel="All entertainment">
                          <ReelStrip stories={ent} />
                        </SectionFrame>
                      ) : null}
                      {biz.length >= THEMED_BANDS.business.minItems ? (
                        <SectionFrame variant="stacked" eyebrow="Business" title={(<T k="home_markets_and_money" />) as any} href="/section/$category" params={{ category: "business" }}>
                          <StackedFeature stories={biz} />
                        </SectionFrame>
                      ) : null}
                      {pol.length >= THEMED_BANDS.politics.minItems ? (
                        <SectionFrame variant="versus" eyebrow="Elections and politics" title={(<T k="home_both_sides_side_by_side" />) as any} href="/section/$category" params={{ category: "politics" }}>
                          <VersusBoard stories={pol} />
                        </SectionFrame>
                      ) : null}
                      {unique.length >= THEMED_BANDS.digest.minItems ? (
                        <SectionFrame variant="newspaper" eyebrow="The desk" title={(<T k="home_front_page_digest" />) as any} href="/headlines" linkLabel="All headlines">
                          <NewspaperColumns stories={take(unique, 6, 2)} />
                        </SectionFrame>
                      ) : null}
                      {opi.length >= THEMED_BANDS.opinion.minItems ? (
                        <SectionFrame variant="opinion" eyebrow="Opinion" title={(<T k="home_voices_and_columns" />) as any} href="/section/$category" params={{ category: "opinion" }}>
                          <QuoteOpinion stories={opi} />
                        </SectionFrame>
                      ) : null}
                      {hope.length >= THEMED_BANDS.hope.minItems ? (
                        <SectionFrame variant="hope" eyebrow="Hope Stories" title={(<T k="home_good_news_that_lifts_you" />) as any} href="/hope">
                          <HopeWarm stories={hope} />
                        </SectionFrame>
                      ) : null}
                    </div>
                  </Band>
                );
              })()
    ),
    "recipes": (
      visible("recipes") ? (
              <Band>
                <HomeRecipesStrip preferred={prefs.interests.filter((i) => i.startsWith("recipe:")).map((i) => i.slice(7))} />
              </Band>
              ) : null
    ),
    "for-you": (
      visible("for-you") ? (
              <Band>
                <SectionHeader title={(<T k="home_for_you_across_ledgerline" />) as any} href="/discover" linkLabel="Open Discover" />
                <CrossDiscoveryRail
                  heading=""
                  initialItems={((data as any)?.crossItems || []).filter((i: any) => !centreAvoid.has(i.id))}
                  excludeIds={Array.from(centreAvoid)}
                  renderAction={(item) => <ReasonChip item={item} prefs={rankPrefs} />}
                />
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
              ) : null
    ),
    "icymi": (
      visible("icymi") && pools.rest.length ? (
                <Band soft>
                  <SectionHeader title={DISCOVERY_TITLES.icymi} href="/discover" />
                  <MagazineBento
                    stories={pools.rest}
                    actions={(st) => <StoryActions story={st} prefs={rankPrefs} canHide={home.status === "ready" && !home.isAnonymous} onHide={(id) => void home.setStoryHidden(id, true)} onTune={(t, m) => void home.setTopicFeedback(t, m)} />}
                  />
                </Band>
              ) : null
    ),
  };
  const lowerDefault = ["editorial-sections", "platform-modules", "live-jobs", "live-events", "themed-bands", "recipes", "for-you", "icymi"];
  const lowerOrder = [...prefs.sectionOrder.filter((k) => lowerDefault.includes(k)), ...lowerDefault.filter((k) => !prefs.sectionOrder.includes(k))];

  return (
    <SiteFrame chrome={(data as any)?.chrome} today={today}>
      <HomeMagazine slot="top" />
      <div className="ll-home-premium bg-[#f7f5f2] text-[#0a0a0a]">
        {/* Masthead strip: breaking news only, or the date when there is none */}
        <BreakingMasthead today={today} />
        <PersonalHomeBar />
        {visible("contributions") ? <ContributionsModule /> : null}
        {visible("career-next-step") ? <CareerNextStep /> : null}
        {visible("franchises") ? <FranchiseRail followed={prefs.franchises} /> : null}

        <PageAd pageKey="home" placement="home" className="mx-auto max-w-[1400px] px-3 pt-3" />
        <SponsoredArticleSlot className="mx-auto max-w-[1400px] px-3 pt-3" />
        <HouseAdSlot placement="home_featured" className="mx-auto max-w-[1400px] px-3 pt-3" />
        <DistributionPlacement
          placement="home_sponsored"
          limit={3}
          title={(<T k="home_sponsored_promoted" />) as any}
          className="mx-auto max-w-[1400px] px-3 pt-3"
        />
        <DistributionPlacement
          placement="home_featured"
          limit={2}
          title={(<T k="home_featured_placements" />) as any}
          className="mx-auto max-w-[1400px] px-3 pt-2"
        />

        <div className="mx-auto max-w-[1400px] px-3 pt-3 sm:px-5">
          <LiveScoresStrip teams={prefs.interests.filter((i) => i.startsWith("team:")).map((i) => interestLabel(i) || "").filter(Boolean)} />
        </div>

        {/* ===== Breaking / daily block + sliding news with pictures ===== */}
        <Band>
          <HomeBreakingHero />
          {unique.length >= 2 ? (
            <div className="mt-6">
              <NewsSlider stories={unique.slice(0, 8)} />
            </div>
          ) : null}
        </Band>

        {/* ===== HERO: 3-column desktop ===== */}
        <div className="mx-auto max-w-[1400px] px-3 py-5 sm:px-5 lg:py-4">
          {lead ? (
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-6">
              {/* LEFT rail — discovery */}
              <aside className="order-2 space-y-6 lg:order-1 lg:col-span-3">
                {hubOn("/discover") ? (
<SectionBlock
                  title={DISCOVERY_TITLES.trendingNow}
                  href="/discover"
                  linkLabel="Explore"
                >
                  <TickerBoard stories={pools.trending} />
                </SectionBlock>
) : null}

                {hubOn("/headlines") ? (
<SectionBlock
                  title={DISCOVERY_TITLES.developing}
                  href="/headlines"
                  linkLabel="View all"
                >
                  <TimelineFeed stories={pools.developing} />
                </SectionBlock>
) : null}

                {hubOn("/hope") ? (
<SectionBlock
                  title={DISCOVERY_TITLES.community}
                  href="/hope"
                  linkLabel="Hope Stories"
                >
                  <ChipIndex stories={pools.community} />
                </SectionBlock>
) : null}

                <QuickLinks pins={prefs.pins} />
              </aside>

              {/* CENTRE — lead + secondary */}
              <div className="order-1 space-y-6 lg:order-2 lg:col-span-6">
                <section aria-labelledby="lead-heading">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
                    {DISCOVERY_TITLES.bigStories}
                  </p>
                  <LeadHero story={lead} />
                </section>

                <SpotlightMosaic stories={sideStack} />

                {hubOn("/discover") ? (
<SectionBlock
                  title={DISCOVERY_TITLES.mustReads}
                  href="/discover"
                  linkLabel="View all"
                >
                  <CardGrid3
                    stories={pools.mustReads}
                    actions={(st) => <StoryActions story={st} prefs={rankPrefs} canHide={home.status === "ready" && !home.isAnonymous} onHide={(id) => void home.setStoryHidden(id, true)} onTune={(t, m) => void home.setTopicFeedback(t, m)} />}
                  />
                </SectionBlock>
) : null}
              </div>

              {/* RIGHT rail */}
              <aside className="order-3 space-y-6 lg:col-span-3">
                {hubOn("/discover") ? (
<SectionBlock
                  title={DISCOVERY_TITLES.mostRead}
                  eyebrow="Sitewide · most read recently"
                  href="/discover"
                  linkLabel="View all"
                  dark
                >
                  <PodiumLeaderboard stories={pools.mostRead} />
                </SectionBlock>
) : null}

                {hubOn("/discover") ? (
<SectionBlock
                  title={DISCOVERY_TITLES.mostShared}
                  eyebrow="Sitewide · most shared recently"
                  href="/discover"
                  linkLabel="Explore"
                >
                  <TickerBoard stories={pools.mostShared} />
                </SectionBlock>
) : null}

                {hubOn("/jobs") ? (
<ModulePromo
                  title={DISCOVERY_TITLES.jobs}
                  body={(<T k="home_open_roles_career_moves_and_opportunities_near_you" />) as any}
                  href="/jobs"
                  cta="Browse jobs"
                  tone="slate"
                />
) : null}
                {hubOn("/events") ? (
<ModulePromo
                  title={DISCOVERY_TITLES.opportunities}
                  body={(<T k="home_events_tenders_and_community_openings" />) as any}
                  href="/events"
                  cta="See events"
                  tone="indigo"
                />
) : null}
              </aside>
            </div>
          ) : (
            <EmptyHome />
          )}
        </div>

        {lowerOrder.map((k) => (
          <div key={k} className="ll-lower-band">{lowerBlocks[k]}</div>
        ))}

        {/* Platform modules — always available */}

        {/* ===== Live jobs and events (each its own layout) ===== */}

        {/* ===== Themed bands: every theme has its own layout ===== */}

        {/* ===== Recipes kitchen (round-robin cards) ===== */}

        {/* ===== Cross discovery + fair feed ===== */}

        {/* ===== Rest grid ===== */}

        <div className="border-t border-neutral-200 bg-white py-10 text-center">
          <p className="text-sm text-neutral-500"><T k="home_keep_exploring" /></p>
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
      <HomeMePages />
      <HomeMagazine slot="main" />
    </SiteFrame>
  );
}

/* ---------- layout primitives ---------- */




function QuickLinks({ pins = [] }: { pins?: string[] } = {}) {
  const base = [
    { to: "/hope", label: "Hope Stories" },
    { to: "/events", label: "Events" },
    { to: "/jobs", label: "Jobs" },
    { to: "/entertainment", label: "Entertainment" },
    { to: "/directory", label: "BizConnect" },
    { to: "/classifieds", label: "SokoHub" },
    { to: "/heartbridge", label: "HeartBridge" },
    { to: "/polls", label: "Polls" },
  ];
  // Pinned services first (strategy 5.3). "All services" is always present.
  const pinnedLinks = pins.map((href) => ({ to: href, label: base.find((b) => b.to === href)?.label ?? href.replace(/^\//, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) }));
  const others = base.filter((b) => !pins.includes(b.to));
  const links = [...pinnedLinks, ...others, { to: "/explore-services", label: "All services" }];
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-500"><T k="index_explore_the_platform" /></p>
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


function EmptyHome() {
  return (
    <div className="px-6 py-6 text-center">
      <Link to="/discover" className="text-sm font-semibold text-rose-700 underline"><T k="index_open_discover_2" />{" "}</Link>
    </div>
  );
}

/* ---------- story cards ---------- */








function CvPoints() {
  const copy = useCopy();
  const { user, isPending } = useCurrentUserState();
  const [state, setState] = useState<{ inProgress: number; delivered: number } | null>(null);
  useEffect(() => {
    // Private: only the signed-in owner's own CV orders are read, and only for that owner.
    if (isPending || !user) {
      setState(null);
      return;
    }
    let cancelled = false;
    getMyContextFn()
      .then((c: any) => {
        if (!cancelled && c) setState({ inProgress: Number(c.cvOrdersInProgress) || 0, delivered: Number(c.cvOrdersDelivered) || 0 });
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [user?.id, isPending]);
  const nextStep = state && state.delivered > 0
    ? "Your CV is ready. Open your dashboard to download it."
    : state && state.inProgress > 0
      ? "Your CV order is in progress. Track it on your dashboard."
      : null;
  return (
    <>
    {nextStep ? <p className="mb-3 rounded-2xl bg-amber-400/20 p-3 text-sm font-semibold text-white">{nextStep}</p> : null}
    <ul className="grid content-center gap-3">
      {String(copy.cv_home_points ?? "").split("\n").filter(Boolean).map((p) => (
        <li key={p} className="rounded-2xl border-l-4 border-amber-400 bg-white p-4 text-base font-semibold text-slate-900 shadow-lg">{p}</li>
      ))}
    </ul>
    </>
  );
}

/** "Why this is here" plus a "Not interested" control. Never shown to anonymous visitors. */
function StoryActions({
  story,
  prefs,
  canHide,
  onHide,
  onTune,
}: {
  story: StoryCard;
  prefs: RankPrefs;
  canHide: boolean;
  onHide: (id: string) => void;
  onTune?: (topic: string, mode: "more" | "less") => void;
}) {
  const reason = reasonFor({ id: story.id, category: story.category, publishedAt: story.publishedOn, featured: story.featured }, prefs);
  if (!reason && !canHide) return null;
  return (
    <span className="flex max-w-[calc(100%)] flex-wrap items-center gap-1.5">
      {reason ? <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-800 shadow-sm">{reason}</span> : null}
      {canHide && onTune && story.category ? (
        <>
          <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onTune(story.category, "more"); }} className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-900 hover:bg-emerald-600 hover:text-white">More like this</button>
          <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onTune(story.category, "less"); }} className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-900 hover:bg-amber-600 hover:text-white">Less like this</button>
        </>
      ) : null}
      {canHide ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onHide(story.id);
          }}
          className="rounded-full bg-neutral-900/85 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-rose-700"
          aria-label={`Not interested in ${story.title}`}
        >
          Not interested
        </button>
      ) : null}
    </span>
  );
}

/** "Why this is here" for mixed cross-recommendation cards. Shown only when the reader's data explains it. */
function ReasonChip({ item, prefs }: { item: any; prefs: RankPrefs }) {
  const reason = item?.category ? reasonFor({ id: String(item.id), category: String(item.category) }, prefs) : null;
  if (!reason) return null;
  return <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-800 shadow-sm">{reason}</span>;
}

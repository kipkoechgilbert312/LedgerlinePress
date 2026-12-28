/**
 * Admin-configured homepage sections. Each section picks its own premium layout
 * from its topic and the admin layout setting, and never repeats the layout above it.
 */
import { useEffect, useMemo, useState } from "react";
import { applyPositions, dedupeSections, orderSections, type SectionRule } from "@/lib/news/section-families";
import { getHomepageRulesFn } from "@/lib/news/homepage-rules-function";
import { Link } from "@tanstack/react-router";
import { getHomepageEditorialSectionsFn } from "@/lib/news/api-functions";
import { SectionFrame, TickerBoard, PodiumLeaderboard, TimelineFeed, MagazineBento, SpotlightMosaic, CarouselRail, ReelStrip, StackedFeature, QuoteOpinion, CardGrid3, ChipIndex, VersusBoard, HopeWarm, EventTiles, FilmStrip, NewspaperColumns, MasonryWall, SplitFeature, AgendaList, RankingTable, StoryDeck, QuoteWall, LocalBoard, StatTiles, PolaroidWall, HeadlineMarquee, FeedRows, GalleryMosaic, type FrameVariant } from "@/components/home-layouts";

function storyImg(story: any): string {
  if (!story) return "";
  const photos = Array.isArray(story.photos) ? story.photos : [];
  const images = Array.isArray(story.images) ? story.images : [];
  const first =
    story.imageUrl ||
    story.shareImage ||
    story.share_image ||
    (typeof photos[0] === "string" ? photos[0] : photos[0]?.url) ||
    (typeof images[0] === "string" ? images[0] : images[0]?.url) ||
    "";
  return first ? String(first) : "";
}

function exploreHref(sec: any): { to: string; params?: Record<string, string> } {
  const slug = String(sec.slug || "");
  if (slug.includes("entertainment") || slug.includes("celebrity") || slug.includes("culture")) {
    return { to: "/entertainment" };
  }
  if (slug.includes("job") || slug.includes("career")) return { to: "/jobs" };
  if (slug.includes("hope") || slug.includes("human") || slug.includes("inspire") || slug.includes("good-news")) {
    return { to: "/hope" };
  }
  if (slug.includes("community") || slug.includes("local")) {
    return { to: "/section/$category", params: { category: "local" } };
  }
  if (slug.includes("business") || slug.includes("money") || slug.includes("market") || slug.includes("entrepren")) {
    return { to: "/section/$category", params: { category: "business" } };
  }
  if (slug.includes("tech") || slug.includes("innovation")) {
    return { to: "/section/$category", params: { category: "technology" } };
  }
  const cat = sec.stories?.[0]?.category;
  if (cat) return { to: "/section/$category", params: { category: String(cat) } };
  return { to: "/discover" };
}

export function HomepageEditorialSections({
  limitSections = 36,
  className = "",
  excludeIds = [],
  topics = [],
  onShownIds,
  hiddenKeys = [],
}: {
  limitSections?: number;
  className?: string;
  /** Stories already shown above this block (lead, mosaic, must-reads). Never repeated here. */
  excludeIds?: string[];
  /** The reader's followed topics. Empty for anonymous visitors, so the admin order is kept. */
  topics?: string[];
  /** Reports the story ids this block actually shows, so blocks below can avoid them. */
  onShownIds?: (ids: string[]) => void;
  /** Keys the reader hid ("ed:<slug>"). Honoured only where the admin allows reader hiding. */
  hiddenKeys?: string[];
}) {
  const [sections, setSections] = useState<any[]>([]);
  const [rules, setRules] = useState<Record<string, SectionRule>>({});

  useEffect(() => {
    let cancelled = false;
    // Admin rules are public. If they cannot be read, the defaults apply and the page still renders.
    void getHomepageRulesFn()
      .then((r: any) => {
        if (!cancelled && r && typeof r === "object") setRules(r as Record<string, SectionRule>);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getHomepageEditorialSectionsFn({ data: { limitSections } })
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) setSections(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [limitSections]);

  // Strategy 5.4: no story repeats across the page, and only personalisable families move.
  const excludeKey = excludeIds.join("|");
  const topicKey = topics.join("|");
  const hiddenKey = hiddenKeys.join("|");
  const shown = useMemo(() => {
    const hidden = new Set(hiddenKey ? hiddenKey.split("|") : []);
    const visible = sections.filter((sec) => !(hidden.has(`ed:${sec.slug}`) && rules[sec.slug || ""]?.hideable !== false));
    const deduped = dedupeSections(visible, new Set(excludeKey ? excludeKey.split("|") : []), rules);
    const ordered = orderSections(deduped, topicKey ? topicKey.split("|") : [], rules);
    return applyPositions(ordered, rules);
  }, [sections, excludeKey, topicKey, hiddenKey, rules]);

  const shownKey = shown.map((sec) => (sec.stories || []).map((s: any) => s.id).join(",")).join("|");
  useEffect(() => {
    if (!onShownIds) return;
    onShownIds(shown.flatMap((sec) => (sec.stories || []).map((s: any) => String(s.id))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey]);

  if (!shown.length) return null;

  // Each section gets a layout that differs from the one before it.
  const used: string[] = [];
  return (
    <div className={"space-y-10 " + className}>
      {shown.map((sec, idx) => {
        const stories: any[] = sec.stories || [];
        if (!stories.length) return null;
        const choice = pickLayout(sec, idx, used, stories);
        used.push(choice.variant);
        const href = exploreHref(sec);
        return (
          <div key={sec.id || sec.slug} id={`ed-${sec.slug}`}>
            <SectionFrame
              variant={choice.variant}
              eyebrow={sec.groupKey || "Discovery"}
              title={sec.title}
              description={sec.description || undefined}
              href={href.to}
              params={href.params as any}
            >
              {renderLayout(choice.variant, stories, sec)}
            </SectionFrame>
          </div>
        );
      })}
    </div>
  );
}

const FALLBACK_ORDER: FrameVariant[] = [
  "cards", "bento", "carousel", "spotlight", "chips", "stacked", "timeline", "opinion", "ticker", "reel", "versus", "hope", "podium",
  "filmstrip", "newspaper", "masonry", "split", "agenda", "ranking", "deck", "quotes", "local", "stats", "polaroid", "marquee",
  "feed", "gallery",
];

/** Pick a premium layout from the section's topic first, then the admin layout, then rotate. */
function pickLayout(sec: any, idx: number, used: string[], stories: any[] = []): { variant: FrameVariant } {
  const slug = String(sec.slug || "").toLowerCase();
  const layout = String(sec.layout || "");
  let v: FrameVariant | null = null;
  if (/film|movie|cinema|series|show/.test(slug)) v = "filmstrip";
  else if (/photo|gallery|lifestyle|fashion|travel/.test(slug)) v = "polaroid";
  else if (/agenda|calendar|schedule|week/.test(slug)) v = "agenda";
  else if (/ranking|leaderboard|table|league|standings/.test(slug)) v = "ranking";
  else if (/newspaper|front-page|headline|broadsheet/.test(slug)) v = "newspaper";
  else if (/breaking|alert|live-now|just-in/.test(slug)) v = "marquee";
  else if (/stats|numbers|data|insight/.test(slug)) v = "stats";
  else if (/quote|say|speech/.test(slug)) v = "quotes";
  else if (/local|county|neighbour|neighbor|grassroots/.test(slug)) v = "local";
  else if (/entertain|celebrit|culture|music|movie|video|film/.test(slug)) v = "reel";
  else if (/elect|politic|debate|vote|campaign/.test(slug)) v = "versus";
  else if (/opinion|column|editorial|analysis|voices/.test(slug)) v = "opinion";
  else if (/hope|inspir|good-news|human/.test(slug)) v = "hope";
  else if (/job|career|employ|vacan/.test(slug)) v = "stacked";
  else if (/event|tender|meetup/.test(slug)) v = "events" as FrameVariant;
  else if (/most-read|most-shared|trending|popular|talking|top/.test(slug)) v = "podium";
  else if (/develop|pulse|live|breaking|latest|update/.test(slug)) v = "timeline";
  else if (/business|money|market|econom|entrepren/.test(slug)) v = "stacked";
  else if (/community|local|county|city/.test(slug)) v = "chips";
  else if (layout === "lead" || layout === "spotlight") v = "spotlight";
  else if (layout === "grid") v = "bento";
  else if (layout === "multimedia") v = "carousel";
  else if (layout === "compact") v = "ticker";
  else if (layout === "list") v = "cards";
  if (!v) v = FALLBACK_ORDER[idx % FALLBACK_ORDER.length];
  if (v === "reel" && stories.length < 3) v = "carousel";
  // never repeat the previous section's look
  if (used[used.length - 1] === v) {
    v = FALLBACK_ORDER.find((x) => x !== v && x !== used[used.length - 1]) || v;
  }
  return { variant: v };
}

function renderLayout(variant: FrameVariant, stories: any[], sec: any) {
  switch (variant) {
    case "spotlight":
      return <SpotlightMosaic stories={stories} />;
    case "bento":
      return <MagazineBento stories={stories} />;
    case "carousel":
      return <CarouselRail stories={stories} />;
    case "reel":
      return <ReelStrip stories={stories} />;
    case "ticker":
      return <TickerBoard stories={stories} />;
    case "podium":
      return <PodiumLeaderboard stories={stories} />;
    case "timeline":
      return <TimelineFeed stories={stories} />;
    case "stacked":
      return <StackedFeature stories={stories} />;
    case "opinion":
      return <QuoteOpinion stories={stories} />;
    case "chips":
      return <ChipIndex stories={stories} />;
    case "versus":
      return <VersusBoard stories={stories} />;
    case "hope":
      return <HopeWarm stories={stories} />;
    case "events":
      return <EventTiles events={stories} />;
    case "filmstrip":
      return <FilmStrip stories={stories} />;
    case "newspaper":
      return <NewspaperColumns stories={stories} />;
    case "masonry":
      return <MasonryWall stories={stories} />;
    case "split":
      return <SplitFeature stories={stories} />;
    case "agenda":
      return <AgendaList stories={stories} />;
    case "ranking":
      return <RankingTable stories={stories} />;
    case "deck":
      return <StoryDeck stories={stories} />;
    case "quotes":
      return <QuoteWall stories={stories} />;
    case "local":
      return <LocalBoard stories={stories} />;
    case "stats":
      return <StatTiles stories={stories} />;
    case "polaroid":
      return <PolaroidWall stories={stories} />;
    case "marquee":
      return <HeadlineMarquee stories={stories} />;
    case "feed":
      return <FeedRows stories={stories} />;
    case "gallery":
      return <GalleryMosaic stories={stories} />;
    default:
      return <CardGrid3 stories={stories} />;
  }
}

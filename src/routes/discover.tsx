import { T } from "@/lib/site-copy";
/**
 * Universal Discover — mixed intelligent feed across news, jobs, entertainment, memes, community, ads.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getDiscoverFeedFn, trackDiscoveryEventFn } from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover · LedgerlinePress" },
      {
        name: "description",
        content: "Discover news, jobs, entertainment, memes and more in one intelligent feed.",
      },
    ],
  }),
  component: DiscoverPage,
});

const SORTS = [
  { id: "for_you", label: "For you" },
  { id: "latest", label: "Latest" },
  { id: "trending", label: "Trending" },
  { id: "discussed", label: "Most discussed" },
  { id: "recommended", label: "Recommended" },
];

const KIND_BADGE: Record<string, string> = {
  article: "News",
  job: "Job",
  entertainment: "Fun",
  meme: "Meme",
  joke: "Joke",
  community: "Community",
  ad: "Sponsored",
  event: "Event",
};

function DiscoverPage() {
  const [sort, setSort] = useState("for_you");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void getDiscoverFeedFn({ data: { sort, limit: 24 } })
      .then((r: any) => setItems(Array.isArray(r?.items) ? r.items : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [sort]);

  return (
    <SiteFrame>
      <header className="mx-auto mb-6 max-w-6xl rounded-3xl border-b-8 border-amber-400 bg-slate-950 p-7 text-white sm:p-10">
        <h2 className="font-serif text-4xl font-bold"><T k="discover_title" /></h2>
        <p className="mt-3 max-w-xl text-white/80"><T k="discover_text" /></p>
      </header>
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
        <PageAd pageKey="discover" className="mb-4" />
        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-claret"><T k="discover_discovery" /></p>
          <h1 className="font-serif text-3xl text-ink sm:text-4xl"><T k="discover_discover" /></h1>
          <p className="mt-1 max-w-2xl text-sm text-mute"><T k="discover_news_jobs_memes_entertainment_and_commun" />{" "}</p>
        </header>

        <div className="mb-6 flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSort(s.id)}
              className={
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition " +
                (sort === s.id ? "bg-slate-900 text-white" : "border border-line bg-card text-ink hover:border-claret")
              }
            >
              {s.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="ll-mosaic grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
        ) : !items.length ? (
          <div className="rounded-2xl border border-dashed border-line bg-card px-6 py-16 text-center">
            <p className="font-serif text-xl text-ink"><T k="discover_nothing_to_discover_yet" /></p>
            <p className="mt-2 text-sm text-mute"><T k="discover_publish_stories_jobs_or_entertainment_th" /></p>
            <Link to="/" className="mt-4 inline-block text-sm font-semibold text-claret"><T k="discover_back_to_home" />{" "}</Link>
          </div>
        ) : (
          <div className="ll-mosaic grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <DiscoverCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </SiteFrame>
  );
}

function DiscoverCard({ item }: { item: any }) {
  const badge = KIND_BADGE[item.kind] || item.kind;
  const isExternal = String(item.href || "").startsWith("http");

  function trackClick() {
    void trackDiscoveryEventFn({
      data: {
        contentKey: item.id,
        placement: "discover_feed",
        eventType: "click",
      },
    }).catch(() => null);
  }

  const inner = (
    <>
      <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-sm font-semibold text-slate-500">
            {badge}
          </div>
        )}
      </div>
      <div className="p-4">
        <span
          className={
            "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase " +
            (item.sponsored ? "bg-neutral-200 text-neutral-800" : "bg-claret/10 text-claret")
          }
        >
          {item.sponsored ? "Sponsored" : badge}
        </span>
        <h2 className="mt-2 text-[15px] font-semibold leading-snug text-ink line-clamp-3">{item.title}</h2>
        {item.excerpt ? <p className="mt-1.5 text-xs text-mute line-clamp-2">{item.excerpt}</p> : null}
        {item.authorName ? <p className="mt-2 text-[11px] text-mute">{item.authorName}</p> : null}
      </div>
    </>
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-md">
      {isExternal ? (
        <a href={item.href} target="_blank" rel="noopener noreferrer sponsored" className="block no-underline" onClick={trackClick}>
          {inner}
        </a>
      ) : (
        <Link to={item.href || "/"} className="block no-underline" onClick={trackClick}>
          {inner}
        </Link>
      )}
    </article>
  );
}

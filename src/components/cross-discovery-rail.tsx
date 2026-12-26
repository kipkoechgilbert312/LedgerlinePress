/**
 * Cross-category discovery rail — shows mixed recommendations under articles, jobs, memes, etc.
 * Uses the unified discovery engine; respects admin mixed/cross toggles.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  getCrossRecommendationsFn,
  trackDiscoveryEventFn,
} from "@/lib/news/api-functions";

function viewerKey() {
  try {
    let k = sessionStorage.getItem("ll-dist-viewer");
    if (!k) {
      k = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem("ll-dist-viewer", k);
    }
    return k;
  } catch {
    return "anon";
  }
}

const KIND_STYLE: Record<string, { label: string; className: string }> = {
  article: { label: "News", className: "bg-claret/10 text-claret" },
  job: { label: "Job", className: "bg-teal-100 text-teal-900" },
  entertainment: { label: "Entertainment", className: "bg-fuchsia-100 text-fuchsia-900" },
  meme: { label: "Meme", className: "bg-violet-100 text-violet-900" },
  joke: { label: "Joke", className: "bg-amber-100 text-amber-900" },
  community: { label: "Community", className: "bg-sky-100 text-sky-900" },
  ad: { label: "Sponsored", className: "bg-neutral-200 text-neutral-800" },
  event: { label: "Event", className: "bg-orange-100 text-orange-900" },
  poll: { label: "Poll", className: "bg-indigo-100 text-indigo-900" },
};

export function CrossDiscoveryRail({
  placement = "home",
  kind,
  category,
  tags,
  title,
  excludeIds,
  limit = 8,
  heading = "Discover more",
  initialItems,
}: {
  initialItems?: any[];
  placement?: string;
  kind?: string;
  category?: string;
  tags?: string[];
  title?: string;
  excludeIds?: string[];
  limit?: number;
  heading?: string;
}) {
  const [items, setItems] = useState<any[]>(initialItems || []);
  const [ready, setReady] = useState(Boolean(initialItems?.length));

  useEffect(() => {
    void getCrossRecommendationsFn({
      data: { placement, kind, category, tags, title, excludeIds, limit },
    })
      .then((r: any) => setItems(Array.isArray(r?.items) ? r.items : []))
      .catch(() => setItems([]))
      .finally(() => setReady(true));
  }, [placement, kind, category, title, limit, JSON.stringify(tags), JSON.stringify(excludeIds)]);

  if (!ready || !items.length) return null;

  return (
    <section className="mt-10 border-t border-line pt-8" aria-label={heading}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 className="font-serif text-xl text-ink sm:text-2xl">{heading}</h2>
        <Link to="/discover" className="text-xs font-semibold text-claret no-underline hover:underline">
          Open Discover →
        </Link>
      </div>
      <div className="-mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-2 scrollbar-none">
        {items.map((item) => (
          <div key={item.id} className="w-[80%] shrink-0 snap-start sm:w-[46%] lg:w-[28%]">
            <DiscoveryCard item={item} placement={placement} />
          </div>
        ))}
      </div>
    </section>
  );
}

function DiscoveryCard({ item, placement }: { item: any; placement: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const seen = useRef(false);
  const style = KIND_STYLE[item.kind] || KIND_STYLE.article;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.4 && !seen.current) {
            seen.current = true;
            void trackDiscoveryEventFn({
              data: {
                contentKey: item.id,
                placement,
                eventType: "impression",
                viewerKey: viewerKey(),
              },
            }).catch(() => null);
          }
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [item.id, placement]);

  const isExternal = String(item.href || "").startsWith("http");
  const body = (
    <>
      <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 px-3 text-center text-xs font-semibold text-neutral-500">
            {style.label}
          </div>
        )}
      </div>
      <div className="p-3">
        <span className={"inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase " + style.className}>
          {item.sponsored ? "Sponsored" : style.label}
        </span>
        <p className="mt-1.5 text-sm font-semibold leading-snug text-ink line-clamp-2">{item.title}</p>
        {item.excerpt ? <p className="mt-1 text-xs text-mute line-clamp-2">{item.excerpt}</p> : null}
      </div>
    </>
  );

  return (
    <article
      ref={ref as any}
      className="overflow-hidden rounded-xl border border-line bg-card shadow-sm transition hover:shadow-md"
    >
      {isExternal ? (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block no-underline"
          onClick={() =>
            void trackDiscoveryEventFn({
              data: { contentKey: item.id, placement, eventType: "click", viewerKey: viewerKey() },
            }).catch(() => null)
          }
        >
          {body}
        </a>
      ) : (
        <Link
          to={item.href || "/"}
          className="block no-underline"
          onClick={() =>
            void trackDiscoveryEventFn({
              data: { contentKey: item.id, placement, eventType: "click", viewerKey: viewerKey() },
            }).catch(() => null)
          }
        >
          {body}
        </Link>
      )}
    </article>
  );
}

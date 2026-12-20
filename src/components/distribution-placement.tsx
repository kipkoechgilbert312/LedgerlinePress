/**
 * Renders intelligent distribution feed for a placement.
 * Viewport impression tracking + click tracking (deduped server-side).
 */
import { useEffect, useRef, useState } from "react";
import { resolvePlacementFeedFn, trackDistributionEventFn } from "@/lib/news/api-functions";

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

export function DistributionPlacement({
  placement,
  limit,
  className = "",
  title,
}: {
  placement: string;
  limit?: number;
  className?: string;
  title?: string;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void resolvePlacementFeedFn({ data: { placement, limit } })
      .then((r: any) => setItems(Array.isArray(r?.items) ? r.items : []))
      .catch(() => setItems([]))
      .finally(() => setReady(true));
  }, [placement, limit]);

  if (!ready || items.length === 0) return null;

  return (
    <section className={className}>
      {title ? (
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <DistributionCard key={item.id} item={item} placement={placement} />
        ))}
      </div>
    </section>
  );
}

function DistributionCard({ item, placement }: { item: any; placement: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.5 && !seen.current) {
            seen.current = true;
            void trackDistributionEventFn({
              data: {
                placement,
                eventType: "impression",
                adId: item.kind === "ad" ? item.id : undefined,
                itemId: item.kind !== "ad" ? item.id : undefined,
                viewerKey: viewerKey(),
              },
            }).catch(() => null);
          }
        }
      },
      { threshold: [0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [item.id, item.kind, placement]);

  return (
    <article
      ref={ref as any}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      {item.imageUrl ? (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block aspect-[16/10] overflow-hidden bg-slate-100"
          onClick={() => {
            void trackDistributionEventFn({
              data: {
                placement,
                eventType: "click",
                adId: item.kind === "ad" ? item.id : undefined,
                itemId: item.kind !== "ad" ? item.id : undefined,
                viewerKey: viewerKey(),
              },
            }).catch(() => null);
          }}
        >
          <img src={item.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
        </a>
      ) : null}
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          {item.sponsoredLabel ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
              {item.sponsoredLabel}
            </span>
          ) : null}
          {item.advertiser ? (
            <span className="text-[11px] font-medium text-slate-500">{item.advertiser}</span>
          ) : null}
        </div>
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="mt-1 block font-semibold text-slate-900 no-underline hover:text-claret"
          onClick={() => {
            void trackDistributionEventFn({
              data: {
                placement,
                eventType: "click",
                adId: item.kind === "ad" ? item.id : undefined,
                itemId: item.kind !== "ad" ? item.id : undefined,
                viewerKey: viewerKey(),
              },
            }).catch(() => null);
          }}
        >
          {item.title}
        </a>
        {item.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>
        ) : null}
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="mt-3 inline-flex rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white no-underline"
        >
          {item.cta || "Learn more"}
        </a>
      </div>
    </article>
  );
}

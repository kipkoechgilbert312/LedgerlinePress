/**
 * Cross-category discovery rail — shows mixed recommendations under articles, jobs, memes, etc.
 * Uses the unified discovery engine; respects admin mixed/cross toggles.
 */
import type { ReactNode } from "react";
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
  renderAction,
}: {
  /** Optional per-card control (for example a "why this is here" label). */
  renderAction?: (item: any) => ReactNode;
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
    <section className={heading ? "mt-10 border-t border-line pt-8" : "mt-4"} aria-label={heading || "For you"}>
      {heading ? (
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-ink">{heading}</h2>
          <Link to="/discover" className="text-xs font-semibold text-claret no-underline hover:underline">
            Open Discover →
          </Link>
        </div>
      ) : null}
      {/* one big lead, two tiles, a dark numbered list, then wide cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {items.slice(0, 3).map((item, i) => (
          <div key={item.id} className={(i === 0 ? "col-span-2 " : "") + "relative"}>
            <DiscoveryCard item={item} placement={placement} variant={i === 0 ? "hero" : "tile"} />
            {renderAction ? <div className="absolute left-3 top-3 z-20">{renderAction(item)}</div> : null}
          </div>
        ))}
      </div>
      {items.length > 3 ? (
        <div className="mt-4 rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-3 text-white shadow-xl sm:p-5">
          {items.slice(3, 6).map((item, i) => (
            <div key={item.id} className="flex items-center gap-3 border-b border-white/10 py-3 last:border-0">
              <span className="w-7 shrink-0 text-center font-serif text-3xl font-black text-amber-300">{i + 1}</span>
              <div className="relative min-w-0 flex-1">
                <DiscoveryCard item={item} placement={placement} variant="row" />
                {renderAction ? <div className="absolute left-0 top-0 z-20">{renderAction(item)}</div> : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {items.length > 6 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.slice(6).map((item) => (
            <div key={item.id} className="relative">
              <DiscoveryCard item={item} placement={placement} variant="wide" />
              {renderAction ? <div className="absolute left-3 top-3 z-20">{renderAction(item)}</div> : null}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function DiscoveryCard({ item, placement, variant }: { item: any; placement: string; variant: "hero" | "tile" | "row" | "wide" }) {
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
  const badge = (
    <span className={"inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide " + style.className}>
      {item.sponsored ? "Sponsored" : style.label}
    </span>
  );
  const picture = (cls: string) =>
    item.imageUrl ? (
      <img src={item.imageUrl} alt="" className={"object-cover " + cls} loading={variant === "hero" ? "eager" : "lazy"} />
    ) : (
      <span className={"block bg-gradient-to-br from-rose-500 via-orange-400 to-amber-300 " + cls} />
    );
  const body =
    variant === "hero" ? (
      <span className="relative block min-h-[280px] sm:min-h-[380px]">
        {picture("absolute inset-0 h-full w-full")}
        <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 block p-5 text-white">
          {badge}
          <span className="mt-2 block font-serif text-2xl font-bold leading-tight sm:text-4xl">{item.title}</span>
          {item.excerpt ? <span className="mt-2 line-clamp-2 text-sm text-white/85">{item.excerpt}</span> : null}
        </span>
      </span>
    ) : variant === "row" ? (
      <span className="flex items-center gap-3 text-white">
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-300">{item.sponsored ? "Sponsored" : style.label}</span>
          <span className="line-clamp-2 font-semibold leading-snug">{item.title}</span>
        </span>
        {picture("h-16 w-16 shrink-0 rounded-2xl")}
      </span>
    ) : (
      <span className={variant === "wide" ? "flex gap-3 p-3" : "block"}>
        {picture(variant === "wide" ? "h-24 w-24 shrink-0 rounded-2xl" : "aspect-square w-full")}
        <span className={"block min-w-0 " + (variant === "wide" ? "" : "p-3")}>
          {badge}
          <span className="mt-1.5 line-clamp-3 font-serif text-[15px] font-bold leading-snug text-neutral-950">{item.title}</span>
        </span>
      </span>
    );

  return (
    <article
      ref={ref as any}
      className={variant === "row" ? "" : "h-full overflow-hidden rounded-3xl shadow-lg transition hover:-translate-y-0.5 " + (variant === "hero" ? "bg-slate-900" : "border border-neutral-200 bg-white")}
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

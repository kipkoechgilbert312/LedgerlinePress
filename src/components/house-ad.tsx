import { useEffect, useState } from "react";
import {
  getHouseAdsForPlacementFn,
  recordHouseAdClickFn,
  recordHouseAdImpressionFn,
} from "@/lib/news/api-functions";

export type HouseAdItem = {
  id: string;
  title: string;
  body?: string;
  image_url?: string;
  link_url: string;
  link_external?: boolean;
  blink?: boolean;
  cta_label?: string;
  advertiser_name?: string;
  is_premium?: boolean;
};

/** Single creative styled like a labeled display / native ad */
export function HouseAdCard({ ad }: { ad: HouseAdItem }) {
  useEffect(() => {
    void recordHouseAdImpressionFn({ data: { id: ad.id } });
  }, [ad.id]);

  const href = ad.link_url || "#";
  const external = ad.link_external !== false && /^https?:\/\//i.test(href);

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer sponsored" : "noopener"}
      onClick={() => void recordHouseAdClickFn({ data: { id: ad.id } })}
      className="block overflow-hidden rounded-lg border border-line bg-card no-underline transition hover:border-mute"
    >
      <p className="border-b border-line px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-mute">
        Advertisement
        {ad.is_premium ? " · Featured" : ""}
        {ad.advertiser_name ? ` · ${ad.advertiser_name}` : ""}
      </p>
      {ad.image_url ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-line/30">
          <img
            src={ad.image_url}
            alt=""
            className={`h-full w-full object-cover ${ad.blink ? "animate-pulse" : ""}`}
          />
        </div>
      ) : null}
      <div className="p-3">
        <p className={`text-sm font-semibold text-ink ${ad.blink ? "animate-pulse" : ""}`}>
          {ad.title}
        </p>
        {ad.body ? <p className="mt-1 line-clamp-2 text-xs text-mute">{ad.body}</p> : null}
        <p className="mt-2 text-xs font-semibold text-claret">{ad.cta_label || "Learn more"} →</p>
      </div>
    </a>
  );
}

/** Rotates admin/self-serve house ads for a placement; Google-like label */
export function HouseAdSlot({
  placement,
  className = "",
  rotateSec = 12,
}: {
  placement: string;
  className?: string;
  rotateSec?: number;
}) {
  const [ads, setAds] = useState<HouseAdItem[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    void getHouseAdsForPlacementFn({ data: { placement } })
      .then((r) => setAds(r.ads || []))
      .catch(() => setAds([]));
  }, [placement]);

  useEffect(() => {
    if (ads.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % ads.length), rotateSec * 1000);
    return () => clearInterval(t);
  }, [ads.length, rotateSec]);

  if (!ads.length) return null;
  const ad = ads[idx % ads.length];
  return (
    <aside className={className} aria-label="Advertisement">
      <HouseAdCard ad={ad} />
    </aside>
  );
}

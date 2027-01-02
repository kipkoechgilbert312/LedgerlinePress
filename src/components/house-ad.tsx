import { useEffect, useState } from "react";
import { getHouseAdsForPlacementFn } from "@/lib/news/api-functions";
import { AdCreative, type AdCreativeData } from "@/components/ad-creative";
import { formatForSlot, type AdFormat } from "@/lib/news/ad-creative";

export type HouseAdItem = AdCreativeData & { id: string };

/** A single advert card. */
export function HouseAdCard({ ad, format = "native" }: { ad: HouseAdItem; format?: AdFormat }) {
  return <AdCreative ad={ad} format={format} />;
}

/**
 * One advert per slot, rotated fairly. The slot has a fixed width, so adverts never
 * overlap other content, no matter how many adverts exist in the database.
 */
export function HouseAdSlot({
  placement,
  className = "",
  rotateSec = 12,
  format,
}: {
  placement: string;
  className?: string;
  rotateSec?: number;
  format?: AdFormat;
}) {
  const resolved = format ?? formatForSlot(placement);
  const [ads, setAds] = useState<HouseAdItem[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getHouseAdsForPlacementFn({ data: { placement } })
      .then((r) => {
        if (!cancelled) setAds(r.ads || []);
      })
      .catch(() => {
        if (!cancelled) setAds([]);
      });
    return () => {
      cancelled = true;
    };
  }, [placement]);

  useEffect(() => {
    if (ads.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % ads.length), rotateSec * 1000);
    return () => clearInterval(t);
  }, [ads.length, rotateSec]);

  if (!ads.length) return null;
  const ad = ads[idx % ads.length]!;
  return (
    <aside
      className={className}
      aria-label="Advertisement"
      style={{ width: "100%", minWidth: 0, maxWidth: "100%", overflow: "hidden" }}
    >
      <HouseAdCard key={ad.id} ad={ad} format={resolved} />
    </aside>
  );
}

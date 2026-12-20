import { useEffect, useState } from "react";
import { AutoRotatingAd } from "@/components/ad-slot";
import { HouseAdSlot } from "@/components/house-ad";
import { resolvePageAdFn } from "@/lib/news/api-functions";

/**
 * Network ads + house ads. Respects admin all-pages policy and per-page partner selection.
 * Never shows an empty "Advertisement" shell when there is no creative to display.
 */
export function PageAd({
  pageKey,
  placement,
  slotIndex = 0,
  className = "",
}: {
  pageKey?: string;
  placement?: string;
  slotIndex?: number;
  className?: string;
}) {
  const [enabled, setEnabled] = useState(true);
  const [hasNetwork, setHasNetwork] = useState(false);
  const [hasHouse, setHasHouse] = useState(false);
  const place = placement || pageKey || "home";
  const resolvedPageKey = pageKey || place;
  const networkPlacement = (
    ["home", "story", "rail", "jobs", "footer", "community"].includes(place)
      ? place
      : "home"
  ) as "home" | "story" | "rail" | "jobs" | "footer" | "community";

  useEffect(() => {
    void resolvePageAdFn({ data: { pageKey: resolvedPageKey, placement: place } })
      .then((r) => setEnabled(r.enabled !== false))
      .catch(() => setEnabled(true));
  }, [resolvedPageKey, place]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const { rotatingAdsFn, getHouseAdsForPlacementFn } = await import(
          "@/lib/news/api-functions"
        );
        const [net, house] = await Promise.all([
          rotatingAdsFn({ data: { placement: networkPlacement } }).catch(() => ({
            items: [],
          })),
          getHouseAdsForPlacementFn({ data: { placement: place } }).catch(() => ({
            ads: [],
          })),
        ]);
        if (cancelled) return;
        const items = (net as any)?.items || [];
        const valid = items.filter((i: any) => i && i.kind && i.kind !== "empty");
        setHasNetwork(valid.length > 0);
        setHasHouse(Array.isArray((house as any)?.ads) && (house as any).ads.length > 0);
      } catch {
        if (!cancelled) {
          setHasNetwork(false);
          setHasHouse(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [place, networkPlacement]);

  if (!enabled) return null;
  // Do not render an empty Advertisement banner when nothing is configured
  if (!hasNetwork && !hasHouse) return null;

  return (
    <div className={`space-y-3 ${className}`}>
      {hasHouse ? <HouseAdSlot placement={place} /> : null}
      {hasNetwork ? (
        <AutoRotatingAd placement={networkPlacement} slotIndex={slotIndex} />
      ) : null}
    </div>
  );
}

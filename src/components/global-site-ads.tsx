/**
 * Site-wide ads bootstrap.
 * - Admin enable/disable via resolvePageAdFn (existing policy)
 * - No empty ad shells
 * - No ads on desk, dashboards, auth, API
 * - Density: only top OR bottom on non-home pages to avoid stacking annoyance
 * - Optional distribution cards when placement inventory exists
 */
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { AutoRotatingAd } from "@/components/ad-slot";
import { HouseAdSlot } from "@/components/house-ad";
import { DistributionPlacement } from "@/components/distribution-placement";
import { resolvePageAdFn } from "@/lib/news/api-functions";

function pageKeyFromPath(pathname: string): string {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/") return "home";
  if (p.startsWith("/story") || p.startsWith("/article")) return "story";
  if (p.startsWith("/category") || p.startsWith("/section")) return "section";
  if (p.startsWith("/community")) return "community";
  if (p.startsWith("/jobs") || p.startsWith("/careers") || p.startsWith("/companies")) return "jobs";
  if (p.startsWith("/entertainment")) return "entertainment";
  if (p.startsWith("/heartbridge")) return "heartbridge";
  if (p.startsWith("/savings")) return "savings";
  if (p.startsWith("/classifieds")) return "classifieds";
  if (p.startsWith("/directory")) return "directory";
  if (p.startsWith("/events")) return "events";
  if (p.startsWith("/courses")) return "courses";
  if (p.startsWith("/hope")) return "hope";
  if (p.startsWith("/football")) return "football";
  if (p.startsWith("/advertise")) return "advertise";
  if (p.startsWith("/search")) return "search";
  if (p.startsWith("/desk")) return "desk";
  return "global";
}

function isQuietPath(pathname: string): boolean {
  return (
    pathname.startsWith("/api") ||
    pathname.startsWith("/desk") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.includes("dashboard") ||
    pathname.startsWith("/account") ||
    pathname.endsWith(".xml") ||
    pathname.endsWith(".txt") ||
    pathname.includes("manifest") ||
    pathname.includes("verify-email") ||
    pathname.includes("reset-password")
  );
}

function distPlacementFor(pageKey: string): string | null {
  const map: Record<string, string> = {
    home: "home_sponsored",
    jobs: "jobs_promo",
    entertainment: "entertainment_feed",
    classifieds: "marketplace",
    story: "story_inline",
    section: "home_rail",
    global: "home_rail",
  };
  return map[pageKey] || null;
}

function AdBox({
  pageKey,
  slotIndex,
  className,
}: {
  pageKey: string;
  slotIndex: number;
  className?: string;
}) {
  const [policyOn, setPolicyOn] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [placement, setPlacement] = useState<"home" | "story" | "rail" | "jobs" | "footer" | "community">("home");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const r = await resolvePageAdFn({ data: { pageKey } });
        if (cancelled) return;
        const on = r.enabled !== false;
        setPolicyOn(on);
        const place = (
          ["home", "story", "rail", "jobs", "footer", "community"].includes(pageKey) ? pageKey : "home"
        ) as typeof placement;
        setPlacement(place);
        if (!on) {
          setHasContent(false);
          return;
        }
        // Probe creatives without rendering empty shells
        const { rotatingAdsFn: listRotatingAdsFn, getHouseAdsForPlacementFn: listHouseAdsFn } = await import("@/lib/news/api-functions");
        const [net, house] = await Promise.all([
          listRotatingAdsFn({ data: { placement: place } }).catch(() => ({ items: [] })),
          listHouseAdsFn({ data: { placement: pageKey } }).catch(() => ({ ads: [] })),
        ]);
        if (cancelled) return;
        const items = ((net as any)?.items || []).filter((i: any) => i && i.kind && i.kind !== "empty");
        const houseAds = (house as any)?.ads || [];
        setHasContent(items.length > 0 || houseAds.length > 0);
      } catch {
        if (!cancelled) {
          setPolicyOn(false);
          setHasContent(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pageKey]);

  if (!policyOn || !hasContent) return null;

  return (
    <div className={className || "mx-auto w-full max-w-5xl px-3 py-2"}>
      <div className="rounded-xl border border-line/50 bg-paper/50 p-2">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-mute">Advertisement</p>
        <HouseAdSlot placement={pageKey} />
        <AutoRotatingAd placement={placement} slotIndex={slotIndex} />
      </div>
    </div>
  );
}

export function GlobalSiteAds({ position }: { position: "top" | "bottom" }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const pageKey = pageKeyFromPath(pathname);

  if (isQuietPath(pathname)) return null;

  // Density: home can use both; other pages only bottom (or only top on story)
  if (pathname !== "/" && position === "top" && !pathname.startsWith("/story")) {
    return null;
  }
  if (pathname.startsWith("/story") && position === "bottom") {
    // story: top only to avoid double stack
    return null;
  }

  return (
    <>
      <AdBox
        pageKey={pageKey}
        slotIndex={position === "top" ? 0 : 1}
        className={
          position === "top"
            ? "mx-auto w-full max-w-5xl px-3 pb-1 pt-3"
            : "mx-auto w-full max-w-5xl px-3 pb-6 pt-2"
        }
      />
      {position === "bottom" && distPlacementFor(pageKey) ? (
        <div className="mx-auto w-full max-w-5xl px-3 pb-4">
          <DistributionPlacement placement={distPlacementFor(pageKey)!} limit={2} title="Promoted" />
        </div>
      ) : null}
    </>
  );
}

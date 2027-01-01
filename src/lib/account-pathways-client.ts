import { PATHWAY_DEFAULTS } from "@/lib/account-pathway-defaults";
import { useEffect, useState } from "react";
import { accountPathwaysFn } from "@/lib/news/account-pathways-function";
import type { Pathway } from "@/lib/news/account-pathways.server";

// shown when the server sends nothing, so a screen is never blank
const defaults = () => PATHWAY_DEFAULTS.map((p) => ({ registrationOpen: true, ...p })) as Pathway[];
let cache: Promise<Pathway[]> | null = null;

/** One request per page load, shared by every screen that needs it. */
export function loadPathways(): Promise<Pathway[]> {
  if (cache) return cache;
  const pending: Promise<Pathway[]> = accountPathwaysFn()
    .then((r: any) => (Array.isArray(r) && r.length ? (r as Pathway[]) : defaults()))
    .catch(() => {
      cache = null;
      return [] as Pathway[];
    });
  cache = pending;
  return pending;
}

export function usePathways(): { list: Pathway[]; ready: boolean } {
  const [list, setList] = useState<Pathway[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void loadPathways().then((rows) => {
      if (!cancelled) {
        setList(rows);
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return { list, ready };
}

export function usePathway(kind: string): Pathway | null {
  const { list } = usePathways();
  return list.find((p) => p.key === kind) ?? null;
}

/** The text fields a screen needs. Empty while loading, so no old copy flashes. */
export function pathwayText(p: Pathway | null) {
  return {
    title: p?.title ?? "",
    kicker: p?.kicker ?? "",
    heading: p?.heading ?? "",
    blurb: p?.blurb ?? "",
    benefits: p ? p.benefits.split("\n").map((x) => x.trim()).filter(Boolean) : ([] as string[]),
    earnNote: p?.earnNote ?? "",
    loginSubtitle: p?.loginSubtitle ?? "",
    dashboard: p?.dashboardLabel ?? "",
    readyMessage: p?.readyMessage ?? "",
    icon: p?.icon ?? "",
  };
}

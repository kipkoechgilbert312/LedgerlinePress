import { useEffect, useState } from "react";
import { publicAdsConfigFn } from "@/lib/news/ads-manager-function";

/**
 * One ad place. Renders only when the site, the place, a creative and the content all allow it.
 * Partner code runs in a sandboxed frame: it cannot read the page, the session or the cookies.
 * The "Advertisement" label is always shown.
 */
type Config = {
  enabled: boolean;
  slots: Record<string, { heightPx: number }>;
  creatives: { slotId: string; html: string; weight: number }[];
};

let cached: Promise<Config> | null = null;
function loadConfig(): Promise<Config> {
  if (!cached) {
    cached = (publicAdsConfigFn() as Promise<Config>).catch(() => {
      cached = null;
      return { enabled: false, slots: {}, creatives: [] } as Config;
    });
  }
  return cached;
}

function pickWeighted<T extends { weight: number }>(items: T[]): T | null {
  const total = items.reduce((s, i) => s + i.weight, 0);
  if (!items.length || total <= 0) return null;
  let r = Math.random() * total;
  for (const i of items) {
    r -= i.weight;
    if (r < 0) return i;
  }
  return items[items.length - 1];
}

function frameDoc(html: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style></head><body>${html}</body></html>`;
}

export function ManagedAd({ slot, contentAdsEnabled = true, className = "" }: { slot: string; contentAdsEnabled?: boolean; className?: string }) {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [pick, setPick] = useState<{ html: string } | null>(null);

  useEffect(() => {
    let alive = true;
    if (!contentAdsEnabled) return;
    void loadConfig().then((c) => {
      if (!alive) return;
      setCfg(c);
      const pool = c.creatives.filter((x) => x.slotId === slot);
      setPick(pickWeighted(pool));
    });
    return () => { alive = false; };
  }, [slot, contentAdsEnabled]);

  if (!contentAdsEnabled || !cfg?.enabled || !pick) return null;
  const place = cfg.slots[slot];
  if (!place) return null;

  return (
    <aside aria-label="Advertisement" className={"mx-auto my-6 w-full max-w-3xl " + className}>
      <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Advertisement</p>
      <iframe
        title="Advertisement"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        srcDoc={frameDoc(pick.html)}
        loading="lazy"
        style={{ width: "100%", height: place.heightPx, border: 0, display: "block" }}
      />
    </aside>
  );
}

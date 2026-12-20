import { useEffect, useRef, useState } from "react";

const CLIENT = /^ca-pub-\d{8,20}$/;
const SLOT = /^\d{6,14}$/;

export function useAdsense(client: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !CLIENT.test(client)) return;
    // Consent-aware serving: without explicit "accept all", request non-personalized ads only.
    try {
      const w = window as Window & { adsbygoogle?: any[] & { requestNonPersonalizedAds?: number } };
      w.adsbygoogle = w.adsbygoogle || ([] as any);
      const apply = () => {
        const level = localStorage.getItem("ll-cookie-consent");
        (w.adsbygoogle as any).requestNonPersonalizedAds = level === "all" ? 0 : 1;
      };
      apply();
      window.addEventListener("ll-cookie-consent", apply);
    } catch {
      /* storage blocked: leave AdSense defaults */
    }
    if (document.getElementById("ledgerline-adsense")) return;
    const script = document.createElement("script");
    script.id = "ledgerline-adsense";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    document.head.appendChild(script);
  }, [client, enabled]);
}

/** Inject network header script once per network id */
export function useAdHeaderScript(networkId: string, headerScript: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !headerScript || !networkId) return;
    const id = `ledgerline-ad-header-${networkId}`;
    if (document.getElementById(id)) return;
    const wrap = document.createElement("div");
    wrap.id = id;
    wrap.style.display = "none";
    wrap.innerHTML = headerScript;
    // Move scripts so they execute
    document.head.appendChild(wrap);
    wrap.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      if (old.src) s.src = old.src;
      else s.textContent = old.textContent;
      s.async = old.async;
      document.head.appendChild(s);
    });
  }, [networkId, headerScript, enabled]);
}

export function AdSlot({
  enabled,
  client,
  slot,
}: {
  enabled: boolean;
  client: string;
  slot: string;
}) {
  useEffect(() => {
    if (!enabled || !CLIENT.test(client) || !SLOT.test(slot)) return;
    const w = window as Window & { adsbygoogle?: unknown[] };
    try {
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      /* AdSense rejects empty or unverified slots; the page still stands. */
    }
  }, [enabled, client, slot]);

  if (!enabled || !CLIENT.test(client) || !SLOT.test(slot)) return null;
  return (
    <aside aria-label="Advertisement" className="border border-line bg-card p-3">
      <p className="mb-2 text-xs font-semibold tracking-widest text-mute uppercase">Advertisement</p>
      <ins
        className="adsbygoogle block min-h-24"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}

/**
 * Renders any admin-configured network placement:
 * - AdSense slot
 * - Adsterra / Propeller / custom HTML+JS
 * - House ad HTML
 */
export function NetworkAd({
  placement,
}: {
  placement: {
    kind: "empty" | "adsense" | "html";
    networkId: string;
    networkName: string;
    headerScript: string;
    html: string;
    adsenseClient: string;
    adsenseSlot: string;
  };
}) {
  const ref = useRef<HTMLDivElement>(null);
  useAdHeaderScript(placement.networkId, placement.headerScript, placement.kind !== "empty");

  useEffect(() => {
    if (placement.kind !== "html" || !ref.current || !placement.html) return;
    ref.current.innerHTML = placement.html;
    // Execute inline scripts inside the placement HTML
    ref.current.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      if (old.src) {
        s.src = old.src;
        s.async = true;
      } else {
        s.textContent = old.textContent;
      }
      old.parentNode?.replaceChild(s, old);
    });
  }, [placement.kind, placement.html, placement.networkId]);

  if (placement.kind === "empty") return null;

  if (placement.kind === "adsense") {
    return (
      <AdSlot enabled client={placement.adsenseClient} slot={placement.adsenseSlot} />
    );
  }

  return (
    <aside aria-label="Advertisement" className="border border-line bg-card p-3">
      <p className="mb-2 text-xs font-semibold tracking-widest text-mute uppercase">
        Advertisement
        {placement.networkName ? ` · ${placement.networkName}` : ""}
      </p>
      <div ref={ref} className="min-h-16 overflow-x-auto" />
    </aside>
  );
}



/** Cycles through multiple network placements (AdSense, Adsterra, house…). */
export function RotatingNetworkAd({
  items,
  intervalSec = 30,
  mode = "round_robin",
  enabled = true,
  initialIndex = 0,
}: {
  items: {
    kind: "empty" | "adsense" | "html";
    networkId: string;
    networkName: string;
    headerScript: string;
    html: string;
    adsenseClient: string;
    adsenseSlot: string;
  }[];
  intervalSec?: number;
  mode?: "round_robin" | "random";
  enabled?: boolean;
  /** Start on a specific partner so adjacent page slots use different networks (no overlap). */
  initialIndex?: number;
}) {
  const valid = (items || []).filter((i) => i && i.kind && i.kind !== "empty");
  const start =
    valid.length > 0 ? ((initialIndex % valid.length) + valid.length) % valid.length : 0;
  const [index, setIndex] = useState(start);

  useEffect(() => {
    if (valid.length) {
      setIndex(((initialIndex % valid.length) + valid.length) % valid.length);
    }
  }, [initialIndex, valid.length]);

  useEffect(() => {
    if (!enabled || valid.length <= 1) return;
    const ms = Math.max(5, intervalSec) * 1000;
    const timer = setInterval(() => {
      setIndex((prev) => {
        if (mode === "random") {
          if (valid.length === 1) return 0;
          let next = prev;
          // Prefer a different creative when possible
          for (let attempt = 0; attempt < 5; attempt++) {
            next = Math.floor(Math.random() * valid.length);
            if (next !== prev) break;
          }
          return next;
        }
        return (prev + 1) % valid.length;
      });
    }, ms);
    return () => clearInterval(timer);
  }, [enabled, intervalSec, mode, valid.length]);

  if (!enabled || !valid.length) return null;
  const current = valid[Math.min(index, valid.length - 1)];
  return (
    <div data-ad-rotation={`${index + 1}/${valid.length}`} data-ad-network={current.networkId}>
      <NetworkAd placement={current} key={`${current.networkId}-${index}`} />
    </div>
  );
}

/**
 * Loads rotation pool for a placement from the server and shows ONE partner at a time.
 * Pass slotIndex so different positions on the page start on different partners (no overlap).
 */
export function AutoRotatingAd({
  placement,
  slotIndex = 0,
  className = "",
}: {
  placement: "home" | "story" | "rail" | "jobs" | "footer" | "community" | "community_left" | "community_right";
  /** 0-based ad slot on the page — maps to a different partner in the pool. */
  slotIndex?: number;
  className?: string;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [intervalSec, setIntervalSec] = useState(30);
  const [mode, setMode] = useState<"round_robin" | "random">("round_robin");
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const { rotatingAdsFn } = await import("@/lib/news/api-functions");
        const res = await rotatingAdsFn({ data: { placement } });
        setItems(res.items || []);
        setIntervalSec(res.rotation?.intervalSec || 30);
        setMode(res.rotation?.mode === "random" ? "random" : "round_robin");
        setEnabled(res.rotation?.enabled !== false);
      } catch {
        setItems([]);
      }
    })();
  }, [placement]);

  if (!items.length) return null;
  return (
    <div
      className={
        className ||
        "my-3 border-y border-line bg-card/80 px-3 py-3"
      }
      data-ad-slot={slotIndex}
    >
      <RotatingNetworkAd
        items={items}
        intervalSec={intervalSec}
        mode={mode}
        enabled={enabled}
        initialIndex={slotIndex}
      />
    </div>
  );
}

/** Static organized band — single partner for a fixed slot (no time rotation if pool is empty). */
export function OrganizedAdBand({
  placement,
  slotIndex = 0,
}: {
  placement: "home" | "story" | "rail" | "jobs" | "footer" | "community" | "community_left" | "community_right";
  slotIndex?: number;
}) {
  return <AutoRotatingAd placement={placement} slotIndex={slotIndex} />;
}

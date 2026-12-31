import { useEffect, useRef, useState } from "react";

const CLIENT = /^ca-pub-\d{8,20}$/;
const SLOT = /^\d{6,14}$/;

export const PAGE_WIDE = "<!--page-wide-->";

/** Copy an element keeping every attribute; scripts are recreated so they run. */
function runnable(el: Element): Element {
  if (el.tagName !== "SCRIPT") {
    const copy = el.cloneNode(false) as Element;
    el.childNodes.forEach((c) => copy.appendChild(c.nodeType === 1 ? runnable(c as Element) : c.cloneNode()));
    return copy;
  }
  const s = document.createElement("script");
  for (const a of Array.from(el.attributes)) s.setAttribute(a.name, a.value);
  s.async = el.hasAttribute("async");
  s.textContent = el.textContent;
  return s;
}

/**
 * Banner code runs in its own frame, so document.write works and partners
 * cannot overwrite each other. AdSense must run in the page itself.
 */
function mountAdCode(host: HTMLDivElement, code: string) {
  host.innerHTML = "";
  if (code.includes("adsbygoogle")) {
    const tpl = document.createElement("template");
    tpl.innerHTML = code;
    tpl.content.childNodes.forEach((n) => host.appendChild(n.nodeType === 1 ? runnable(n as Element) : n.cloneNode()));
    return;
  }
  const frame = document.createElement("iframe");
  frame.title = "Advertisement";
  frame.style.cssText = "width:100%;border:0;height:100px";
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-top-navigation-by-user-activation");
  frame.srcdoc = `<!doctype html><base target="_blank"><body style="margin:0;text-align:center">${code}</body>`;
  frame.onload = () => {
    const body = frame.contentDocument?.body;
    if (!body) return;
    const fit = () => (frame.style.height = `${Math.max(50, body.scrollHeight)}px`);
    fit();
    new ResizeObserver(fit).observe(body);
  };
  host.appendChild(frame);
}

export function useAdsense(client: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !CLIENT.test(client)) return;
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
    const marker = document.createElement("meta");
    marker.id = id;
    document.head.appendChild(marker);
    const tpl = document.createElement("template");
    tpl.innerHTML = headerScript;
    tpl.content.querySelectorAll("*").forEach((el) => {
      if (!el.parentElement) document.head.appendChild(runnable(el));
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
    mountAdCode(ref.current, placement.html);
  }, [placement.kind, placement.html, placement.networkId]);

  if (placement.kind === "empty" || placement.html === PAGE_WIDE) return null;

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
  const usable = (items || []).filter((i) => i && i.kind && i.kind !== "empty");
  const valid = usable.filter((i) => i.html !== PAGE_WIDE);
  // page-wide codes all load at once and never take a rotation turn
  const pageWide = usable.filter((i) => i.html === PAGE_WIDE);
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

  const loaders = enabled ? pageWide.map((p) => <NetworkAd key={p.networkId} placement={p} />) : null;
  if (!enabled || !valid.length) return <>{loaders}</>;
  const current = valid[Math.min(index, valid.length - 1)];
  return (
    <div data-ad-rotation={`${index + 1}/${valid.length}`} data-ad-network={current.networkId}>
      {loaders}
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
  if (items.every((i) => i.html === PAGE_WIDE)) return <RotatingNetworkAd items={items} enabled={enabled} />;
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

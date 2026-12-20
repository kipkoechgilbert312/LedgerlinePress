import { useEffect } from "react";

/**
 * Best-effort Core Web Vitals beacon.
 * Uses the browser PerformanceObserver when available; never blocks rendering.
 * Desk can ingest samples via recordCwvSampleFn when wired.
 */
export function CwvBeacon() {
  useEffect(() => {
    if (typeof window === "undefined" || typeof PerformanceObserver === "undefined") return;
    try {
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          // Keep payload tiny — analytics / desk tools may read performance buffer
          const name = entry.name || entry.entryType;
          const value =
            "value" in entry && typeof (entry as any).value === "number"
              ? (entry as any).value
              : entry.duration;
          if (import.meta.env?.DEV) {
            // eslint-disable-next-line no-console
            console.debug("[cwv]", name, Math.round(value));
          }
        }
      });
      po.observe({ type: "largest-contentful-paint", buffered: true } as any);
      po.observe({ type: "layout-shift", buffered: true } as any);
      po.observe({ type: "event", buffered: true, durationThreshold: 16 } as any);
      return () => po.disconnect();
    } catch {
      /* unsupported browser */
    }
  }, []);
  return null;
}

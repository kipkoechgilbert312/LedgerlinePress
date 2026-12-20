import { useEffect, useRef, useState } from "react";
import { paidViewFn } from "@/lib/news/api-functions";

/**
 * Tracks dwell time and reports a paid view once rules are met.
 */
export function PaidViewTracker({
  articleId,
  minSeconds = 15,
}: {
  articleId: string;
  minSeconds?: number;
}) {
  const [status, setStatus] = useState("");
  const sent = useRef(false);

  useEffect(() => {
    const start = Date.now();
    const visitorKey =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("ll-vid") ||
          (() => {
            const id = crypto.randomUUID();
            localStorage.setItem("ll-vid", id);
            return id;
          })()
        : crypto.randomUUID();

    // AdBlock bait
    let adblockDetected = false;
    const bait = document.createElement("div");
    bait.className = "adsbox adsbygoogle ad-banner";
    bait.style.cssText = "height:1px;width:1px;position:absolute;left:-9999px;";
    document.body.appendChild(bait);

    const timer = window.setInterval(() => {
      const dwell = Math.floor((Date.now() - start) / 1000);
      if (dwell < minSeconds || sent.current) return;
      adblockDetected = bait.offsetHeight === 0 || getComputedStyle(bait).display === "none";
      sent.current = true;
      window.clearInterval(timer);
      bait.remove();
      void paidViewFn({
        data: {
          articleId,
          visitorKey,
          dwellSeconds: dwell,
          jsEnabled: true,
          cookiesEnabled: navigator.cookieEnabled,
          adblockDetected,
          country: undefined,
        },
      }).then((res) => {
        if (res.ok) setStatus("View counted");
        else setStatus(res.message || "");
      });
    }, 2000);

    return () => {
      window.clearInterval(timer);
      try { bait.remove(); } catch { /* */ }
    };
  }, [articleId, minSeconds]);

  if (!status) return null;
  return <p className="sr-only" aria-live="polite">{status}</p>;
}

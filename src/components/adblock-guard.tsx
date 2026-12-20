import { useEffect, useState } from "react";

export function AdblockGuard({ enabled, message }: { enabled?: boolean; message?: string }) {
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const bait = document.createElement("div");
    bait.className = "adsbox ad-banner adsbygoogle";
    bait.style.cssText = "height:1px;width:1px;position:absolute;left:-9999px;";
    document.body.appendChild(bait);
    requestAnimationFrame(() => {
      const hidden = bait.offsetHeight === 0 || getComputedStyle(bait).display === "none";
      setBlocked(hidden);
      bait.remove();
    });
  }, [enabled]);
  if (!enabled || !blocked) return null;
  return (
    <div className="border border-claret bg-card px-4 py-3 text-center text-sm text-claret">
      {message || "Please disable your ad blocker to support our writers."}
    </div>
  );
}

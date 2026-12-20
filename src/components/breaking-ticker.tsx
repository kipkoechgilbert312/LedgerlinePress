import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { publicBreakingFn } from "@/lib/news/engagement-extra";

export function BreakingTicker() {
  const [items, setItems] = useState<{ id: string; title: string; href: string }[]>([]);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    void publicBreakingFn()
      .then((res) => {
        setEnabled(res.enabled);
        setItems(res.items || []);
      })
      .catch(() => setEnabled(false));
  }, []);

  if (!enabled || !items.length) return null;

  const text = items.map((i) => i.title).join("   ·   ");

  return (
    <div className="border-b border-claret/30 bg-claret text-paper" role="region" aria-label="Breaking news">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-1.5 text-xs sm:text-sm">
        <span className="shrink-0 rounded bg-paper px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-claret">
          Breaking
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="animate-[marquee_28s_linear_infinite] whitespace-nowrap hover:[animation-play-state:paused]">
            {items.map((item, idx) => (
              <span key={item.id} className="inline">
                {idx > 0 ? <span className="mx-3 opacity-50">·</span> : null}
                {item.href ? (
                  item.href.startsWith("/") ? (
                    <Link to={item.href as any} className="font-semibold hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    <a href={item.href} className="font-semibold hover:underline" rel="noopener noreferrer">
                      {item.title}
                    </a>
                  )
                ) : (
                  <span className="font-semibold">{item.title}</span>
                )}
              </span>
            ))}
            {/* duplicate for seamless loop feel */}
            <span className="mx-6 opacity-40">{text.slice(0, 80)}…</span>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

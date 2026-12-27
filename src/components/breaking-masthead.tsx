import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { publicBreakingFn } from "@/lib/news/engagement-extra";

type Item = { id: string; title: string; href: string; image?: string };

/**
 * Top strip of the homepage. It shows only breaking news, as a scrolling band
 * of headlines with a thumbnail each. With no breaking news (or while loading)
 * it shows just the date.
 */
export function BreakingMasthead({ today }: { today: string }) {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let alive = true;
    void publicBreakingFn()
      .then((res) => {
        if (!alive) return;
        setItems(res.enabled ? (res.items || []).filter((i) => i.title && i.title.trim()) : []);
      })
      .catch(() => {
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!items || items.length === 0) {
    return (
      <div className="border-b border-neutral-200 bg-[#0b1220] text-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-end px-3 py-2.5 sm:px-5">
          <p className="shrink-0 text-[11px] font-medium text-white/70 sm:text-xs">{today}</p>
        </div>
      </div>
    );
  }

  // Slow enough to read: about 9 seconds per headline, never less than 40.
  const seconds = Math.max(40, items.length * 9);

  const renderItem = (item: Item, hidden: boolean) => {
    const content = (
      <>
        {item.image ? (
          <img
            src={item.image}
            alt=""
            width={44}
            height={44}
            loading="lazy"
            decoding="async"
            className="h-11 w-11 shrink-0 rounded-md object-cover ring-2 ring-white/80"
          />
        ) : (
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white/20 text-lg font-black">
            !
          </span>
        )}
        <span className="text-base font-bold leading-snug text-white group-hover:underline sm:text-lg">{item.title}</span>
        <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-rose-700">
          Read
        </span>
      </>
    );
    const cls =
      "group inline-flex items-center gap-3 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4 ring-1 ring-white/25 transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";
    return (
      <li key={`${hidden ? "b" : "a"}-${item.id}`} className="flex shrink-0 items-center whitespace-nowrap">
        {item.href && item.href.startsWith("/") ? (
          <Link to={item.href as any} className={cls} tabIndex={hidden ? -1 : undefined}>
            {content}
          </Link>
        ) : item.href ? (
          <a href={item.href} className={cls} rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined}>
            {content}
          </a>
        ) : (
          <span className={cls}>{content}</span>
        )}
        <span aria-hidden="true" className="mx-6 text-lg text-white/70">◆</span>
      </li>
    );
  };

  return (
    <div
      role="region"
      aria-label="Breaking news"
      className="border-b border-rose-900 bg-gradient-to-r from-rose-800 via-rose-600 to-rose-800 text-white shadow-[0_4px_18px_-6px_rgba(225,29,72,0.6)]"
    >
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 py-2.5 pl-3 sm:pl-5">
        <span className="flex shrink-0 items-center gap-2 rounded-md bg-white px-2.5 py-1.5 text-xs font-black uppercase tracking-widest text-rose-700">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-rose-600 opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-600" />
          </span>
          Breaking
        </span>
        <div
          className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-24px),transparent)] motion-reduce:overflow-x-auto"
        >
          <div
            className="flex w-max motion-safe:animate-[breaking-scroll_var(--breaking-speed)_linear_infinite] hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
            style={{ ["--breaking-speed" as any]: `${seconds}s` }}
          >
            <ul className="flex shrink-0 items-center">{items.map((i) => renderItem(i, false))}</ul>
            <ul aria-hidden="true" className="flex shrink-0 items-center">{items.map((i) => renderItem(i, true))}</ul>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes breaking-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

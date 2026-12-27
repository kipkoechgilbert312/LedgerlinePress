/**
 * Homepage hero block. Shows admin-posted BREAKING news (rotating headlines) when there
 * is any; otherwise a daily briefing banner. Renders the same on server and first client
 * paint, and fills in the live parts after mount.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { publicBreakingFn } from "@/lib/news/engagement-extra";

type Item = { id: string; title: string; href: string };

function Headline({ item, className }: { item: Item; className: string }) {
  if (item.href && item.href.startsWith("/")) {
    return (
      <Link to={item.href as any} className={className + " no-underline hover:underline decoration-white/50 underline-offset-4"}>
        {item.title}
      </Link>
    );
  }
  if (item.href) {
    return (
      <a href={item.href} rel="noopener noreferrer" className={className + " no-underline hover:underline decoration-white/50 underline-offset-4"}>
        {item.title}
      </a>
    );
  }
  return <span className={className}>{item.title}</span>;
}

export function HomeBreakingHero() {
  const [items, setItems] = useState<Item[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void publicBreakingFn()
      .then((r: any) => {
        if (cancelled) return;
        setEnabled(Boolean(r?.enabled));
        setItems(Array.isArray(r?.items) ? r.items : []);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % items.length), 5000);
    return () => window.clearInterval(t);
  }, [items.length]);

  const breaking = enabled && items.length > 0;
  const cur = breaking ? items[i % items.length] : null;

  if (breaking && cur) {
    return (
      <section aria-label="Breaking news" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-700 via-red-600 to-orange-500 p-6 text-white shadow-2xl sm:p-9">
        <span className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-red-700 shadow">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
            </span>
            Live · Breaking
          </span>
          <span className="text-xs font-semibold text-white/80"></span>
        </div>
        <div key={cur.id} className="relative mt-5 min-h-[5.5rem] animate-[fadeUp_0.6s_ease-out]">
          <Headline item={cur} className="block font-serif text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl" />
        </div>
        {items.length > 1 ? (
          <div className="relative mt-5 flex items-center gap-2">
            {items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                aria-label={`Show breaking story ${idx + 1}`}
                onClick={() => setI(idx)}
                className={"h-1.5 rounded-full transition-all " + (idx === i % items.length ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70")}
              />
            ))}
          </div>
        ) : null}
      </section>
    );
  }

  return null;
}

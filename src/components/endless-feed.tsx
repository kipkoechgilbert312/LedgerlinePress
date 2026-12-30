import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { FEED_PAGE, feedPageFn } from "@/lib/news/feed-function";
import { REFRESH_EVENT } from "@/components/feed-refresh";

const age = (at: string) => {
  const hours = Math.max(0, (Date.now() - Date.parse(at.replace(" ", "T").replace(/\+00$/, "Z"))) / 36e5);
  return Number.isNaN(hours) ? "" : hours < 1 ? "now" : hours < 24 ? `${Math.floor(hours)}h` : `${Math.floor(hours / 24)}d`;
};

/** Loads more stories as the reader nears the bottom. Stories already on the page are skipped. */
export function EndlessFeed({ category }: { category: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [round, setRound] = useState(0);
  const offset = useRef(0);
  const run = useRef(0);
  const busy = useRef(false);
  const end = useRef<HTMLDivElement>(null);

  const more = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const mine = run.current;
    setState("loading");
    try {
      const rows: any[] = await feedPageFn({ data: { offset: offset.current, category } });
      if (mine !== run.current) return;
      offset.current += rows.length;
      const shown = new Set(Array.from(document.querySelectorAll("main a[href^='/story/']"), (a) => a.getAttribute("href")));
      setItems((old) => [...old, ...rows.filter((r) => !shown.has(`/story/${r.slug}`) && !old.some((o) => o.id === r.id))]);
      setState(rows.length < FEED_PAGE ? "done" : "idle");
    } catch {
      if (mine === run.current) setState("error");
    } finally {
      if (mine === run.current) busy.current = false;
    }
  }, [category]);

  useEffect(() => {
    const reset = () => setRound((n) => n + 1);
    window.addEventListener(REFRESH_EVENT, reset);
    return () => window.removeEventListener(REFRESH_EVENT, reset);
  }, []);

  useEffect(() => {
    run.current++;
    busy.current = false;
    offset.current = 0;
    setItems([]);
    setState("idle");
  }, [category, round]);

  // Re-observe after each load, so a short or fully skipped page still continues.
  useEffect(() => {
    if (state !== "idle" || !end.current || typeof IntersectionObserver === "undefined") return;
    const watcher = new IntersectionObserver((e) => e[0]?.isIntersecting && void more(), { rootMargin: "600px" });
    watcher.observe(end.current);
    return () => watcher.disconnect();
  }, [state, items.length, more, round]);

  return (
    <section aria-label="More stories" className="mx-auto max-w-4xl py-4">
      {items.length > 0 && <h2 className="font-serif text-xl font-bold text-ink">More stories</h2>}
      <ul className="divide-y divide-line">
        {items.map((s) => (
          <li key={s.id} className="py-3">
            <Link to="/story/$slug" params={{ slug: s.slug }} className="flex gap-3 no-underline">
              {s.cover_url ? <img src={s.cover_url} alt="" loading="lazy" width={96} height={96} className="h-24 w-24 shrink-0 rounded-lg object-cover" /> : null}
              <span className="min-w-0">
                <span className="line-clamp-3 font-semibold text-ink">{s.title}</span>
                <span className="mt-1 block text-xs text-mute">{s.author_name} · {age(s.at)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={end} role="status" className="py-4 text-center text-sm text-mute">
        {state === "loading" && "Loading more…"}
        {state === "done" && "You’re all caught up."}
        {state === "error" && <button type="button" className="underline" onClick={() => void more()}>Couldn’t load more. Try again</button>}
      </div>
    </section>
  );
}

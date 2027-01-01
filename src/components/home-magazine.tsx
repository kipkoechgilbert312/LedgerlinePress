import { useEffect, useState } from "react";
import { magazineHomeFn } from "@/lib/news/varient-parity";
import { WidgetCard } from "@/components/sidebar-widgets";
import { T } from "@/lib/site-copy";

type Data = Awaited<ReturnType<typeof magazineHomeFn>>;
let cache: Promise<Data> | null = null;

/** Magazine desk content on the homepage. "top" holds Home top widgets; "main" holds the rest. */
export function HomeMagazine({ slot }: { slot: "top" | "main" }) {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    if (!cache || slot === "top") cache = magazineHomeFn();
    cache.then(setD).catch(() => (cache = null));
  }, [slot]);
  if (!d) return null;
  const widgets = d.widgets.filter((w) => (w.placement === "home_top") === (slot === "top") && w.placement !== "story_bottom");
  const cards = widgets.length ? (
    <div className="grid gap-4 sm:grid-cols-2">{widgets.map((w) => <WidgetCard key={w.id} widget={w} />)}</div>
  ) : null;
  if (slot === "top") return cards ? <div className="py-4">{cards}</div> : null;
  if (!cards && !d.quizzes.length && !d.galleries.length && !d.links.length && !d.badges.length) return null;
  const head = "mb-3 font-serif text-2xl font-bold";
  return (
    <section className="space-y-8 py-8">
      {d.links.length ? (
        <nav aria-label="Magazine links" className="flex gap-2 overflow-x-auto pb-1">
          {d.links.map((l) => (
            <a key={l.id} href={l.href} target={l.openNewTab ? "_blank" : undefined} rel="noreferrer" className="shrink-0 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold">{l.label}</a>
          ))}
        </nav>
      ) : null}
      {d.quizzes.length ? (
        <div className="rounded-3xl p-5 text-white sm:p-7" style={{ background: "#0f1b33" }}>
          <h2 className={head}><T k="mag_home_quizzes" /></h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.quizzes.map((q) => (
              <li key={q.id}>
                <a href={`/quiz/${q.slug}`} className="block h-full rounded-2xl border border-white/15 bg-white/5 p-4 hover:bg-white/10">
                  <span className="block font-serif text-lg leading-snug">{q.title}</span>
                  <span className="mt-3 block text-sm font-semibold" style={{ color: "#e2c06f" }}><T k="mag_home_play" /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {d.galleries.length ? (
        <div>
          <h2 className={head}><T k="mag_home_galleries" /></h2>
          <ul className="flex snap-x gap-3 overflow-x-auto pb-2">
            {d.galleries.map((g) => (
              <li key={g.id} className="w-64 shrink-0 snap-start">
                <a href={`/gallery/${g.slug}`}>
                  {g.cover ? <img src={g.cover} alt="" loading="lazy" className="h-44 w-full rounded-2xl object-cover" /> : <span className="block h-44 rounded-2xl bg-slate-200" />}
                  <span className="mt-2 block font-serif text-lg leading-snug">{g.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {cards}
      {d.badges.length ? (
        <div>
          <h2 className={head}><T k="mag_home_badges" /></h2>
          <ul className="flex flex-wrap gap-2">
            {d.badges.map((b) => <li key={b.id} className="rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold" style={{ color: b.color }}>{b.icon} {b.name}</li>)}
          </ul>
        </div>
      ) : null}
      <a href="/become-author" className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5">
        <span className="font-serif text-xl"><T k="mag_home_write" /></span>
        <span className="shrink-0 rounded-xl px-4 py-2 text-sm font-bold text-white" style={{ background: "#0f1b33" }}><T k="mag_home_apply" /></span>
      </a>
    </section>
  );
}

import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { franchiseHomeFn } from "@/lib/news/franchise";

/**
 * The homepage franchise section: the franchise tiles, then the latest approved franchise
 * stories. Followed franchises come first; "View all" always goes to the full list. Stories
 * link to the same story page as every other article, so they open the same way.
 */
export function FranchiseRail({ followed = [] }: { followed?: string[] }) {
  const [list, setList] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  useEffect(() => {
    let live = true;
    void franchiseHomeFn()
      .then((r: any) => {
        if (!live) return;
        setList(Array.isArray(r?.franchises) ? r.franchises : []);
        setStories(Array.isArray(r?.stories) ? r.stories : []);
      })
      .catch(() => live && (setList([]), setStories([])));
    return () => {
      live = false;
    };
  }, []);
  if (!list.length && !stories.length) return null;
  const ordered = [...list].sort((a, b) => Number(followed.includes(b.slug)) - Number(followed.includes(a.slug)));
  return (
    <section className="my-6" aria-label="Explore our franchises">
      <div className="mb-3 flex items-end justify-between gap-2 px-1">
        <h2 className="font-serif text-2xl font-bold">Explore Our Franchises</h2>
        {list.length ? (
          <Link to="/franchises/" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline">View all franchises</Link>
        ) : null}
      </div>

      {ordered.length ? (
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {ordered.map((f) => (
            <Link key={f.slug} to="/franchises/$slug" params={{ slug: f.slug }}
              className="relative flex h-40 w-40 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl p-3 text-white no-underline shadow-lg sm:h-44 sm:w-44"
              style={{ background: f.accent }}>
              {f.cover ? <img src={f.cover} alt="" loading="lazy" width={176} height={176} className="absolute inset-0 h-full w-full object-cover" /> : null}
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
              <span className="absolute left-3 top-3 text-3xl">{f.icon}</span>
              <span className="relative font-serif text-base font-bold leading-tight">{f.name}</span>
              <span className="relative mt-1 line-clamp-2 text-[11px] text-white/85">{f.description}</span>
            </Link>
          ))}
        </div>
      ) : null}

      {stories.length ? (
        <div className="mt-5">
          <h3 className="mb-2 px-1 text-sm font-bold uppercase tracking-wide text-slate-600">Latest franchise stories</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <li key={s.slug}>
                <a href={`/story/${s.slug}`} className="flex h-full gap-3 rounded-2xl bg-white p-3 text-neutral-900 no-underline shadow ring-1 ring-slate-200 hover:shadow-md">
                  {s.image ? <img src={s.image} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover" /> : <span aria-hidden className="h-20 w-20 shrink-0 rounded-xl" style={{ background: s.accent || "#be123c" }} />}
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wide" style={{ color: s.accent || "#be123c" }}>{s.franchise}</span>
                    <span className="line-clamp-2 font-serif text-sm font-bold leading-snug">{s.title}</span>
                    {s.dek ? <span className="mt-1 line-clamp-2 block text-xs text-slate-600">{s.dek}</span> : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { franchiseHomeFn } from "@/lib/news/franchise";

/**
 * The single franchise rail on the homepage (strategy section 5.2). Followed
 * franchises come first; the rest keep their admin order. A "View all" link
 * always goes to the full list.
 */
export function FranchiseRail({ followed = [] }: { followed?: string[] }) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    void franchiseHomeFn()
      .then((r: any) => setList(Array.isArray(r?.franchises) ? r.franchises : []))
      .catch(() => setList([]));
  }, []);
  if (!list.length) return null;
  const ordered = [...list].sort((a, b) => Number(followed.includes(b.slug)) - Number(followed.includes(a.slug)));
  return (
    <section className="my-6" aria-label="Explore our franchises">
      <div className="mb-3 flex items-end justify-between gap-2 px-1">
        <h2 className="font-serif text-2xl font-bold">Explore Our Franchises</h2>
        <Link to="/franchises/" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline">View all franchises</Link>
      </div>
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
    </section>
  );
}

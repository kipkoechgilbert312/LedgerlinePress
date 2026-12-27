import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { homeFranchisesFn } from "@/lib/news/franchise";

/** One swipeable row, so it takes little room on the homepage. */
export function FranchiseRail() {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    void homeFranchisesFn().then((r) => Array.isArray(r) && setList(r)).catch(() => null);
  }, []);
  if (!list.length) return null;
  return (
    <section className="my-6" aria-label="Explore our franchises">
      <h2 className="mb-3 px-1 font-serif text-2xl font-bold">Explore Our Franchises</h2>
      <div className="flex snap-x gap-3 overflow-x-auto pb-2">
        {list.map((f) => (
          <Link key={f.slug} to="/franchises/$slug" params={{ slug: f.slug }}
            className="relative flex h-44 w-44 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl p-3 text-white no-underline shadow-lg"
            style={{ background: f.accent }}>
            {f.cover_image ? <img src={f.cover_image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : null}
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

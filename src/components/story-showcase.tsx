import { Link } from "@tanstack/react-router";

const tones = ["bg-rose-700", "bg-indigo-800", "bg-emerald-800", "bg-slate-900"];
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Four layouts. Each section key (including new admin categories) gets one automatically. */
export function StoryShowcase({ stories, seed, linked = true }: { stories: any[]; seed: string; linked?: boolean }) {
  const layout = hash(seed) % 4;
  const tone = tones[hash(seed) % tones.length];
  const wrap = ["grid gap-4 sm:grid-cols-3", "grid gap-4 sm:grid-cols-2", "divide-y divide-line", "grid gap-5"][layout];
  return (
    <div className={"mt-6 " + wrap}>
      {stories.map((s, i) => {
        const img = s.coverUrl || s.cover_url || s.imageUrl || s.image_url;
        const lead = i === 0;
        const dark = lead || (layout === 1 && i % 5 === 3);
        const row = !lead && layout >= 2;
        const box = [
          "block overflow-hidden no-underline",
          dark ? `rounded-2xl text-white ${tone}` : layout === 2 ? "" : "rounded-2xl border border-line bg-card",
          lead ? (layout === 0 ? "sm:col-span-3" : layout === 1 ? "sm:col-span-2" : "") : "",
          row ? "flex gap-4 py-3" : "",
        ].join(" ");
        const body = (
          <>
            {img ? <img src={img} alt="" loading="lazy" className={row ? "h-24 w-28 shrink-0 rounded-xl object-cover" : `w-full object-cover ${lead ? "aspect-video" : "aspect-[4/3]"}`} /> : null}
            {layout === 2 && !lead ? <span className="font-serif text-3xl text-mute">{i + 1}</span> : null}
            <div className={row ? "min-w-0 self-center pr-3" : "p-4"}>
              <h2 className={"font-serif " + (lead ? "text-2xl sm:text-3xl" : "text-lg")}>{s.title}</h2>
              {s.dek || s.excerpt ? <p className="mt-2 line-clamp-3 text-sm opacity-80">{s.dek || s.excerpt}</p> : null}
              <p className="mt-2 text-xs opacity-70">{s.author_name || s.authorName}</p>
              {s.stats ? <p className="mt-1 text-xs opacity-70">{s.stats}</p> : null}
            </div>
          </>
        );
        return linked ? (
          <Link key={s.id} to="/story/$slug" params={{ slug: s.slug }} className={box}>{body}</Link>
        ) : (
          <article key={s.id} className={box}>{body}</article>
        );
      })}
    </div>
  );
}

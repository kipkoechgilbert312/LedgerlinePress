/**
 * Premium homepage layouts. Every section uses its own layout, so the front page
 * never repeats one card pattern down the page.
 */
import { T } from "@/lib/site-copy";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { storyImage, dekOf, Thumb, CategoryPill, Byline, AuthorAvatar } from "@/components/home-cards";

type S = any;

/* ---------- section frames: each variant has its own look ---------- */

export type FrameVariant =
  | "ticker"
  | "podium"
  | "timeline"
  | "bento"
  | "spotlight"
  | "reel"
  | "carousel"
  | "stacked"
  | "opinion"
  | "cards"
  | "chips"
  | "versus"
  | "hope"
  | "jobs"
  | "events"
  | "filmstrip"
  | "newspaper"
  | "masonry"
  | "split"
  | "agenda"
  | "ranking"
  | "deck"
  | "quotes"
  | "local"
  | "stats"
  | "polaroid"
  | "marquee";

const FRAMES: Record<FrameVariant, { wrap: string; eyebrowTone: string; titleTone: string; linkTone: string; accent: string }> = {
  ticker: { wrap: "bg-[#0b1220] text-white border-[#1e293b]", eyebrowTone: "text-amber-300", titleTone: "text-white", linkTone: "bg-white/10 text-white hover:bg-white/20", accent: "from-rose-500 via-orange-400 to-amber-300" },
  podium: { wrap: "bg-gradient-to-br from-amber-50 via-white to-orange-50 border-amber-100", eyebrowTone: "text-amber-700", titleTone: "text-neutral-950", linkTone: "bg-amber-100 text-amber-900 hover:bg-amber-200", accent: "from-amber-400 via-yellow-300 to-orange-400" },
  timeline: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-emerald-700", titleTone: "text-neutral-950", linkTone: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100", accent: "from-emerald-500 via-teal-400 to-cyan-300" },
  bento: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-rose-600", titleTone: "text-neutral-950", linkTone: "bg-rose-50 text-rose-700 hover:bg-rose-100", accent: "from-rose-500 to-pink-400" },
  spotlight: { wrap: "bg-neutral-950 text-white border-neutral-900", eyebrowTone: "text-rose-300", titleTone: "text-white", linkTone: "bg-white/10 text-white hover:bg-white/20", accent: "from-rose-500 to-fuchsia-500" },
  reel: { wrap: "bg-gradient-to-br from-violet-950 via-fuchsia-900 to-rose-900 text-white border-fuchsia-900", eyebrowTone: "text-fuchsia-200", titleTone: "text-white", linkTone: "bg-white/15 text-white hover:bg-white/25", accent: "from-fuchsia-400 to-pink-300" },
  carousel: { wrap: "bg-gradient-to-b from-sky-50 to-white border-sky-100", eyebrowTone: "text-sky-700", titleTone: "text-neutral-950", linkTone: "bg-sky-100 text-sky-900 hover:bg-sky-200", accent: "from-sky-500 to-cyan-400" },
  stacked: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-indigo-700", titleTone: "text-neutral-950", linkTone: "bg-indigo-50 text-indigo-800 hover:bg-indigo-100", accent: "from-indigo-600 to-blue-400" },
  opinion: { wrap: "bg-[#f8f4ec] border-[#eadfcb]", eyebrowTone: "text-stone-600", titleTone: "text-stone-900", linkTone: "bg-stone-900 text-white hover:bg-stone-700", accent: "from-stone-700 to-stone-400" },
  cards: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-rose-600", titleTone: "text-neutral-950", linkTone: "bg-neutral-900 text-white hover:bg-neutral-700", accent: "from-rose-500 via-orange-400 to-amber-300" },
  chips: { wrap: "bg-gradient-to-br from-slate-50 to-white border-slate-200", eyebrowTone: "text-slate-600", titleTone: "text-slate-900", linkTone: "bg-slate-900 text-white hover:bg-slate-700", accent: "from-slate-700 to-slate-400" },
  versus: { wrap: "bg-gradient-to-r from-blue-950 via-slate-900 to-red-950 text-white border-slate-800", eyebrowTone: "text-amber-300", titleTone: "text-white", linkTone: "bg-white/10 text-white hover:bg-white/20", accent: "from-blue-400 via-white to-red-400" },
  hope: { wrap: "bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 border-orange-100", eyebrowTone: "text-rose-700", titleTone: "text-neutral-950", linkTone: "bg-rose-600 text-white hover:bg-rose-700", accent: "from-rose-400 to-amber-300" },
  jobs: { wrap: "bg-gradient-to-br from-teal-950 via-slate-900 to-slate-950 text-white border-teal-900", eyebrowTone: "text-teal-300", titleTone: "text-white", linkTone: "bg-teal-400 text-teal-950 hover:bg-teal-300", accent: "from-teal-400 to-emerald-300" },
  events: { wrap: "bg-gradient-to-br from-indigo-50 via-white to-violet-50 border-indigo-100", eyebrowTone: "text-indigo-700", titleTone: "text-neutral-950", linkTone: "bg-indigo-600 text-white hover:bg-indigo-700", accent: "from-indigo-500 to-violet-400" },
  filmstrip: { wrap: "bg-[#14110f] text-white border-neutral-900", eyebrowTone: "text-amber-400", titleTone: "text-white", linkTone: "bg-amber-400 text-neutral-900 hover:bg-amber-300", accent: "from-amber-500 to-red-500" },
  newspaper: { wrap: "bg-[#fbf8f1] border-[#e6dccb]", eyebrowTone: "text-stone-700", titleTone: "text-stone-950", linkTone: "bg-stone-900 text-white hover:bg-stone-700", accent: "from-stone-900 to-stone-500" },
  masonry: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-violet-700", titleTone: "text-neutral-950", linkTone: "bg-violet-50 text-violet-800 hover:bg-violet-100", accent: "from-violet-500 to-fuchsia-400" },
  split: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-cyan-700", titleTone: "text-neutral-950", linkTone: "bg-cyan-50 text-cyan-800 hover:bg-cyan-100", accent: "from-cyan-500 to-blue-500" },
  agenda: { wrap: "bg-gradient-to-b from-blue-50/60 to-white border-blue-100", eyebrowTone: "text-blue-700", titleTone: "text-neutral-950", linkTone: "bg-blue-600 text-white hover:bg-blue-700", accent: "from-blue-600 to-sky-400" },
  ranking: { wrap: "bg-white border-neutral-200", eyebrowTone: "text-rose-600", titleTone: "text-neutral-950", linkTone: "bg-rose-600 text-white hover:bg-rose-700", accent: "from-rose-600 to-red-400" },
  deck: { wrap: "bg-neutral-100 border-neutral-200", eyebrowTone: "text-neutral-600", titleTone: "text-neutral-950", linkTone: "bg-neutral-900 text-white hover:bg-neutral-700", accent: "from-neutral-800 to-neutral-500" },
  quotes: { wrap: "bg-gradient-to-br from-fuchsia-50 via-white to-amber-50 border-fuchsia-100", eyebrowTone: "text-fuchsia-700", titleTone: "text-neutral-950", linkTone: "bg-fuchsia-600 text-white hover:bg-fuchsia-700", accent: "from-fuchsia-500 to-amber-400" },
  local: { wrap: "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100", eyebrowTone: "text-emerald-800", titleTone: "text-emerald-950", linkTone: "bg-emerald-700 text-white hover:bg-emerald-800", accent: "from-emerald-600 to-teal-400" },
  stats: { wrap: "bg-black text-white border-zinc-900", eyebrowTone: "text-lime-300", titleTone: "text-white", linkTone: "bg-lime-300 text-black hover:bg-lime-200", accent: "from-lime-300 to-emerald-400" },
  polaroid: { wrap: "bg-[#f6efe4] border-[#e8dcc6]", eyebrowTone: "text-amber-800", titleTone: "text-stone-900", linkTone: "bg-amber-800 text-white hover:bg-amber-900", accent: "from-amber-600 to-orange-300" },
  marquee: { wrap: "bg-rose-700 text-white border-rose-800", eyebrowTone: "text-rose-100", titleTone: "text-white", linkTone: "bg-white text-rose-800 hover:bg-rose-50", accent: "from-white to-rose-300" },
};

export function SectionFrame({
  variant,
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  params,
  children,
  flush,
}: {
  variant: FrameVariant;
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  params?: Record<string, string>;
  children: ReactNode;
  flush?: boolean;
}) {
  const f = FRAMES[variant];
  return (
    <section className={"relative overflow-hidden rounded-3xl border shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] " + f.wrap}>
      <div className={"h-1.5 w-full bg-gradient-to-r " + f.accent} aria-hidden="true" />
      <header className="flex flex-wrap items-end justify-between gap-3 px-5 pb-3 pt-5 sm:px-7">
        <div className="min-w-0">
          {eyebrow ? <p className={"text-[10px] font-extrabold uppercase tracking-[0.22em] " + f.eyebrowTone}>{eyebrow}</p> : null}
          <h2 className={"mt-1 font-serif text-2xl font-bold leading-tight tracking-tight sm:text-3xl " + f.titleTone}>{title}</h2>
          {description ? <p className="mt-1 max-w-2xl text-xs opacity-70 line-clamp-2">{description}</p> : null}
        </div>
        {href ? (
          <Link to={href as any} params={params as any} className={"inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-1.5 text-xs font-extrabold no-underline transition " + f.linkTone}>
            {linkLabel} <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </header>
      <div className={flush ? "" : "px-5 pb-6 sm:px-7 sm:pb-7"}>{children}</div>
    </section>
  );
}

/* ---------- story layouts ---------- */

/** Ticker board: dark scoreboard rows with big numerals (trending). */
export function TickerBoard({ stories }: { stories: S[] }) {
  return (
    <ol className="divide-y divide-white/10 rounded-2xl bg-[#0b1220] px-3 font-mono">
      {stories.slice(0, 8).map((st, i) => (
        <li key={st.id}>
          <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex items-center gap-4 py-3 no-underline">
            <span className="w-10 shrink-0 text-center text-3xl font-black tabular-nums text-amber-300/90">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1">
              <span className="block line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-white group-hover:text-amber-200">{st.title}</span>
              <span className="mt-1 flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/50">
                <span className="inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" aria-hidden="true" />
                {categoryLabel(st.category)} · {Number(st.views || 0).toLocaleString()}{" "}<T k="homelayouts_reads" />{" "}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Podium: top three on a stepped podium, the rest as a numbered list (most read). */
export function PodiumLeaderboard({ stories }: { stories: S[] }) {
  const [first, second, third] = stories;
  const rest = stories.slice(3, 8);
  const step = (st: S, rank: 1 | 2 | 3) => {
    const h = rank === 1 ? "h-44 sm:h-52" : rank === 2 ? "h-36 sm:h-40" : "h-32 sm:h-36";
    const medal = rank === 1 ? "from-amber-300 to-yellow-500" : rank === 2 ? "from-slate-200 to-slate-400" : "from-orange-300 to-amber-700";
    return (
      <Link to="/story/$slug" params={{ slug: st.slug }} className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-white p-3 no-underline shadow-md ring-1 ring-amber-100 transition hover:-translate-y-1 ${h}`}>
        <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover opacity-30 transition group-hover:opacity-40" />
        <span className={`absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br font-black text-neutral-900 shadow ${medal}`}>{rank}</span>
        <span className="relative line-clamp-3 break-words font-serif text-[13px] sm:text-[15px] font-bold leading-snug text-neutral-950">{st.title}</span>
      </Link>
    );
  };
  return (
    <div>
      <div className="grid grid-cols-3 items-end gap-3">
        {second ? step(second, 2) : <span />}
        {first ? step(first, 1) : <span />}
        {third ? step(third, 3) : <span />}
      </div>
      {rest.length ? (
        <ol className="mt-5 grid gap-x-8 rounded-2xl bg-white px-3 sm:grid-cols-2">
          {rest.map((st, i) => (
            <li key={st.id} className="border-b border-amber-100 py-3">
              <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex items-baseline gap-3 no-underline">
                <span className="font-serif text-xl font-black text-amber-500">{i + 4}</span>
                <span className="line-clamp-2 text-sm font-semibold text-neutral-900 group-hover:text-amber-700">{st.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

/** Timeline: vertical line with dots and times (developing stories, pulse). */
export function TimelineFeed({ stories }: { stories: S[] }) {
  return (
    <ol className="relative ml-3 border-l-2 border-emerald-200">
      {stories.slice(0, 7).map((st, i) => (
        <li key={st.id} className="relative pb-6 pl-7 last:pb-0">
          <span className={"absolute -left-[9px] top-1.5 h-4 w-4 rounded-full ring-4 ring-white " + (i === 0 ? "bg-emerald-500 animate-pulse" : "bg-emerald-300")} aria-hidden="true" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            {st.publishedAt || st.publishedOn ? relativeTime(st.publishedAt || st.publishedOn) : categoryLabel(st.category)}
          </p>
          <Link to="/story/$slug" params={{ slug: st.slug }} className="group mt-1 block no-underline">
            <span className="font-serif text-[17px] font-bold leading-snug text-neutral-950 group-hover:text-emerald-700">{st.title}</span>
            {dekOf(st) ? <span className="mt-1 block line-clamp-2 text-[13px] text-neutral-600">{dekOf(st)}</span> : null}
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Bento: asymmetric magazine grid (cycles big, small, wide tiles). */
export function MagazineBento({ stories }: { stories: S[] }) {
  const cells = [
    "md:col-span-2 md:row-span-2",
    "",
    "",
    "md:col-span-2",
    "",
    "",
  ];
  return (
    <div className="grid auto-rows-[minmax(140px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stories.slice(0, 6).map((st, i) => {
        const big = cells[i % cells.length]?.includes("row-span-2");
        return (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className={`group relative overflow-hidden rounded-2xl bg-neutral-900 text-white no-underline shadow-md ${cells[i % cells.length]} ${big ? "min-h-[300px]" : "min-h-[160px]"}`}>
            <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover opacity-90" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 p-4">
              <CategoryPill category={st.category} tone="white" />
              <span className={`mt-2 block font-serif font-bold leading-snug ${big ? "text-2xl" : "text-[15px] line-clamp-3"}`}>{st.title}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Spotlight: one big feature with two side stories. */
export function SpotlightMosaic({ stories }: { stories: S[] }) {
  const [lead, ...rest] = stories;
  if (!lead) return null;
  return (
    <div className="grid gap-4 rounded-3xl bg-neutral-950 p-3 lg:grid-cols-5">
      <Link to="/story/$slug" params={{ slug: lead.slug }} className="group relative overflow-hidden rounded-2xl no-underline lg:col-span-3">
        <div className="relative aspect-[16/11]">
          <Thumb src={storyImage(lead)} alt={lead.title} priority className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" aria-hidden="true" />
          <span className="absolute inset-x-0 bottom-0 p-6">
            <CategoryPill category={lead.category} tone="white" />
            <span className="mt-3 block font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">{lead.title}</span>
            <span className="mt-3 block"><Byline story={lead} size={26} light /></span>
          </span>
        </div>
      </Link>
      <div className="flex flex-col gap-4 lg:col-span-2">
        {rest.slice(0, 3).map((st) => (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group flex flex-1 gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-3 no-underline transition hover:bg-white/10">
            <span className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-neutral-800">
              <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <CategoryPill category={st.category} tone="white" />
              <span className="mt-1.5 line-clamp-2 block font-serif text-[15px] font-bold leading-snug text-white group-hover:text-rose-200">{st.title}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Carousel: swipeable large cards (multimedia, entertainment). */
export function CarouselRail({ stories }: { stories: S[] }) {
  return (
    <div className="-mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-3 scrollbar-none">
      {stories.slice(0, 10).map((st) => (
        <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group relative w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl bg-neutral-900 text-white no-underline shadow-lg sm:w-[44%] lg:w-[30%]">
          <div className="relative aspect-[4/5]">
            <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 p-5">
              <CategoryPill category={st.category} tone="white" />
              <span className="mt-2 line-clamp-3 block font-serif text-xl font-bold leading-snug">{st.title}</span>
              <span className="mt-2 block text-xs text-white/70">{(st as any).authorName || "LedgerlinePress"}</span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Reel: tall portrait cards with play badge (entertainment, video). */
export function ReelStrip({ stories }: { stories: S[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stories.slice(0, 10).map((st) => (
        <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group relative aspect-[9/14] overflow-hidden rounded-2xl bg-black no-underline shadow-xl ring-1 ring-white/10">
          <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
          <span className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" aria-hidden="true" />
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-fuchsia-700 opacity-0 shadow-lg transition group-hover:opacity-100" aria-hidden="true">▶</span>
          <span className="absolute inset-x-0 bottom-0 p-3">
            <span className="line-clamp-3 block text-[13px] font-bold leading-snug text-white">{st.title}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Stacked: feature row + numbered briefs (business, markets). */
export function StackedFeature({ stories }: { stories: S[] }) {
  const [lead, ...rest] = stories;
  if (!lead) return null;
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Link to="/story/$slug" params={{ slug: lead.slug }} className="group flex flex-col overflow-hidden rounded-2xl border border-indigo-100 bg-white no-underline shadow-sm transition hover:shadow-lg lg:col-span-3 lg:flex-row">
        <span className="relative aspect-[16/10] overflow-hidden bg-indigo-50 lg:aspect-auto lg:w-1/2">
          <Thumb src={storyImage(lead)} alt={lead.title} className="absolute inset-0 h-full w-full object-cover" />
        </span>
        <span className="flex flex-1 flex-col justify-center p-6">
          <CategoryPill category={lead.category} />
          <span className="mt-3 font-serif text-2xl font-bold leading-tight text-neutral-950 group-hover:text-indigo-700">{lead.title}</span>
          {dekOf(lead) ? <span className="mt-3 line-clamp-3 text-sm text-neutral-600">{dekOf(lead)}</span> : null}
          <span className="mt-4"><Byline story={lead} size={24} /></span>
        </span>
      </Link>
      <ul className="space-y-3 lg:col-span-2">
        {rest.slice(0, 5).map((st, i) => (
          <li key={st.id}>
            <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex gap-3 rounded-xl border border-neutral-100 p-3 no-underline transition hover:border-indigo-200 hover:bg-indigo-50/40">
              <span className="font-serif text-2xl font-black text-indigo-300">{i + 2}</span>
              <span className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 group-hover:text-indigo-700">{st.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Opinion: pull-quote lead plus editorial columns with author photos. */
export function QuoteOpinion({ stories }: { stories: S[] }) {
  const [lead, ...rest] = stories;
  if (!lead) return null;
  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <Link to="/story/$slug" params={{ slug: lead.slug }} className="group rounded-2xl bg-white p-7 no-underline shadow-sm ring-1 ring-stone-200 lg:col-span-2">
        <span className="font-serif text-6xl leading-none text-stone-300">“</span>
        <span className="mt-1 block font-serif text-2xl font-semibold italic leading-snug text-stone-900 group-hover:text-stone-600">{lead.title}</span>
        {dekOf(lead) ? <span className="mt-4 block text-sm leading-relaxed text-stone-600 line-clamp-4">{dekOf(lead)}</span> : null}
        <span className="mt-6 block"><Byline story={lead} size={32} /></span>
      </Link>
      <div className="grid gap-5 sm:grid-cols-2 lg:col-span-3">
        {rest.slice(0, 4).map((st) => (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group border-t-2 border-stone-800 pt-4 no-underline">
            <span className="font-serif text-lg font-bold leading-snug text-stone-900 group-hover:text-stone-600 line-clamp-3">{st.title}</span>
            <span className="mt-3 block"><Byline story={st} size={24} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Cards: premium uniform cards with gradient top border (community, general). */
export function CardGrid3({ stories }: { stories: S[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {stories.slice(0, 6).map((st) => (
        <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300" aria-hidden="true" />
          <span className="relative block aspect-[16/9] overflow-hidden bg-neutral-100">
            <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
          </span>
          <span className="block p-5">
            <CategoryPill category={st.category} />
            <span className="mt-2 block font-serif text-[17px] font-bold leading-snug text-neutral-950 group-hover:text-rose-700 line-clamp-2">{st.title}</span>
            <span className="mt-3 block"><Byline story={st} size={24} /></span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Chips: index of topics with thumbnail rows (community, topics). */
export function ChipIndex({ stories }: { stories: S[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {stories.slice(0, 6).map((st) => (
        <li key={st.id}>
          <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex items-center gap-3 rounded-2xl bg-white p-2.5 no-underline ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-slate-400 hover:shadow-md">
            <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
              <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="inline-block rounded-full bg-slate-900 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">{categoryLabel(st.category)}</span>
              <span className="mt-1 block line-clamp-2 text-[13px] font-semibold leading-snug text-slate-900 group-hover:text-slate-600">{st.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Versus: two stories face to face (elections, debate). */
export function VersusBoard({ stories }: { stories: S[] }) {
  const pairs: [S, S | undefined][] = [];
  for (let i = 0; i < Math.min(stories.length, 4); i += 2) pairs.push([stories[i], stories[i + 1]]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {pairs.map(([a, b], idx) => (
        <div key={idx} className="relative grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10">
          {[a, b].map((st, j) =>
            st ? (
              <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group relative block aspect-[4/5] overflow-hidden no-underline">
                <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />
                <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" aria-hidden="true" />
                <span className="absolute inset-x-0 bottom-0 p-3">
                  <span className={"text-[10px] font-black uppercase tracking-widest " + (j === 0 ? "text-blue-300" : "text-red-300")}>{j === 0 ? "Side A" : "Side B"}</span>
                  <span className="mt-1 line-clamp-3 block font-serif text-[15px] font-bold leading-snug text-white">{st.title}</span>
                </span>
              </Link>
            ) : (
              <span key={j} />
            ),
          )}
          <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-neutral-900 shadow-lg"><T k="homelayouts_vs" /></span>
        </div>
      ))}
    </div>
  );
}

/** Hope: warm, gentle cards with a heart badge. */
export function HopeWarm({ stories }: { stories: S[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {stories.slice(0, 6).map((st) => (
        <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group relative overflow-hidden rounded-3xl bg-white no-underline shadow-md ring-1 ring-orange-100 transition hover:-translate-y-1 hover:shadow-xl">
          <span className="relative block aspect-[4/3] overflow-hidden bg-orange-50">
            <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-rose-500 shadow" aria-hidden="true">♥</span>
          </span>
          <span className="block p-5">
            <span className="font-serif text-[17px] font-bold leading-snug text-neutral-950 group-hover:text-rose-700 line-clamp-2">{st.title}</span>
            {dekOf(st) ? <span className="mt-2 block text-[13px] text-neutral-600 line-clamp-2">{dekOf(st)}</span> : null}
          </span>
        </Link>
      ))}
    </div>
  );
}

/* ---------- live data layouts ---------- */

export function JobBoard({ jobs }: { jobs: S[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.slice(0, 6).map((j) => {
        const company = String(j.company_name || "Employer");
        return (
          <li key={j.id}>
            <Link to="/jobs/$slug" params={{ slug: j.slug }} className="group flex h-full items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 no-underline transition hover:-translate-y-0.5 hover:bg-white/10">
              {j.company_logo ? (
                <img src={String(j.company_logo)} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-300 to-emerald-400 font-black text-teal-950">{company.slice(0, 1)}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  {j.is_premium ? <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-neutral-900"><T k="homelayouts_featured" /></span> : null}
                  {j.employment_type ? <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-teal-100">{String(j.employment_type)}</span> : null}
                </span>
                <span className="mt-2 line-clamp-2 block font-semibold leading-snug text-white group-hover:text-teal-200">{j.title}</span>
                <span className="mt-1 block truncate text-xs text-teal-100/70">{company}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function EventTiles({ events }: { events: S[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.slice(0, 6).map((e) => {
        const d = e.startsAt ? new Date(e.startsAt) : null;
        const valid = d && !Number.isNaN(d.getTime());
        const month = valid ? d!.toLocaleString("en-GB", { month: "short" }).toUpperCase() : "SOON";
        const day = valid ? String(d!.getDate()) : "•";
        return (
          <li key={e.id}>
            <Link to="/event/$slug" params={{ slug: e.slug }} className="group flex overflow-hidden rounded-2xl bg-white no-underline shadow-sm ring-1 ring-indigo-100 transition hover:-translate-y-1 hover:shadow-xl">
              <span className="flex w-20 shrink-0 flex-col items-center justify-center bg-gradient-to-b from-indigo-600 to-violet-600 py-4 text-white">
                <span className="text-[11px] font-black tracking-widest">{month}</span>
                <span className="font-serif text-3xl font-bold leading-none">{day}</span>
              </span>
              <span className="min-w-0 flex-1 p-4">
                <span className="flex flex-wrap gap-1.5">
                  <span className={"rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase " + (e.isFree ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900")}>{e.isFree ? "Free" : "Paid"}</span>
                  {e.category ? <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">{e.category}</span> : null}
                </span>
                <span className="mt-2 line-clamp-2 block font-serif text-[16px] font-bold leading-snug text-neutral-950 group-hover:text-indigo-700">{e.title}</span>
                <span className="mt-1 block truncate text-xs text-neutral-500">{e.locationName || e.city || (e.isOnline ? "Online" : "")}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Compact jobs for the right-hand column. */
export function JobsCompact({ jobs }: { jobs: S[] }) {
  return (
    <ul className="space-y-2">
      {jobs.slice(0, 4).map((j) => (
        <li key={j.id}>
          <Link to="/jobs/$slug" params={{ slug: j.slug }} className="group flex items-center gap-3 rounded-xl px-2 py-2 no-underline transition hover:bg-white/10">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-400 text-sm font-black text-teal-950">{String(j.company_name || "E").slice(0, 1)}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white group-hover:text-teal-200">{j.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export { AuthorAvatar };

/* ---------- more layouts ---------- */

/** Filmstrip: horizontal frames with sprocket edges (entertainment, video). */
export function FilmStrip({ stories }: { stories: S[] }) {
  const sprocket = "h-2 w-2 rounded-[2px] bg-[#14110f] ring-1 ring-white/20";
  return (
    <div className="-mx-2 overflow-x-auto px-2 pb-3 scrollbar-none">
      <div className="flex gap-3">
        {stories.slice(0, 10).map((st, i) => (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group w-64 shrink-0 rounded-md bg-[#0c0a09] p-2 no-underline ring-1 ring-amber-500/20 transition hover:ring-amber-400/60">
            <span className="flex justify-between px-1 pb-1.5">
              {[0, 1, 2, 3].map((k) => <span key={k} className={sprocket} />)}
            </span>
            <span className="relative block aspect-video overflow-hidden rounded-sm bg-neutral-900">
              <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
              <span className="absolute left-2 top-2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-amber-300"><T k="homelayouts_fr" />{" "}{String(i + 1).padStart(2, "0")}</span>
            </span>
            <span className="block px-1 pt-2">
              <span className="line-clamp-2 block font-serif text-[15px] font-bold leading-snug text-white group-hover:text-amber-200">{st.title}</span>
              <span className="mt-1 block text-[10px] uppercase tracking-widest text-amber-200/60">{categoryLabel(st.category)}</span>
            </span>
            <span className="flex justify-between px-1 pt-2">
              {[0, 1, 2, 3].map((k) => <span key={k} className={sprocket} />)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Newspaper: two-column broadsheet with a drop-cap lead and column rules. */
export function NewspaperColumns({ stories }: { stories: S[] }) {
  const [lead, ...rest] = stories;
  if (!lead) return null;
  return (
    <div className="grid gap-8 lg:grid-cols-3 lg:divide-x lg:divide-stone-300">
      <Link to="/story/$slug" params={{ slug: lead.slug }} className="group lg:col-span-2 lg:pr-8 no-underline">
        <span className="block border-y-2 border-stone-900 py-1 text-center text-[10px] font-black uppercase tracking-[0.3em] text-stone-700"><T k="homelayouts_front_page" /></span>
        <span className="mt-4 block font-serif text-3xl font-black leading-tight text-stone-950 group-hover:text-stone-600 sm:text-4xl">{lead.title}</span>
        {dekOf(lead) ? (
          <span className="mt-3 block font-serif text-lg italic text-stone-600 first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-black first-letter:leading-[0.8] first-letter:text-stone-900">
            {dekOf(lead)}
          </span>
        ) : null}
        <span className="mt-4 block"><Byline story={lead} size={26} /></span>
      </Link>
      <ul className="space-y-5 lg:pl-8">
        {rest.slice(0, 5).map((st) => (
          <li key={st.id} className="border-b border-stone-300 pb-4 last:border-0">
            <Link to="/story/$slug" params={{ slug: st.slug }} className="group no-underline">
              <span className="text-[10px] font-black uppercase tracking-widest text-stone-500">{categoryLabel(st.category)}</span>
              <span className="mt-1 block font-serif text-[17px] font-bold leading-snug text-stone-950 group-hover:text-stone-600">{st.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Masonry: Pinterest-style columns with mixed heights. */
export function MasonryWall({ stories }: { stories: S[] }) {
  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
      {stories.slice(0, 9).map((st, i) => {
        const tall = i % 3 === 0;
        return (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group mb-4 block break-inside-avoid overflow-hidden rounded-2xl bg-white no-underline shadow-sm ring-1 ring-violet-100 transition hover:shadow-xl">
            <span className={"relative block overflow-hidden bg-violet-50 " + (tall ? "aspect-[3/4]" : "aspect-[4/3]")}>
              <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="block p-4">
              <CategoryPill category={st.category} />
              <span className="mt-2 block font-serif text-[16px] font-bold leading-snug text-neutral-950 group-hover:text-violet-700 line-clamp-3">{st.title}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Split: two equal halves with a diagonal divider (feature pairs). */
export function SplitFeature({ stories }: { stories: S[] }) {
  const pairs: [S, S | undefined][] = [];
  for (let i = 0; i < Math.min(stories.length, 4); i += 2) pairs.push([stories[i], stories[i + 1]]);
  return (
    <div className="space-y-5">
      {pairs.map(([a, b], idx) => (
        <div key={idx} className="grid overflow-hidden rounded-2xl md:grid-cols-2">
          <Link to="/story/$slug" params={{ slug: a.slug }} className="group relative min-h-[260px] overflow-hidden no-underline">
            <Thumb src={storyImage(a)} alt={a.title} className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-cyan-950/90 via-cyan-900/30 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 p-6 text-white">
              <CategoryPill category={a.category} tone="white" />
              <span className="mt-2 block font-serif text-2xl font-bold leading-tight">{a.title}</span>
            </span>
          </Link>
          {b ? (
            <Link to="/story/$slug" params={{ slug: b.slug }} className="group flex min-h-[260px] flex-col justify-center bg-gradient-to-br from-cyan-50 to-blue-50 p-6 no-underline">
              <CategoryPill category={b.category} />
              <span className="mt-3 font-serif text-2xl font-bold leading-tight text-neutral-950 group-hover:text-cyan-700">{b.title}</span>
              {dekOf(b) ? <span className="mt-3 line-clamp-3 text-sm text-neutral-600">{dekOf(b)}</span> : null}
              <span className="mt-5"><Byline story={b} size={26} /></span>
            </Link>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** Agenda: stories grouped under their day, like a diary. */
export function AgendaList({ stories }: { stories: S[] }) {
  const groups = new Map<string, S[]>();
  for (const st of stories.slice(0, 10)) {
    const raw = st.publishedAt || st.publishedOn || "";
    const d = raw ? new Date(raw) : null;
    const key = d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Latest";
    groups.set(key, [...(groups.get(key) || []), st]);
  }
  return (
    <div className="space-y-6">
      {[...groups.entries()].map(([day, list]) => (
        <div key={day} className="grid gap-3 sm:grid-cols-[180px_1fr]">
          <p className="font-serif text-lg font-bold text-blue-800">{day}</p>
          <ul className="space-y-2 border-l-2 border-blue-200 pl-4">
            {list.map((st) => (
              <li key={st.id}>
                <Link to="/story/$slug" params={{ slug: st.slug }} className="group flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 no-underline shadow-sm ring-1 ring-blue-100 transition hover:ring-blue-400">
                  <span className="min-w-0 truncate font-semibold text-neutral-900 group-hover:text-blue-700">{st.title}</span>
                  <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700">{categoryLabel(st.category)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Ranking table: numbered rows with reads and shares (data-driven leaderboard). */
export function RankingTable({ stories }: { stories: S[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-rose-100">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-rose-50 text-[10px] font-black uppercase tracking-widest text-rose-800">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3"><T k="homelayouts_story" /></th>
            <th className="hidden px-4 py-3 sm:table-cell"><T k="homelayouts_section" /></th>
            <th className="px-4 py-3 text-right"><T k="homelayouts_reads_2" /></th>
            <th className="px-4 py-3 text-right"><T k="homelayouts_shares" /></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rose-50">
          {stories.slice(0, 10).map((st, i) => (
            <tr key={st.id} className="transition hover:bg-rose-50/50">
              <td className="px-4 py-3 font-serif text-xl font-black text-rose-500">{i + 1}</td>
              <td className="px-4 py-3">
                <Link to="/story/$slug" params={{ slug: st.slug }} className="font-semibold text-neutral-900 no-underline hover:text-rose-700">{st.title}</Link>
              </td>
              <td className="hidden px-4 py-3 text-xs text-neutral-500 sm:table-cell">{categoryLabel(st.category)}</td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-neutral-800">{Number((st as any).views || 0).toLocaleString()}</td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-neutral-800">{Number((st as any).shares || 0).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Deck: overlapping stacked cards, the top one is the story to read next. */
export function StoryDeck({ stories }: { stories: S[] }) {
  const deck = stories.slice(0, 4);
  return (
    <div className="relative mx-auto h-[360px] max-w-xl sm:h-[400px]">
      {deck.map((st, i) => {
        const rot = [0, -3, 3, -6][i] || 0;
        const z = 40 - i;
        return (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} style={{ transform: `rotate(${rot}deg) translateY(${i * 12}px)`, zIndex: z }} className="group absolute inset-x-4 top-0 block overflow-hidden rounded-3xl bg-white no-underline shadow-xl ring-1 ring-neutral-200 transition duration-300 hover:-translate-y-2 sm:inset-x-8">
            <span className="relative block aspect-[16/9] overflow-hidden bg-neutral-200">
              <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="block p-5">
              <CategoryPill category={st.category} />
              <span className="mt-2 block font-serif text-xl font-bold leading-snug text-neutral-950 group-hover:text-neutral-600 line-clamp-2">{st.title}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Quote wall: colourful quote tiles built from story titles. */
export function QuoteWall({ stories }: { stories: S[] }) {
  const tones = ["from-fuchsia-500 to-rose-500", "from-amber-400 to-orange-500", "from-violet-500 to-indigo-600", "from-emerald-500 to-teal-600", "from-sky-500 to-blue-600", "from-pink-500 to-fuchsia-600"];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stories.slice(0, 6).map((st, i) => (
        <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className={`group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${tones[i % tones.length]} p-6 text-white no-underline shadow-lg transition hover:-translate-y-1 hover:shadow-2xl`}>
          <span className="font-serif text-6xl leading-none opacity-40" aria-hidden="true">“</span>
          <span className="font-serif text-lg font-semibold leading-snug line-clamp-4">{st.title}</span>
          <span className="mt-4 text-[11px] font-bold uppercase tracking-widest text-white/80">{categoryLabel(st.category)}</span>
        </Link>
      ))}
    </div>
  );
}

/** Local map: place chips with the stories under each area. */
export function LocalBoard({ stories }: { stories: S[] }) {
  const places = new Map<string, S[]>();
  for (const st of stories.slice(0, 12)) {
    const place = categoryLabel(st.category) || "Kenya";
    places.set(place, [...(places.get(place) || []), st]);
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[...places.entries()].slice(0, 4).map(([place, list]) => (
        <div key={place} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-emerald-100">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-emerald-800">
            <span aria-hidden="true">📍</span> {place}
          </p>
          <ul className="mt-3 space-y-2">
            {list.slice(0, 3).map((st) => (
              <li key={st.id}>
                <Link to="/story/$slug" params={{ slug: st.slug }} className="block rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-800 no-underline hover:bg-emerald-50 hover:text-emerald-800">{st.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Stats: big-number tiles built from reads, shares and stories (infographic feel). */
export function StatTiles({ stories }: { stories: S[] }) {
  const top = stories.slice(0, 4);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {top.map((st, i) => (
        <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className="group relative overflow-hidden rounded-2xl border border-lime-400/20 bg-zinc-950 p-5 no-underline transition hover:border-lime-300/60">
          <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-lime-300/10 blur-xl" aria-hidden="true" />
          <span className="font-mono text-4xl font-black tabular-nums text-lime-300">{Number((st as any).views || 0).toLocaleString()}</span>
          <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-lime-200/60"><T k="homelayouts_reads_3" />{i + 1}</span>
          <span className="mt-4 line-clamp-3 block text-sm font-semibold leading-snug text-white group-hover:text-lime-200">{st.title}</span>
        </Link>
      ))}
    </div>
  );
}

/** Polaroid: slightly rotated photo prints with handwritten-style captions (lifestyle, culture). */
export function PolaroidWall({ stories }: { stories: S[] }) {
  return (
    <div className="flex flex-wrap justify-center gap-7 py-2">
      {stories.slice(0, 6).map((st, i) => {
        const rot = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-3", "rotate-3"][i % 6];
        return (
          <Link key={st.id} to="/story/$slug" params={{ slug: st.slug }} className={`group block w-56 rounded-sm bg-white p-3 pb-10 shadow-lg ring-1 ring-stone-200 no-underline transition duration-300 hover:rotate-0 hover:shadow-2xl ${rot}`}>
            <span className="relative block aspect-square overflow-hidden bg-stone-200">
              <Thumb src={storyImage(st)} alt={st.title} className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="mt-3 block px-1 font-serif text-[15px] italic leading-snug text-stone-800 line-clamp-2 group-hover:text-amber-800">{st.title}</span>
          </Link>
        );
      })}
    </div>
  );
}

/** Marquee: horizontal headline ticker band for breaking and live news. */
export function HeadlineMarquee({ stories }: { stories: S[] }) {
  const items = [...stories.slice(0, 8), ...stories.slice(0, 8)];
  return (
    <div className="overflow-hidden rounded-2xl bg-white/10 py-3">
      <div className="flex w-max animate-[marquee_45s_linear_infinite] gap-10 whitespace-nowrap pr-10">
        {items.map((st, i) => (
          <Link key={`${st.id}-${i}`} to="/story/$slug" params={{ slug: st.slug }} className="inline-flex items-center gap-3 font-serif text-lg font-bold text-white no-underline hover:text-rose-100">
            <span className="inline-block h-2 w-2 rounded-full bg-white" aria-hidden="true" />
            {st.title}
          </Link>
        ))}
      </div>
    </div>
  );
}


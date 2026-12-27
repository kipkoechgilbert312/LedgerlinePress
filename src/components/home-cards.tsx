/**
 * Homepage design system: section frames, story cards and promo tiles.
 * Shared by every homepage section so the whole front page looks consistent.
 */
import { T } from "@/lib/site-copy";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { OptimizedImage } from "@/components/optimized-image";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import type { StoryCard } from "@/lib/news/types";

/* ---------- story helpers ---------- */

export function storyImage(story: StoryCard | null | undefined): string {
  if (!story) return "";
  const s = story as any;
  const photos = Array.isArray(s.photos) ? s.photos : [];
  const images = Array.isArray(s.images) ? s.images : Array.isArray(s.imageUrls) ? s.imageUrls : [];
  const firstPhoto = typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "";
  const firstImage = typeof images[0] === "string" ? images[0] : images[0]?.url || images[0]?.src || "";
  const direct =
    s.imageUrl ||
    s.image_url ||
    s.heroUrl ||
    s.hero_url ||
    s.coverImage ||
    s.cover_url ||
    s.featuredImage ||
    s.featured_image ||
    s.thumbnail ||
    s.thumbnail_url ||
    s.mediaUrl ||
    s.ogImage ||
    firstPhoto ||
    firstImage ||
    "";
  if (direct && typeof direct === "string" && (direct.startsWith("http") || direct.startsWith("/"))) {
    return String(direct);
  }
  const body = String(s.body || s.content || s.excerpt || s.summary || "");
  const md = body.match(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/);
  if (md?.[1]) return md[1];
  const html = body.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (html?.[1]) return html[1];
  return direct ? String(direct) : "";
}

export function dekOf(story: StoryCard | null | undefined): string {
  if (!story) return "";
  const raw =
    (story as any).dek ||
    (story as any).summary ||
    (story as any).excerpt ||
    (story as any).seoDescription ||
    "";
  return String(raw).replace(/\s+/g, " ").trim();
}

/** Author avatar, or initials when no picture is set. Never breaks the layout. */
export function AuthorAvatar({ name, src, size = 28 }: { name?: string; src?: string; size?: number }) {
  const initials = (name || "LP")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
  const style = { width: size, height: size };
  if (src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        width={size}
        height={size}
        style={style}
        className="shrink-0 rounded-full object-cover ring-2 ring-white"
      />
    );
  }
  return (
    <span
      style={style}
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-[10px] font-bold text-white ring-2 ring-white"
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function Byline({ story, size = 24, light }: { story: StoryCard; size?: number; light?: boolean }) {
  const s = story as any;
  const when = s.publishedOn || (s.publishedAt ? relativeTime(s.publishedAt) : "");
  return (
    <div className={`flex min-w-0 items-center gap-2 text-[11px] ${light ? "text-white/80" : "text-neutral-500"}`}>
      <AuthorAvatar name={s.authorName} src={s.authorAvatar} size={size} />
      <span className={`truncate font-semibold ${light ? "text-white" : "text-neutral-700"}`}>{s.authorName || "LedgerlinePress"}</span>
      {when ? <span className={`shrink-0 ${light ? "text-white/70" : "text-neutral-400"}`}>· {when}</span> : null}
    </div>
  );
}

export function CategoryPill({ category, tone = "rose" }: { category?: string; tone?: "rose" | "white" }) {
  if (!category) return null;
  const cls =
    tone === "white"
      ? "bg-white/95 text-neutral-900"
      : "bg-rose-50 text-rose-700 ring-1 ring-rose-100";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${cls}`}>
      {categoryLabel(category)}
    </span>
  );
}

/* ---------- layout primitives ---------- */

export function Band({ children, soft }: { children: ReactNode; soft?: boolean }) {
  return (
    <div className={soft ? "bg-gradient-to-b from-[#f7f4ef] to-[#fbfaf8]" : "bg-white"}>
      <div className="mx-auto max-w-[1400px] px-3 py-8 sm:px-5 lg:px-8 lg:py-14 xl:py-20">{children}</div>
    </div>
  );
}

export function SectionHeader({
  title,
  href,
  linkLabel = "View all",
  params,
  eyebrow,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  params?: Record<string, string>;
  eyebrow?: string;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-rose-600">{eyebrow}</p>
        ) : null}
        <h2 className="mt-0.5 font-serif text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl lg:text-4xl">
          {title}
          <span className="mt-2 block h-1 w-12 rounded-full bg-gradient-to-r from-rose-500 to-orange-400" aria-hidden="true" />
        </h2>
      </div>
      {href ? (
        <Link
          to={href as any}
          params={params as any}
          className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-xs font-bold text-neutral-800 no-underline shadow-sm transition hover:border-rose-300 hover:text-rose-700"
        >
          {linkLabel} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}

export function SectionBlock({
  title,
  href,
  linkLabel = "View all",
  params,
  children,
  dark,
  eyebrow,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  params?: Record<string, string>;
  children: ReactNode;
  dark?: boolean;
  eyebrow?: string;
}) {
  return (
    <section
      className={
        "group relative overflow-hidden rounded-3xl border shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)] " +
        (dark ? "border-neutral-800 bg-[#0b1220] text-white" : "border-neutral-200/80 bg-white")
      }
    >
      <div className="h-1 w-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300" aria-hidden="true" />
      <div className={"flex items-center justify-between gap-2 px-5 pb-3 pt-4 " + (dark ? "" : "border-b border-neutral-100")}>
        <div className="min-w-0">
          {eyebrow ? (
            <p className={"text-[10px] font-extrabold uppercase tracking-[0.2em] " + (dark ? "text-amber-300" : "text-rose-600")}>
              {eyebrow}
            </p>
          ) : null}
          <h2 className={"font-serif text-lg font-bold tracking-tight sm:text-xl lg:text-2xl " + (dark ? "text-white" : "text-neutral-950")}>
            {title}
          </h2>
        </div>
        {href ? (
          <Link
            to={href as any}
            params={params as any}
            className={
              "shrink-0 rounded-full px-3 py-1 text-[11px] font-bold no-underline transition " +
              (dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-rose-50 text-rose-700 hover:bg-rose-100")
            }
          >
            {linkLabel} →
          </Link>
        ) : null}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function ModulePromo({
  title,
  body,
  href,
  cta,
  tone,
  params,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
  tone: "slate" | "indigo" | "emerald" | "sky" | "violet";
  params?: Record<string, string>;
}) {
  const tones: Record<string, string> = {
    slate: "from-slate-900 via-slate-800 to-slate-700",
    indigo: "from-indigo-950 via-indigo-800 to-indigo-600",
    emerald: "from-emerald-950 via-emerald-800 to-emerald-600",
    sky: "from-sky-950 via-sky-800 to-sky-600",
    violet: "from-violet-950 via-violet-800 to-violet-600",
  };
  return (
    <Link
      to={href as any}
      params={params as any}
      className={`group relative block overflow-hidden rounded-3xl bg-gradient-to-br ${tones[tone]} p-5 text-white no-underline shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl`}
    >
      <span className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-xl" aria-hidden="true" />
      <p className="relative text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/70">{title}</p>
      <p className="relative mt-2 font-serif text-lg font-semibold leading-snug">{body}</p>
      <span className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-neutral-900 transition group-hover:gap-3">
        {cta} <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

/* ---------- story cards ---------- */

export function Thumb({ src, alt, className, priority }: { src: string; alt: string; className: string; priority?: boolean }) {
  if (!src) {
    return (
      <div className={"flex items-center justify-center bg-gradient-to-br from-rose-100 via-orange-50 to-amber-100 font-serif text-4xl font-bold text-rose-300 " + className}>
        {(alt || "L").slice(0, 1)}
      </div>
    );
  }
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      width={960}
      height={600}
      priority={priority}
      className={"transition duration-700 ease-out group-hover:scale-[1.04] " + className}
    />
  );
}

export function LeadHero({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group relative block overflow-hidden rounded-3xl bg-neutral-900 text-white no-underline shadow-xl">
      <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/10] xl:aspect-[21/10]">
        <Thumb src={img} alt={story.title} priority className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryPill category={story.category} tone="white" />
            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-neutral-900"><T k="homecards_top_story" /></span>
          </div>
          <h2 className="mt-3 font-serif text-2xl font-bold leading-tight sm:text-4xl lg:text-[2.6rem] xl:text-6xl">{story.title}</h2>
          {dekOf(story) ? <p className="mt-3 line-clamp-2 max-w-2xl text-sm text-white/85 sm:text-base">{dekOf(story)}</p> : null}
          <div className="mt-4">
            <Byline story={story} size={30} light />
          </div>
        </div>
      </div>
    </Link>
  );
}

export function MidCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block overflow-hidden rounded-2xl border border-neutral-200/80 bg-white no-underline shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
        <Thumb src={img} alt={story.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute left-3 top-3">
          <CategoryPill category={story.category} tone="white" />
        </div>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 font-serif text-[17px] font-bold leading-snug text-neutral-950 group-hover:text-rose-700">{story.title}</h3>
        {dekOf(story) ? <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-neutral-600">{dekOf(story)}</p> : null}
        <div className="mt-3">
          <Byline story={story} />
        </div>
      </div>
    </Link>
  );
}

export function HorizontalCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group flex gap-4 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-3 no-underline shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-40">
        <Thumb src={img} alt={story.title} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <CategoryPill category={story.category} />
        <h3 className="mt-1.5 line-clamp-2 font-serif text-[15px] font-bold leading-snug text-neutral-950 group-hover:text-rose-700">{story.title}</h3>
        <div className="mt-2">
          <Byline story={story} size={22} />
        </div>
      </div>
    </Link>
  );
}

export function MiniImageCard({ story }: { story: StoryCard }) {
  const img = storyImage(story);
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-neutral-900 text-white no-underline shadow-md transition duration-300 hover:shadow-xl">
      <Thumb src={img} alt={story.title} className="absolute inset-0 h-full w-full object-cover opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <CategoryPill category={story.category} tone="white" />
        <h3 className="mt-2 line-clamp-3 font-serif text-[15px] font-bold leading-snug">{story.title}</h3>
      </div>
    </Link>
  );
}

export function FeaturedSoftCard({ story }: { story: StoryCard }) {
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block h-full rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-rose-50 p-5 no-underline shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <CategoryPill category={story.category} />
      <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-neutral-950 group-hover:text-rose-700">{story.title}</h3>
      {dekOf(story) ? <p className="mt-2 line-clamp-3 text-sm text-neutral-600">{dekOf(story)}</p> : null}
      <div className="mt-4">
        <Byline story={story} />
      </div>
    </Link>
  );
}

export function RankedList({
  stories,
  numbered,
  accent = "rose",
}: {
  stories: StoryCard[];
  numbered?: boolean;
  accent?: "rose" | "slate";
}) {
  if (!stories.length) return null;
  const numTone = accent === "slate" ? "text-slate-400" : "text-rose-500";
  return (
    <ol className="space-y-1">
      {stories.map((story, i) => (
        <li key={story.id}>
          <Link to="/story/$slug" params={{ slug: story.slug }} className="group flex items-start gap-3 rounded-xl p-2 no-underline transition hover:bg-rose-50/60">
            {numbered ? (
              <span className={"w-7 shrink-0 font-serif text-2xl font-black leading-none " + numTone}>{i + 1}</span>
            ) : null}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-[14px] font-semibold leading-snug text-neutral-900 group-hover:text-rose-700">{story.title}</span>
              <span className="mt-1 block text-[11px] text-neutral-500">{(story as any).authorName || "LedgerlinePress"}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function CompactList({ stories }: { stories: StoryCard[] }) {
  return (
    <ul className="space-y-1">
      {stories.map((story) => {
        const img = storyImage(story);
        return (
          <li key={story.id}>
            <Link to="/story/$slug" params={{ slug: story.slug }} className="group flex items-center gap-3 rounded-xl p-2 no-underline transition hover:bg-neutral-50">
              <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                <Thumb src={img} alt={story.title} className="absolute inset-0 h-full w-full object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-neutral-900 group-hover:text-rose-700">{story.title}</span>
                <span className="mt-1 block text-[11px] text-neutral-500">{categoryLabel(story.category)}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

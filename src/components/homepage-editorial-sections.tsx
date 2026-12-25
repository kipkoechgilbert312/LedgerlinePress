/**
 * Public homepage blocks driven by editorial_sections (admin-configured).
 * Titles, visibility, order, layout, selection mode and item limits are managed in Desk → Editorial sections.
 * Empty sections are skipped automatically.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getHomepageEditorialSectionsFn } from "@/lib/news/api-functions";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { OptimizedImage } from "@/components/optimized-image";

function storyImg(story: any): string {
  if (!story) return "";
  const photos = Array.isArray(story.photos) ? story.photos : [];
  const images = Array.isArray(story.images) ? story.images : [];
  const first =
    story.imageUrl ||
    story.shareImage ||
    story.share_image ||
    (typeof photos[0] === "string" ? photos[0] : photos[0]?.url) ||
    (typeof images[0] === "string" ? images[0] : images[0]?.url) ||
    "";
  return first ? String(first) : "";
}

function exploreHref(sec: any): { to: string; params?: Record<string, string> } {
  const slug = String(sec.slug || "");
  if (slug.includes("entertainment") || slug.includes("celebrity") || slug.includes("culture")) {
    return { to: "/entertainment" };
  }
  if (slug.includes("job") || slug.includes("career")) return { to: "/jobs" };
  if (slug.includes("hope") || slug.includes("human") || slug.includes("inspire") || slug.includes("good-news")) {
    return { to: "/hope" };
  }
  if (slug.includes("community") || slug.includes("local")) {
    return { to: "/section/$category", params: { category: "local" } };
  }
  if (slug.includes("business") || slug.includes("money") || slug.includes("market") || slug.includes("entrepren")) {
    return { to: "/section/$category", params: { category: "business" } };
  }
  if (slug.includes("tech") || slug.includes("innovation")) {
    return { to: "/section/$category", params: { category: "technology" } };
  }
  const cat = sec.stories?.[0]?.category;
  if (cat) return { to: "/section/$category", params: { category: String(cat) } };
  return { to: "/discover" };
}

export function HomepageEditorialSections({
  limitSections = 36,
  className = "",
}: {
  limitSections?: number;
  className?: string;
}) {
  const [sections, setSections] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    void getHomepageEditorialSectionsFn({ data: { limitSections } })
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) setSections(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [limitSections]);

  if (!sections.length) return null;

  return (
    <div className={"space-y-10 " + className}>
      {sections.map((sec, idx) => {
        const stories = sec.stories || [];
        if (!stories.length) return null;
        const layout = String(sec.layout || "list");
        const href = exploreHref(sec);
        const soft = idx % 3 === 1;

        return (
          <section
            key={sec.id || sec.slug}
            aria-labelledby={`ed-${sec.slug}`}
            className={
              soft
                ? "rounded-2xl border border-neutral-200/80 bg-[#f7f5f2] p-4 sm:p-5"
                : "rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-5 shadow-sm"
            }
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-neutral-200/80 pb-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                  {sec.groupKey || "Discovery"}
                </p>
                <h2
                  id={`ed-${sec.slug}`}
                  className="mt-0.5 font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl"
                >
                  {sec.title}
                  {sec.selectionMode && sec.selectionMode !== "manual" ? (
                    <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      Auto
                    </span>
                  ) : null}
                </h2>
                {sec.description ? (
                  <p className="mt-1 max-w-2xl text-xs text-neutral-500 line-clamp-2">{sec.description}</p>
                ) : null}
              </div>
              <Link
                to={href.to as any}
                params={href.params as any}
                className="shrink-0 text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline"
              >
                View all →
              </Link>
            </div>

            {layout === "lead" || layout === "spotlight" ? (
              <LeadLayout stories={stories} />
            ) : layout === "grid" || layout === "multimedia" ? (
              <GridLayout stories={stories} />
            ) : layout === "compact" ? (
              <CompactLayout stories={stories} numbered={/most-read|most-shared|trending|talking/i.test(String(sec.slug))} />
            ) : (
              <ListLayout stories={stories} />
            )}
          </section>
        );
      })}
    </div>
  );
}

function LeadLayout({ stories }: { stories: any[] }) {
  const lead = stories[0];
  const rest = stories.slice(1);
  const img = storyImg(lead);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Link
        to="/story/$slug"
        params={{ slug: lead.slug }}
        className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline shadow-sm"
      >
        <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
          {img ? (
            <OptimizedImage src={img} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 font-serif text-3xl text-neutral-400">
              {(lead.title || "·").slice(0, 1)}
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-rose-700">
            {categoryLabel(lead.category)}
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900">
            {lead.title}
          </p>
          {lead.dek ? <p className="mt-2 text-sm text-neutral-600 line-clamp-3">{lead.dek}</p> : null}
        </div>
      </Link>
      <ul className="space-y-0 divide-y divide-neutral-100">
        {rest.map((st) => (
          <li key={st.id} className="py-3 first:pt-0">
            <StoryThumb story={st} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function GridLayout({ stories }: { stories: any[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((st) => {
        const img = storyImg(st);
        return (
          <Link
            key={st.id}
            to="/story/$slug"
            params={{ slug: st.slug }}
            className="group block overflow-hidden rounded-xl border border-neutral-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
              {img ? (
                <OptimizedImage src={img} alt="" className="h-full w-full object-cover transition group-hover:scale-[1.03]" />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-neutral-400">
                  {(st.title || "·").slice(0, 1)}
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-rose-700">
                {categoryLabel(st.category)}
              </p>
              <p className="mt-0.5 text-[14px] font-bold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-900">
                {st.title}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function ListLayout({ stories }: { stories: any[] }) {
  return (
    <ul className="space-y-0 divide-y divide-neutral-100">
      {stories.map((st) => (
        <li key={st.id} className="py-3 first:pt-0 last:pb-0">
          <StoryThumb story={st} />
        </li>
      ))}
    </ul>
  );
}

function CompactLayout({ stories, numbered }: { stories: any[]; numbered?: boolean }) {
  return (
    <ol className="divide-y divide-neutral-100">
      {stories.map((st, i) => {
        const img = storyImg(st);
        return (
          <li key={st.id}>
            <Link
              to="/story/$slug"
              params={{ slug: st.slug }}
              className="group flex items-start gap-3 py-2.5 no-underline first:pt-0 last:pb-0"
            >
              {numbered ? (
                <span className="w-7 shrink-0 font-serif text-2xl font-bold leading-none text-rose-200">{i + 1}</span>
              ) : null}
              {img ? (
                <img
                  src={img}
                  alt=""
                  className="h-14 w-20 shrink-0 rounded-lg object-cover sm:h-16 sm:w-24"
                  loading="lazy"
                />
              ) : (
                <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-serif font-bold text-neutral-400 sm:h-16 sm:w-24">
                  {(st.title || "·").slice(0, 1)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2 group-hover:text-rose-800">
                  {st.title}
                </span>
                <span className="mt-1 block text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                  {categoryLabel(st.category)}
                  {st.publishedAt || st.publishedOn
                    ? ` · ${relativeTime(st.publishedAt || st.publishedOn)}`
                    : ""}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}


function StoryThumb({ story, thumbSide = "right" }: { story: any; thumbSide?: "left" | "right" }) {
  const img = storyImg(story);
  const thumb = img ? (
    <img
      src={img}
      alt=""
      className="h-16 w-24 shrink-0 rounded-lg object-cover sm:h-[72px] sm:w-28"
      loading="lazy"
    />
  ) : (
    <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-neutral-100 to-neutral-200 text-base font-serif font-bold text-neutral-400 sm:h-[72px] sm:w-28">
      {(story.title || "·").slice(0, 1)}
    </span>
  );
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group flex gap-3 no-underline">
      {thumbSide === "left" ? thumb : null}
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-rose-800">
          {story.title}
        </p>
        {story.dek ? <p className="mt-1 text-xs text-neutral-500 line-clamp-2">{story.dek}</p> : null}
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
          {categoryLabel(story.category)}
        </p>
      </div>
      {thumbSide === "right" ? thumb : null}
    </Link>
  );
}

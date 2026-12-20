import { Link } from "@tanstack/react-router";
import type { StoryCard } from "@/lib/news/types";
import { categoryLabel, relativeTime } from "@/lib/news/format";

/**
 * Internal link engine surface: related stories in the same section/topic.
 * Improves crawl depth and time-on-site without doorway pages.
 */
export function RelatedStories({
  stories,
  title = "Related stories",
}: {
  stories: StoryCard[];
  title?: string;
}) {
  if (!stories?.length) return null;
  return (
    <section className="mt-10 border-t border-line pt-8" aria-label={title}>
      <h2 className="font-serif text-xl text-claret">{title}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {stories.slice(0, 6).map((s) => (
          <li key={s.id}>
            <Link
              to="/story/$slug"
              params={{ slug: s.slug }}
              className="block rounded-xl border border-line bg-card p-3 transition hover:border-claret/50"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-mute">
                {categoryLabel(s.category)}
              </p>
              <p className="mt-1 font-semibold leading-snug text-ink">{s.title}</p>
              {s.dek ? <p className="mt-1 line-clamp-2 text-xs text-mute">{s.dek}</p> : null}
              <p className="mt-2 text-[11px] text-mute">
                {s.authorName}
                {s.publishedOn ? ` · ${s.publishedOn}` : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

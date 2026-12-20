import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listStoryListingsFn } from "@/lib/news/story-links-function";
import { tagSlug } from "@/lib/news/internal-links";

const KIND_LABEL: Record<string, string> = { event: "Event", job: "Job", business: "Business" };

/** Topic chips and curated listings shown under a story. Only public, verified targets appear. */
export function StoryTopicsAndListings({ storyId, tags }: { storyId: string; tags: string[] }) {
  const [listings, setListings] = useState<{ type: string; title: string; url: string; label: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    void listStoryListingsFn({ data: { articleId: storyId } })
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) setListings(rows);
      })
      .catch(() => {
        /* listings are optional on the page */
      });
    return () => {
      cancelled = true;
    };
  }, [storyId]);

  const topics = Array.from(new Set(tags.map(tagSlug).filter(Boolean))).slice(0, 8);
  if (!topics.length && !listings.length) return null;

  return (
    <section aria-label="Topics and related listings" className="mt-8 space-y-5 border-t border-line pt-6">
      {topics.length ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-mute">Topics</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {topics.map((t) => (
              <li key={t}>
                <Link
                  to="/tag/$tag"
                  params={{ tag: t }}
                  className="inline-flex min-h-[32px] items-center rounded-full border border-line px-3 text-sm text-ink hover:border-claret hover:text-claret"
                >
                  {t.replace(/-/g, " ")}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {listings.length ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-mute">On LedgerlinePress</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {listings.map((l) => (
              <li key={`${l.type}-${l.url}`}>
                <a href={l.url} className="block rounded-xl border border-line p-3 hover:border-claret">
                  <span className="text-xs font-semibold uppercase tracking-wider text-mute">{KIND_LABEL[l.type] || "Listing"}</span>
                  <span className="mt-1 block font-semibold text-ink">{l.label || l.title}</span>
                  {l.label && l.title && l.label !== l.title ? <span className="block text-sm text-mute">{l.title}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

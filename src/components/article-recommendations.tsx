import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getArticleRecommendationsFn } from "@/lib/news/api-functions";

/** Contextual blocks at end of articles — courses, jobs, classifieds, newsletter, etc. */
export function ArticleRecommendations({
  tags,
  category,
}: {
  tags?: string;
  category?: string;
}) {
  const [blocks, setBlocks] = useState<any[]>([]);

  useEffect(() => {
    void getArticleRecommendationsFn({ data: { tags, category } })
      .then((r) => setBlocks(r.blocks || []))
      .catch(() => setBlocks([]));
  }, [tags, category]);

  if (!blocks.length) return null;

  return (
    <aside className="mt-10 space-y-6 border-t border-line pt-8">
      <h2 className="font-serif text-xl text-claret">Continue exploring</h2>
      {blocks.map((b, i) => (
        <div key={i}>
          <h3 className="text-sm font-semibold text-ink">{b.title}</h3>
          {b.featureKey === "newsletter" ? (
            <Link
              to="/newsletter"
              className="mt-2 inline-block rounded-lg border border-claret/30 bg-claret/5 px-4 py-2 text-sm text-claret"
            >
              Get the digest →
            </Link>
          ) : (
            <ul className="mt-2 space-y-2">
              {(b.items || []).map((item: any) => (
                <li key={item.id || item.slug}>
                  {b.featureKey === "courses" && item.slug ? (
                    <Link to="/courses/$slug" params={{ slug: item.slug }} className="text-sm text-claret hover:underline">
                      {item.title}
                      {item.price_cents > 0 ? (
                        <span className="text-mute"> · KSh {(item.price_cents / 100).toLocaleString()}</span>
                      ) : null}
                    </Link>
                  ) : b.featureKey === "classifieds" && item.slug ? (
                    <Link to="/classifieds/$slug" params={{ slug: item.slug }} className="text-sm text-claret hover:underline">
                      {item.title}
                    </Link>
                  ) : b.featureKey === "directory" ? (
                    <span className="text-sm">
                      {item.name} {item.city ? `· ${item.city}` : ""}
                    </span>
                  ) : b.featureKey === "jobs" && item.slug ? (
                    <Link to="/jobs/$slug" params={{ slug: item.slug }} className="text-sm text-claret hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    <span className="text-sm">{item.title || item.name}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/how-it-works/$key"
            params={{ key: b.featureKey }}
            className="mt-1 inline-block text-xs text-mute underline"
          >
            How this works
          </Link>
        </div>
      ))}
    </aside>
  );
}

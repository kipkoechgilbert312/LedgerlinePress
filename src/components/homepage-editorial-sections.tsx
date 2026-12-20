/**
 * Public homepage blocks driven by editorial_sections (admin-configured).
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getHomepageEditorialSectionsFn } from "@/lib/news/api-functions";
import { categoryLabel } from "@/lib/news/format";

function StoryThumb({ story }: { story: any }) {
  const img = story.imageUrl;
  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group flex gap-3 no-underline">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-snug text-ink line-clamp-3 group-hover:text-claret">
          {story.title}
        </p>
        {story.dek ? <p className="mt-1 text-xs text-mute line-clamp-2">{story.dek}</p> : null}
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-mute">
          {categoryLabel(story.category)}
        </p>
      </div>
      {img ? (
        <img src={img} alt="" className="h-16 w-24 shrink-0 rounded object-cover sm:h-[72px] sm:w-28" loading="lazy" />
      ) : null}
    </Link>
  );
}

export function HomepageEditorialSections() {
  const [sections, setSections] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    void getHomepageEditorialSectionsFn({ data: { limitSections: 12 } })
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) setSections(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!sections.length) return null;

  return (
    <div className="space-y-10">
      {sections.map((sec) => {
        const stories = sec.stories || [];
        if (!stories.length) return null;
        const layout = sec.layout || "list";
        return (
          <section key={sec.id || sec.slug} aria-labelledby={`ed-${sec.slug}`}>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
              <div>
                <h2 id={`ed-${sec.slug}`} className="font-serif text-xl font-bold text-ink sm:text-2xl">
                  {sec.title}
                </h2>
                {sec.description ? <p className="mt-0.5 text-xs text-mute line-clamp-2">{sec.description}</p> : null}
              </div>
              <Link
                to="/section/$category"
                params={{ category: stories[0]?.category || "news" }}
                className="text-xs font-semibold text-claret no-underline"
              >
                View more →
              </Link>
            </div>

            {layout === "lead" || layout === "spotlight" ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Link
                  to="/story/$slug"
                  params={{ slug: stories[0].slug }}
                  className="group overflow-hidden rounded-2xl border border-line bg-card no-underline shadow-sm"
                >
                  {stories[0].imageUrl ? (
                    <img src={stories[0].imageUrl} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="aspect-[16/10] bg-neutral-100" />
                  )}
                  <div className="p-4">
                    <p className="font-serif text-xl font-bold text-ink group-hover:text-claret line-clamp-3">
                      {stories[0].title}
                    </p>
                    {stories[0].dek ? <p className="mt-2 text-sm text-mute line-clamp-3">{stories[0].dek}</p> : null}
                  </div>
                </Link>
                <ul className="space-y-3">
                  {stories.slice(1).map((st: any) => (
                    <li key={st.id} className="border-b border-line pb-3 last:border-0">
                      <StoryThumb story={st} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : layout === "grid" || layout === "multimedia" ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stories.map((st: any) => (
                  <Link
                    key={st.id}
                    to="/story/$slug"
                    params={{ slug: st.slug }}
                    className="group overflow-hidden rounded-xl border border-line bg-card no-underline shadow-sm"
                  >
                    {st.imageUrl ? (
                      <img src={st.imageUrl} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="aspect-[16/10] bg-neutral-100" />
                    )}
                    <div className="p-3">
                      <p className="text-sm font-semibold text-ink group-hover:text-claret line-clamp-3">{st.title}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line bg-card px-3">
                {stories.map((st: any) => (
                  <li key={st.id} className="py-3">
                    <StoryThumb story={st} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

/**
 * Full headlines list — "See more" from the homepage swipe strip.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { OptimizedImage } from "@/components/optimized-image";
import type { StoryCard } from "@/lib/news/types";

export const Route = createFileRoute("/headlines")({
  loader: async () => {
    try {
      const data = await getHome();
      return data;
    } catch {
      return { chrome: null, stories: [], highlights: [], trending: [], forYou: [], lead: null };
    }
  },
  head: () => ({
    meta: [
      { title: "Headlines · LedgerlinePress" },
      { name: "description", content: "Latest headlines and top stories from LedgerlinePress." },
    ],
  }),
  component: HeadlinesPage,
});

function storyImage(story: any): string {
  const photos = Array.isArray(story?.photos) ? story.photos : [];
  return (
    story?.imageUrl ||
    story?.heroUrl ||
    story?.coverUrl ||
    story?.cover_url ||
    story?.coverImage ||
    story?.featuredImage ||
    (typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "") ||
    ""
  );
}

function HeadlinesPage() {
  const data = Route.useLoaderData() as any;
  const all: StoryCard[] = [
    ...(data?.highlights || []),
    ...(data?.lead ? [data.lead] : []),
    ...(data?.trending || []),
    ...(data?.forYou || []),
    ...(data?.stories || []),
  ];
  const seen = new Set<string>();
  const unique = all.filter((s) => {
    if (!s?.id || seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });

  return (
    <SiteFrame chrome={data?.chrome} today={data?.today}>
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link to="/" className="text-xs font-semibold text-claret no-underline hover:underline">
              ← Home
            </Link>
            <h1 className="mt-2 font-serif text-3xl font-bold text-[#0a0a0a] sm:text-4xl">Headlines</h1>
            <p className="mt-1 text-sm text-neutral-500">
              {unique.length ? `${unique.length} stories` : "Latest published stories"}
            </p>
          </div>
        </div>

        {!unique.length ? (
          <div className="rounded-2xl border border-dashed border-neutral-200 bg-white px-6 py-16 text-center">
            <p className="font-serif text-xl text-ink">No headlines yet</p>
            <p className="mt-2 text-sm text-mute">Published stories will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unique.map((story) => {
              const img = storyImage(story);
              return (
                <Link
                  key={story.id}
                  to="/story/$slug"
                  params={{ slug: story.slug }}
                  className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm no-underline transition hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full bg-neutral-100">
                    {img ? (
                      <OptimizedImage src={img} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 text-xs font-semibold text-neutral-500">
                        {categoryLabel(story.category)}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-[15px] font-semibold leading-snug text-[#0a0a0a] line-clamp-3 group-hover:text-claret">
                      {story.title}
                    </p>
                    <p className="mt-2 text-[11px] font-medium uppercase tracking-wide text-neutral-500">
                      {categoryLabel(story.category)}
                      {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </SiteFrame>
  );
}

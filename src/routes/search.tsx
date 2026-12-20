import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { inputClass, btnClass } from "@/components/ui";
import { getSearch, getPage } from "@/lib/news/api-functions";
import { categoryLabel, relativeTime } from "@/lib/news/format";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, any>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
  }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  // Always resolve to a complete shape, so the page never renders without data.
  loader: async ({ deps }) => {
    try {
      const result: any = await getSearch({ data: deps.q });
      if (result && typeof result === "object") return { query: "", stories: [], failed: false, ...result };
    } catch (err) {
      console.error("[search] loader failed", err);
    }
    const page: any = await getPage({ data: "about" }).catch(() => null);
    return { chrome: page?.chrome ?? null, query: deps.q || "", stories: [] as any[], failed: true };
  },
  head: ({ loaderData }) => {
    const siteName = (loaderData as any)?.chrome?.siteName || "LedgerlinePress";
    const query = (loaderData as any)?.query || "";
    return {
      meta: [
        { title: query ? `Search: ${query} · ${siteName}` : `Search · ${siteName}` },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const data: any = Route.useLoaderData() ?? {};
  const query: string = data.query || "";
  const stories: any[] = Array.isArray(data.stories) ? data.stories : [];
  return (
    <SiteFrame chrome={data.chrome ?? undefined}>
      <div className="px-3 py-4 sm:px-0">
        <h1 className="font-serif text-3xl sm:text-4xl">Search</h1>
        <p className="mt-1 text-sm text-mute">Find articles and stories across the newsroom.</p>
        <form action="/search" method="get" className="mt-4 flex max-w-xl gap-2" role="search">
          <label className="sr-only" htmlFor="q">
            Search articles
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Keywords, titles, topics…"
            className={inputClass + " flex-1"}
            autoFocus
          />
          <button type="submit" className={btnClass}>
            Search
          </button>
        </form>
        {data.failed ? (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            Search is unavailable right now. Try again in a moment.
          </p>
        ) : query ? (
          <p className="mt-4 text-sm text-mute">
            {stories.length} result{stories.length === 1 ? "" : "s"} for “{query}”
          </p>
        ) : (
          <p className="mt-4 text-sm text-mute">Type a keyword and press Search.</p>
        )}
        {query && !data.failed && stories.length === 0 ? (
          <p className="mt-6 text-mute">Nothing matches “{query}”. Try fewer or different words.</p>
        ) : null}
        <ul className="mt-6 divide-y divide-line border-t border-line">
          {stories.map((story) => (
            <li key={story.id} className="py-4">
              <p className="text-xs font-semibold tracking-widest text-claret uppercase">
                {categoryLabel(story.category)}
                {story.publishedOn ? ` · ${relativeTime(story.publishedOn)}` : ""}
              </p>
              <Link to="/story/$slug" params={{ slug: story.slug }}>
                <h2 className="mt-1 font-serif text-xl sm:text-2xl hover:text-claret">{story.title}</h2>
              </Link>
              {story.dek ? <p className="mt-1 text-sm text-mute line-clamp-2">{story.dek}</p> : null}
              {story.authorName ? (
                <p className="mt-1 text-xs text-mute">{story.authorName}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </SiteFrame>
  );
}

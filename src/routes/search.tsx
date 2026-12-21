import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { inputClass, btnClass } from "@/components/ui";
import { getSearch } from "@/lib/news/api-functions";
import { categoryLabel, relativeTime } from "@/lib/news/format";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, any>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
  }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => getSearch({ data: deps.q }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.query
          ? `Search: ${loaderData.query} · ${loaderData.chrome.siteName}`
          : `Search · ${loaderData?.chrome.siteName ?? "Ledgerline"}`,
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const data = Route.useLoaderData();
  return (
    <SiteFrame chrome={data.chrome}>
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
            defaultValue={data.query}
            placeholder="Keywords, titles, topics…"
            className={inputClass + " flex-1"}
            autoFocus
          />
          <button type="submit" className={btnClass}>
            Search
          </button>
        </form>
        {data.query ? (
          <p className="mt-4 text-sm text-mute">
            {data.stories.length} result{data.stories.length === 1 ? "" : "s"} for “{data.query}”
          </p>
        ) : (
          <p className="mt-4 text-sm text-mute">Type a keyword and press Search.</p>
        )}
        {data.query && data.stories.length === 0 ? (
          <p className="mt-6 text-mute">Nothing matches “{data.query}”. Try fewer or different words.</p>
        ) : null}
        <ul className="mt-6 divide-y divide-line border-t border-line">
          {data.stories.map((story) => (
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

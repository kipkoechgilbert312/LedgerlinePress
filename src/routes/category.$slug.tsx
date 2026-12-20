import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getCategoryPageFn } from "@/lib/news/api-functions";
import { relativeTime } from "@/lib/news/format";

export const Route = createFileRoute("/category/$slug")({
  loader: async ({ params }) => {
    try {
      return await getCategoryPageFn({ data: { slug: params.slug } });
    } catch {
      return { chrome: null, cat: { slug: params.slug, name: params.slug }, stories: [] };
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${(loaderData as any)?.cat?.name || "Category"} · LedgerlinePress` },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const data = Route.useLoaderData() as any;
  const cat = data?.cat || {};
  const stories = Array.isArray(data?.stories) ? data.stories : [];
  return (
    <SiteFrame chrome={data?.chrome}>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/categories" className="text-sm text-claret">
          ← Categories
        </Link>
        <h1 className="mt-3 font-serif text-3xl text-ink">{cat.name || cat.slug}</h1>
        {cat.description ? <p className="mt-2 text-mute">{cat.description}</p> : null}
        <ul className="mt-8 space-y-4">
          {stories.map((s: any) => (
            <li key={s.id} className="rounded-xl border border-line bg-card p-4">
              <Link to="/story/$slug" params={{ slug: s.slug }} className="font-semibold text-ink hover:text-claret">
                {s.title}
              </Link>
              {s.dek ? <p className="mt-1 text-sm text-mute line-clamp-2">{s.dek}</p> : null}
              <p className="mt-1 text-xs text-mute">
                {s.author_name || s.authorName || ""} · {s.published_on || s.publishedOn || ""}
              </p>
            </li>
          ))}
          {!stories.length ? <p className="text-sm text-mute">No stories in this section yet.</p> : null}
        </ul>
      </div>
    </SiteFrame>
  );
}

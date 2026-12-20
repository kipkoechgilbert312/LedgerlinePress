import { createFileRoute, Link } from "@tanstack/react-router";
import { pageMeta } from "@/lib/news/seo-engine";
import { SiteFrame } from "@/components/site-frame";
import { getTagPageFn } from "@/lib/news/api-functions";
import { categoryLabel } from "@/lib/news/format";

export const Route = createFileRoute("/tag/$tag")({
  loader: async ({ params }) => {
    try {
      return await getTagPageFn({ data: { tag: params.tag } });
    } catch {
      return { chrome: null, tag: params.tag, stories: [] };
    }
  },
  head: ({ loaderData, params }) => {
    const tag = (loaderData as any)?.tag || params.tag || "";
    return pageMeta({
      title: `${tag} · Tag`,
      description: tag ? `Stories tagged “${tag}” on LedgerlinePress.` : "",
      path: `/tag/${params.tag}`,
      noindex: !tag,
    });
  },
  component: TagPage,
});

function TagPage() {
  const data = Route.useLoaderData() as any;
  const stories = Array.isArray(data?.stories) ? data.stories : [];
  return (
    <SiteFrame chrome={data?.chrome}>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-serif text-3xl text-ink">#{data?.tag}</h1>
        <ul className="mt-8 space-y-4">
          {stories.map((s: any) => (
            <li key={s.id} className="rounded-xl border border-line bg-card p-4">
              <Link to="/story/$slug" params={{ slug: s.slug }} className="font-semibold hover:text-claret">
                {s.title}
              </Link>
              <p className="mt-1 text-xs text-mute">
                {categoryLabel(s.category)} · {s.publishedOn} · {s.authorName}
              </p>
            </li>
          ))}
          {!stories.length ? <p className="text-sm text-mute">No stories for this tag.</p> : null}
        </ul>
      </div>
    </SiteFrame>
  );
}

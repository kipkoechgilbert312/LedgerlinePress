import { createFileRoute, Link } from "@tanstack/react-router";
import { pageMeta } from "@/lib/news/seo-engine";
import { Byline, SiteFrame } from "@/components/site-frame";
import { getSection } from "@/lib/news/api-functions";
import { stripMarkdownPlain } from "@/components/markdown-safe";

export const Route = createFileRoute("/section/$category")({
  loader: async ({ params }) => {
    try {
      const data = await getSection({ data: params.category });
      return data ?? null;
    } catch {
      return null;
    }
  },
  head: ({ loaderData, params }) => {
    const label = (loaderData as any)?.label || "";
    return pageMeta({
      title: label ? `${label} news and reporting` : "Section",
      description: label ? `The latest ${label.toLowerCase()} reporting, analysis and updates on LedgerlinePress.` : "",
      path: `/section/${params.category}`,
      noindex: !label,
    });
  },
  component: SectionPage,
});

function SectionPage() {
  const data = Route.useLoaderData();
  const category = Route.useParams().category;
  const label =
    data?.label ||
    (category || "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) ||
    "Section";
  const chrome = data?.chrome;
  const stories = Array.isArray(data?.stories) ? data!.stories : [];

  // Always render a usable section page — never the harsh "not on the desk" dead-end.
  if (!chrome) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-xs font-semibold tracking-widest text-claret uppercase">Section</p>
        <h1 className="mt-2 font-serif text-4xl">{label}</h1>
        <p className="mt-6 text-mute">
          This section is loading or has no published stories yet.
        </p>
        <Link to="/" className="mt-4 inline-block font-semibold text-claret">
          Front page
        </Link>
      </main>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <p className="text-xs font-semibold tracking-widest text-claret uppercase">Section</p>
      <h1 className="mt-2 font-serif text-5xl">{label}</h1>
      {stories.length === 0 ? (
        <p className="mt-6 text-mute">Nothing published in this section yet. Check back soon.</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-t border-ink">
          {stories.map((story) => {
            const title = stripMarkdownPlain(story?.title) || "Untitled story";
            const dek = stripMarkdownPlain(story?.dek);
            const slug = story?.slug || "";
            if (!slug) return null;
            return (
              <li key={story.id || slug} className="grid gap-2 py-5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Link to="/story/$slug" params={{ slug }}>
                    <h2 className="font-serif text-3xl">{title}</h2>
                  </Link>
                  {dek ? <p className="mt-2 text-mute">{dek}</p> : null}
                  <div className="mt-2">
                    <Byline
                      author={story.authorName || "Staff"}
                      handle={story.authorHandle || ""}
                      minutes={story.minutes || 3}
                      date={story.publishedOn || ""}
                    />
                  </div>
                </div>
                <p className="text-sm text-mute sm:text-right">
                  {Number(story.views || 0).toLocaleString("en-GB")} reads
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </SiteFrame>
  );
}

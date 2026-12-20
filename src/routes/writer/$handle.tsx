import { createFileRoute, Link } from "@tanstack/react-router";
import { cleanText, compactSchema, pageMeta, profilePageSchema, siteOrigin } from "@/lib/news/seo-engine";
import { Byline, SiteFrame } from "@/components/site-frame";
import { getWriter } from "@/lib/news/api-functions";
import { categoryLabel } from "@/lib/news/format";

export const Route = createFileRoute("/writer/$handle")({
  loader: ({ params }) => getWriter({ data: params.handle }),
  head: ({ loaderData, params }) => {
    const w: any = loaderData;
    const name = w?.name || "";
    return pageMeta({
      title: name ? `${name} · Writer` : "Writer profile",
      description: cleanText(w?.bio, 160) || (name ? `Articles and reporting by ${name} on LedgerlinePress.` : ""),
      path: `/writer/${params.handle}`,
      image: w?.avatarUrl || w?.avatar || "",
      type: "profile",
      noindex: !name,
      jsonLd: compactSchema(profilePageSchema({ url: `${siteOrigin()}/writer/${params.handle}`, name, description: w?.bio, image: w?.avatarUrl || w?.avatar || "" })),
    });
  },
  component: WriterPage,
});

function WriterPage() {
  const data = Route.useLoaderData() as any;
  if (!data) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-serif text-4xl">Writer not found</h1>
        <Link to="/" className="mt-4 inline-block font-semibold text-claret">
          Front page
        </Link>
      </main>
    );
  }

  const avatar = data.avatarUrl || data.avatar || "";
  const handle = String(data.handle || "").replace(/^@/, "");

  return (
    <SiteFrame chrome={data.chrome}>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-xs font-semibold tracking-widest text-claret uppercase">Author</p>
        <div className="mt-4 flex flex-wrap items-start gap-5">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-line bg-sand">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-mute">
                {(data.name || "?")[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-4xl sm:text-5xl">{data.name}</h1>
            {handle ? <p className="mt-1 text-sm text-mute">@{handle}</p> : null}
            {data.bio ? <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink">{data.bio}</p> : null}
            <p className="mt-3 text-sm text-mute">
              {(data.stories || []).length} published{" "}
              {(data.stories || []).length === 1 ? "story" : "stories"}
            </p>
          </div>
        </div>

        <h2 className="mt-12 font-serif text-2xl text-claret">Previous posts</h2>
        <ul className="mt-4 divide-y divide-line border-t border-ink">
          {(data.stories || []).length === 0 ? (
            <li className="py-6 text-mute">No approved stories yet.</li>
          ) : null}
          {(data.stories || []).map((story: any) => (
            <li key={story.id} className="py-5">
              <p className="text-xs font-semibold tracking-widest text-claret uppercase">
                {categoryLabel(story.category)}
              </p>
              <Link to="/story/$slug" params={{ slug: story.slug }}>
                <h3 className="mt-1 font-serif text-2xl sm:text-3xl hover:text-claret">{story.title}</h3>
              </Link>
              {story.dek ? <p className="mt-2 text-mute">{story.dek}</p> : null}
              <div className="mt-2">
                <Byline
                  author={story.authorName || data.name}
                  handle={story.authorHandle || handle}
                  minutes={story.minutes || 1}
                  date={story.publishedOn || ""}
                  avatarUrl={avatar}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SiteFrame>
  );
}

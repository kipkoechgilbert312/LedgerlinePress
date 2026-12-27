import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { StoryCards } from "@/components/franchise-ui";
import { franchisePageFn } from "@/lib/news/franchise";

export const Route = createFileRoute("/franchises/$slug")({
  loader: ({ params }) => franchisePageFn({ data: { slug: params.slug } }),
  head: ({ loaderData }) => {
    const f = (loaderData as any)?.franchise;
    return { meta: f ? [{ title: f.seo_title || f.name }, { name: "description", content: f.seo_description || f.description }] : [] };
  },
  component: FranchisePage,
});

function FranchisePage() {
  const { franchise: f, stories } = Route.useLoaderData() as any;
  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-3 py-6">
        {f ? (
          <>
            <header className="mb-6 rounded-3xl p-7 text-white" style={{ background: f.accent }}>
              {f.cover ? <img src={f.cover} alt="" className="mb-4 aspect-video w-full rounded-2xl object-cover" /> : <span className="text-4xl">{f.icon}</span>}
              <h1 className="font-serif text-4xl font-bold">{f.name}</h1>
              <p className="mt-2 text-white/90">{f.description}</p>
            </header>
            {stories.length ? <StoryCards stories={stories} /> : <p>The first story is on its way.</p>}
          </>
        ) : (
          <p>This series is not available.</p>
        )}
      </div>
    </SiteFrame>
  );
}

import { pageHead } from "@/lib/news/seo-page";
import { createFileRoute } from "@tanstack/react-router";
import { getProgrammaticPageFn } from "@/lib/news/seo-revenue-suite-function";
import { SiteFrame } from "@/components/site-frame";
import { EmailCaptureBox } from "@/components/email-capture-box";
import { TrendingQueriesWidget } from "@/components/trending-queries-widget";

export const Route = createFileRoute("/local/$slug")({
  head: ({ params, matches }) => {
    const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    return pageHead(`/local/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
  },
  loader: ({ params }) => getProgrammaticPageFn({ data: { slug: params.slug } }),
  component: LocalLanding,
});

function LocalLanding() {
  const page = Route.useLoaderData() as any;
  if (!page) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">Page not found</h1>
        </div>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame>
      <article className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-claret">Local · {page.county}</p>
        <h1 className="mt-2 font-serif text-3xl text-ink">{page.h1 || page.title}</h1>
        <p className="mt-2 text-sm text-mute">{page.meta_description}</p>
        <div className="story-body mt-6" dangerouslySetInnerHTML={{ __html: page.body_html }} />
        <div className="mt-10 space-y-6">
          <EmailCaptureBox sourcePage={`/local/${page.slug}`} />
          <TrendingQueriesWidget />
        </div>
      </article>
    </SiteFrame>
  );
}

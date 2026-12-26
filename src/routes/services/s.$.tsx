import { usePageHref } from "@/lib/use-page-href";
/**
 * Programmatic SEO landing: /services/computer-repair or /services/computer-repair/nairobi
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { getSeoLandingFn } from "@/lib/news/growth-function";
import { searchServicesFn } from "@/lib/news/spaces-function";
import { ShareButtons } from "@/components/share-buttons";

export const Route = createFileRoute("/services/s/$")({
  loader: async ({ params }) => {
    const slug = String((params as any)._splat || (params as any)["*"] || "").replace(/^\/+/, "");
    const [home, landing] = await Promise.all([getHome(), getSeoLandingFn({ data: slug })]);
    let services: any[] = [];
    if (landing?.categorySlug) {
      try {
        const r = await searchServicesFn({
          data: { category: landing.categorySlug, city: landing.locationLabel, page: 1, limit: 24 },
        });
        services = r.services;
      } catch {
        services = [];
      }
    }
    return { chrome: home.chrome, landing, services, slug };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.landing?.title || "Services · Ledgerline" },
      { name: "description", content: loaderData?.landing?.metaDescription || "" },
    ],
  }),
  component: SeoLandingPage,
});

function SeoLandingPage() {
  const pageUrl = usePageHref("");
  const { chrome, landing, services, slug } = Route.useLoaderData();
  if (!landing) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="text-xl font-semibold">Page not found</h1>
          <p className="mt-2 text-mute">This service guide is not published yet.</p>
          <Link to="/spaces" className="mt-4 inline-block text-claret underline">Browse services</Link>
        </div>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame chrome={chrome}>
      <article className="mx-auto max-w-3xl px-4 py-8">
        <nav className="text-sm text-mute">
          <Link to="/spaces" className="hover:underline">Services</Link>
          <span className="mx-1">/</span>
          <span>{landing.h1}</span>
        </nav>
        <h1 className="mt-2 font-serif text-3xl text-claret">{landing.h1}</h1>
        {landing.locationLabel ? (
          <p className="mt-1 text-mute">Area: {landing.locationLabel}</p>
        ) : null}
        <div className="mt-4">
          <ShareButtons url={pageUrl || `/services/s/${slug}`} title={landing.title} entityType="seo_landing" entityId={landing.id} />
        </div>
        {landing.bodyMd ? (
          <div className="prose prose-neutral mt-6 max-w-none whitespace-pre-wrap">{landing.bodyMd}</div>
        ) : null}
        <h2 className="mt-10 text-lg font-semibold">Matching services</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {services.map((s: any) => (
            <Link
              key={s.id}
              to="/spaces/$spaceSlug/$serviceSlug"
              params={{ spaceSlug: s.spaceSlug || "", serviceSlug: s.slug }}
              className="rounded-xl border border-line bg-card p-4 hover:border-claret/40"
            >
              <div className="font-medium">{s.title}</div>
              <p className="mt-1 line-clamp-2 text-sm text-mute">{s.summary}</p>
            </Link>
          ))}
          {!services.length ? (
            <p className="text-mute sm:col-span-2">No live listings in this guide yet. Check back soon.</p>
          ) : null}
        </div>
      </article>
    </SiteFrame>
  );
}

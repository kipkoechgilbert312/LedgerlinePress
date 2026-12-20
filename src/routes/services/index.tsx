import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { listServicesFn, getPage } from "@/lib/news/api-functions";
import { money } from "@/lib/news/format";

export const Route = createFileRoute("/services/")({
  loader: async () => {
    try {
      const [services, page] = await Promise.all([
        listServicesFn().catch(() => []),
        getPage({ data: "about" }).catch(() => null),
      ]);
      return { services: services || [], chrome: page?.chrome };
    } catch {
      return { services: [], chrome: undefined };
    }
  },
  head: () => ({
    meta: [
      { title: "Premium services · Ledgerline" },
      { name: "description", content: "CV builder, CV revamp, cover letters and career services." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { services, chrome } = Route.useLoaderData();
  /* chrome optional — SiteFrame supplies defaults */
  return (
    <SiteFrame chrome={chrome}>
      <PageAd pageKey="services" className="mx-auto max-w-4xl px-3 pt-3" />
      <div className="mx-auto max-w-4xl">
        <h1 className="font-serif text-4xl sm:text-5xl">Premium services</h1>
        <p className="mt-3 text-mute">
          Career and writing services managed by the desk. Preview where available; pay to unlock delivery or download.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {services.map((s) => (
            <article key={s.id} className="flex flex-col border border-line bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-mute">{s.category}</p>
              <h2 className="mt-1 font-serif text-2xl">{s.title}</h2>
              <p className="mt-2 flex-1 text-sm text-mute">{s.summary}</p>
              <p className="mt-4 font-serif text-2xl tabular-nums">
                {money(s.priceCents, s.currency)}
              </p>
              {s.deliveryNote ? <p className="mt-1 text-xs text-mute">{s.deliveryNote}</p> : null}
              <Link
                to={s.serviceType === "cv_builder" ? "/services/cv-builder" : "/services/$slug"}
                params={s.serviceType === "cv_builder" ? undefined : { slug: s.slug }}
                className="mt-4 inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper"
              >
                {s.serviceType === "cv_builder" ? "Build your CV" : "Order"}
              </Link>
            </article>
          ))}
          {!services.length ? (
            <p className="text-mute">No services are published yet. Check back soon.</p>
          ) : null}
        </div>
      </div>
    </SiteFrame>
  );
}

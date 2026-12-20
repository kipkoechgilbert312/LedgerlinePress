import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getServiceBySlugFn, recordServiceClickFn } from "@/lib/news/spaces-function";
import { getHome } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";
import { ShareButtons } from "@/components/share-buttons";

export const Route = createFileRoute("/spaces/$spaceSlug/$serviceSlug")({
  loader: async ({ params }) => {
    const [home, data] = await Promise.all([
      getHome(),
      getServiceBySlugFn({ data: { spaceSlug: params.spaceSlug, serviceSlug: params.serviceSlug } }),
    ]);
    return { chrome: home.chrome, data };
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData?.data?.service ? `${loaderData.data.service.title} · Ledgerline` : "Service · Ledgerline" }] }),
  component: function ServicePage() {
    const { chrome, data } = Route.useLoaderData();
    if (!data?.service) return <SiteFrame chrome={chrome}><p className="py-16 text-center">Not found. <Link to="/spaces">Browse</Link></p></SiteFrame>;
    const { service: s, space } = data;
    const track = (type: string) => { void recordServiceClickFn({ data: { serviceId: s.id, type } }); };
    return (
      <SiteFrame chrome={chrome}>
        <article className="mx-auto max-w-3xl px-4 py-8">
          <h1 className="font-serif text-3xl text-claret">{s.title}</h1>
          <p className="mt-1 text-mute">by <Link to="/spaces/$spaceSlug" params={{ spaceSlug: s.spaceSlug || "" }} className="text-claret underline">{s.spaceName}</Link></p>
          <div className="mt-4">
          <ShareButtons
            url={typeof window !== "undefined" ? window.location.href : ""}
            title={s.title}
            entityType="service"
            entityId={s.id}
          />
        </div>
        <p className="mt-3 text-xl font-semibold">{s.priceLabel || (s.priceCents ? `KES ${(s.priceCents/100).toLocaleString()}` : "Contact for quote")}</p>
          {s.summary ? <p className="mt-6 text-lg">{s.summary}</p> : null}
          {s.bodyMd ? <div className="mt-6 whitespace-pre-wrap">{s.bodyMd}</div> : null}
          <div className="mt-10 rounded-xl border border-line bg-card p-5">
            <h2 className="font-semibold">Contact</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              {space.phone ? <a href={`tel:${space.phone}`} className={btnClass} onClick={() => track("enquiry")}>Call {space.phone}</a> : null}
              {space.email ? <a href={`mailto:${space.email}`} className={btnClass} onClick={() => track("enquiry")}>Email</a> : null}
            </div>
          </div>
        </article>
      </SiteFrame>
    );
  },
});

import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { ServiceOrderView } from "@/components/service-order-view";
import { getServiceFn, getPage } from "@/lib/news/api-functions";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ params }) => {
    try {
      const [service, page] = await Promise.all([
        getServiceFn({ data: { slug: params.slug } }).catch(() => null),
        getPage({ data: "about" }).catch(() => null),
      ]);
      return { service, chrome: page?.chrome };
    } catch {
      return { service: null, chrome: undefined };
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.service?.title || "Service"} · LedgerlinePress` },
      { name: "description", content: loaderData?.service?.summary || "Professional career service" },
    ],
  }),
  component: ServiceRoute,
});

function ServiceRoute() {
  const { service, chrome } = Route.useLoaderData();
  if (!service) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-serif text-4xl text-slate-950">This service is not available</h1>
          <p className="mt-3 text-slate-600">It may have been updated or withdrawn.</p>
          <Link to="/services" className="mt-6 inline-block font-semibold text-rose-700">See all services →</Link>
        </div>
      </SiteFrame>
    );
  }
  return (
    <ServiceOrderView service={service} chrome={chrome} />
  );
}

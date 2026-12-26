import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { ServiceOrderView } from "@/components/service-order-view";
import { getPage, getServiceFn } from "@/lib/news/api-functions";

/** Cover letter ordering page. The product, copy and price are managed in the admin. */
export const Route = createFileRoute("/services/cover-letter")({
  loader: async () => {
    const [service, page] = await Promise.all([
      getServiceFn({ data: { slug: "cover-letter" } }).catch(() => null),
      getPage({ data: "about" }).catch(() => null),
    ]);
    return { service, chrome: page?.chrome };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.service?.salesHeadline || "Cover letter"} · LedgerlinePress` },
      { name: "description", content: loaderData?.service?.summary || "Professional cover letter written by our desk." },
    ],
  }),
  component: CoverLetterRoute,
});

function CoverLetterRoute() {
  const { service, chrome } = Route.useLoaderData();
  if (!service) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-serif text-4xl text-slate-950">Cover letters are not available right now</h1>
          <p className="mt-3 text-slate-600">Please check back soon.</p>
          <Link to="/services" className="mt-6 inline-block font-semibold text-rose-700">See all services →</Link>
        </div>
      </SiteFrame>
    );
  }
  return (
    <ServiceOrderView service={{ ...service, allowAttachments: false }} chrome={chrome} />
  );
}

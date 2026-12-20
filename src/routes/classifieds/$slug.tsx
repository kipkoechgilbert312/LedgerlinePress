import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getClassifiedFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/classifieds/$slug")({
  loader: async ({ params }) => {
    const [home, data] = await Promise.all([getHome(), getClassifiedFn({ data: { slug: params.slug } })]);
    return { chrome: home.chrome, listing: data.listing };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.listing?.title || "Listing"} · Classifieds · Ledgerline` },
      { name: "description", content: loaderData?.listing?.body_md?.slice(0, 150) || "Classified listing" },
    ],
  }),
  component: ClassifiedDetail,
});

function ClassifiedDetail() {
  const { chrome, listing } = Route.useLoaderData();
  if (!listing) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Listing not found.</p>
      </SiteFrame>
    );
  }
  let images: string[] = [];
  try {
    images = JSON.parse(listing.image_urls || "[]");
  } catch {
    images = [];
  }
  return (
    <SiteFrame chrome={chrome}>
      <article className="mx-auto max-w-3xl px-3 py-8">
        <Link to="/classifieds" className="text-sm text-claret">
          ← Classifieds
        </Link>
        {listing.featured ? (
          <span className="ml-3 rounded bg-claret/10 px-2 py-0.5 text-xs font-semibold text-claret">Featured</span>
        ) : null}
        <h1 className="mt-3 font-serif text-3xl text-ink">{listing.title}</h1>
        <p className="mt-2 text-sm text-mute">
          {listing.city || "Kenya"} · {listing.category_name || ""} · {listing.views} views
        </p>
        <p className="mt-4 font-serif text-2xl text-claret">
          {listing.price_cents > 0 ? `KSh ${(listing.price_cents / 100).toLocaleString()}` : "Contact for price"}
        </p>
        {images[0] ? <img src={images[0]} alt="" className="mt-4 max-h-96 w-full rounded-xl object-cover" /> : null}
        <div className="prose mt-6 whitespace-pre-wrap text-ink">{listing.body_md}</div>
        {listing.phone ? (
          <p className="mt-6 rounded-lg border border-line bg-card p-4 text-sm">
            Contact: <a className="font-semibold text-claret" href={`tel:${listing.phone}`}>{listing.phone}</a>
          </p>
        ) : null}
        <p className="mt-4 text-xs text-mute">
          Meet safely. Ledgerline does not handle the transaction.
        </p>
        <p className="mt-3">
          <Link
            to="/how-it-works/$key"
            params={{ key: "classifieds" }}
            className="inline-flex text-sm font-semibold text-claret underline"
          >
            Click here to read how classifieds work →
          </Link>
        </p>
      </article>
    </SiteFrame>
  );
}

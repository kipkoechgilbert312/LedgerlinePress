import { pageHead } from "@/lib/news/seo-page";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { GalleryView } from "@/components/gallery-view";
import { getGalleryFn } from "@/lib/news/varient-parity";
import { getHome } from "@/lib/news/api-functions";

export const Route = createFileRoute("/gallery/$slug")({
  head: ({ params, matches }) => {
    const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    return pageHead(`/gallery/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
  },
  loader: async ({ params }) => {
    const [gallery, home] = await Promise.all([getGalleryFn({ data: params.slug }), getHome()]);
    return { gallery, chrome: home.chrome };
  },
  component: GalleryPage,
});

function GalleryPage() {
  const { gallery, chrome } = Route.useLoaderData();
  if (!gallery || gallery.status !== "published") {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">Gallery not found</h1>
          <a href="/galleries" className="mt-4 inline-block text-claret underline">
            All galleries
          </a>
        </div>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <GalleryView gallery={gallery} />
      </div>
    </SiteFrame>
  );
}

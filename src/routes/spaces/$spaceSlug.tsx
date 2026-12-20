import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getSpacePublicFn } from "@/lib/news/spaces-function";
import { getHome } from "@/lib/news/api-functions";

export const Route = createFileRoute("/spaces/$spaceSlug")({
  loader: async ({ params }) => {
    const [home, data] = await Promise.all([getHome(), getSpacePublicFn({ data: params.spaceSlug })]);
    return { chrome: home.chrome, data };
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData?.data?.space ? `${loaderData.data.space.displayName} · Ledgerline` : "Provider" }] }),
  component: function SpacePage() {
    const { chrome, data } = Route.useLoaderData();
    if (!data?.space) return <SiteFrame chrome={chrome}><p className="py-16 text-center">Not found</p></SiteFrame>;
    const { space, services } = data;
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-4xl px-4 py-8">
          <h1 className="font-serif text-2xl text-claret">{space.displayName}</h1>
          <p className="text-mute">{space.tagline}</p>
          {space.aboutMd ? <div className="mt-6 whitespace-pre-wrap">{space.aboutMd}</div> : null}
          <h2 className="mt-10 font-semibold">Services</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {services.map((s) => (
              <Link key={s.id} to="/spaces/$spaceSlug/$serviceSlug" params={{ spaceSlug: space.slug, serviceSlug: s.slug }} className="rounded-xl border border-line bg-card p-4">
                <div className="font-medium">{s.title}</div>
                <p className="mt-1 text-sm text-mute line-clamp-2">{s.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </SiteFrame>
    );
  },
});

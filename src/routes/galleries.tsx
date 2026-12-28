import { pageHead } from "@/lib/news/seo-page";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listGalleriesFn } from "@/lib/news/varient-parity";
import { getHome } from "@/lib/news/api-functions";

export const Route = createFileRoute("/galleries")({
  head: ({ matches }) => pageHead("/galleries", "Galleries", "Browse photo galleries from LedgerlinePress stories and events.", matches),
  loader: async () => {
    const [galleries, home] = await Promise.all([listGalleriesFn({ data: false }), getHome()]);
    return { galleries, chrome: home.chrome };
  },
  component: GalleriesIndex,
});

function GalleriesIndex() {
  const { galleries, chrome } = Route.useLoaderData();
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-serif text-3xl font-semibold">Galleries</h1>
        <p className="mt-1 text-sm text-mute">Photo albums</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(galleries || []).map((g) => (
            <Link
              key={g.id}
              to="/gallery/$slug"
              params={{ slug: g.slug }}
              className="overflow-hidden rounded-xl border border-line bg-card transition hover:border-claret/40"
            >
              {g.coverImage ? (
                <img src={g.coverImage} alt="" className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-claret/10 text-3xl">🖼</div>
              )}
              <div className="p-3">
                <h3 className="font-serif text-lg font-semibold">{g.title}</h3>
                {g.description ? (
                  <p className="mt-1 line-clamp-2 text-xs text-mute">{g.description}</p>
                ) : null}
              </div>
            </Link>
          ))}
          {!galleries?.length ? <p className="text-sm text-mute">No galleries published yet.</p> : null}
        </div>
      </div>
    </SiteFrame>
  );
}

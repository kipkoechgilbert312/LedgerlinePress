import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listSpaceCategoriesFn, searchServicesFn } from "@/lib/news/spaces-function";
import { getHome } from "@/lib/news/api-functions";

export const Route = createFileRoute("/spaces/category/$slug")({
  loader: async ({ params }) => {
    const [home, categories, result] = await Promise.all([
      getHome(), listSpaceCategoriesFn(),
      searchServicesFn({ data: { category: params.slug, page: 1, limit: 30 } }),
    ]);
    const cat = categories.find((c) => c.slug === params.slug);
    return { chrome: home.chrome, cat, children: categories.filter((c) => c.parentId === (cat?.id || "")), result };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.cat?.name || "Category"} · Ledgerline` }] }),
  component: function CategoryPage() {
    const { chrome, cat, children, result } = Route.useLoaderData();
    if (!cat) return <SiteFrame chrome={chrome}><p className="py-16 text-center">Category not found. <Link to="/spaces">Back</Link></p></SiteFrame>;
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h1 className="font-serif text-2xl text-claret">{cat.name}</h1>
          <p className="text-mute">{cat.description}</p>
          {children.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {children.map((c) => (
                <Link key={c.id} to="/spaces/category/$slug" params={{ slug: c.slug }} className="rounded-full border border-line px-3 py-1 text-sm">{c.name}</Link>
              ))}
            </div>
          ) : null}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.services.map((s) => (
              <Link key={s.id} to="/spaces/$spaceSlug/$serviceSlug" params={{ spaceSlug: s.spaceSlug || "", serviceSlug: s.slug }} className="rounded-xl border border-line bg-card p-4">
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

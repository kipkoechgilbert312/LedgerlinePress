import { T } from "@/lib/site-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listPublicCategoriesPageFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/categories/")({
  loader: async () => {
    try {
      return await listPublicCategoriesPageFn();
    } catch {
      return { chrome: null, cats: [] as any[] };
    }
  },
  head: () => ({
    meta: [
      { title: "Categories · LedgerlinePress" },
      {
        name: "description",
        content: "Browse LedgerlinePress sections — news, business, technology, careers, and more.",
      },
    ],
  }),
  component: CategoriesIndex,
});

function CategoriesIndex() {
  const data = Route.useLoaderData() as { chrome?: any; cats?: any[] };
  const cats = Array.isArray(data?.cats) ? data.cats : [];
  return (
    <SiteFrame chrome={data?.chrome}>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-bold text-ink"><T k="categoriesindex_categories" /></h1>
        <p className="mt-2 text-mute"><T k="categoriesindex_editorial_sections_across_the_platform" /></p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {cats.map((c: any) => (
            <Link
              key={String(c.slug)}
              to="/category/$slug"
              params={{ slug: String(c.slug) }}
              className="rounded-xl border border-line bg-card p-4 transition hover:border-claret"
            >
              <div className="font-semibold text-ink">{String(c.name || c.label)}</div>
              {c.description ? <p className="mt-1 text-sm text-mute line-clamp-2">{String(c.description)}</p> : null}
            </Link>
          ))}
          {!cats.length ? (
            <p className="col-span-full text-sm text-mute"><T k="categoriesindex_no_categories_configured_yet" /></p>
          ) : null}
        </div>
      </div>
    </SiteFrame>
  );
}

import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { searchServicesFn, listSpaceCategoriesFn, intentSearchServicesFn } from "@/lib/news/spaces-function";
import { getHome } from "@/lib/news/api-functions";
import { btnClass, inputClass } from "@/components/ui";

type SP = { q?: string; category?: string; page?: number; sort?: string };
export const Route = createFileRoute("/spaces/search")({
  validateSearch: (s: Record<string, any>): SP => ({
    q: typeof s.q === "string" ? s.q : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    page: s.page ? Number(s.page) : 1,
    sort: typeof s.sort === "string" ? s.sort : "recent",
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [home, result, categories] = await Promise.all([
      getHome(),
      searchServicesFn({ data: { q: deps.q, category: deps.category, page: deps.page || 1, limit: 24, sort: deps.sort } }),
      listSpaceCategoriesFn(),
    ]);
    return { chrome: home.chrome, result, categories };
  },
  head: () => ({ meta: [{ title: "Search services · Ledgerline" }] }),
  component: SearchPage,
});

function money(cents: number, c = "KES") { return cents ? `${c} ${(cents/100).toLocaleString()}` : "Contact for quote"; }

function SearchPage() {
  const { chrome, result, categories } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [q, setQ] = useState(search.q || "");
  const top = categories.filter((c) => !c.parentId);
  function go(patch: Partial<SP>) {
    navigate({ to: "/spaces/search", search: { ...search, ...patch, page: patch.page ?? 1 } });
  }
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-serif text-2xl text-claret">Search services</h1>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); go({ q: q.trim() || undefined }); }}>
          <input className={inputClass + " min-w-[200px] flex-1"} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keywords…" />
          <select className={inputClass} value={search.category || ""} onChange={(e) => go({ category: e.target.value || undefined })}>
            <option value="">All categories</option>
            {top.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <button type="submit" className={btnClass}>Search</button>
        </form>
        <p className="mt-4 text-sm text-mute">{result.total.toLocaleString()} results</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.services.map((s) => (
            <Link key={s.id} to="/spaces/$spaceSlug/$serviceSlug" params={{ spaceSlug: s.spaceSlug || "", serviceSlug: s.slug }} className="rounded-xl border border-line bg-card p-4">
              <div className="font-medium">{s.title}</div>
              <p className="mt-1 line-clamp-2 text-sm text-mute">{s.summary}</p>
              <p className="mt-2 text-xs text-mute">{s.spaceName}</p>
              <p className="mt-1 text-sm font-medium">{s.priceLabel || money(s.priceCents, s.currency)}</p>
            </Link>
          ))}
        </div>
        {result.hasMore ? <button type="button" className={btnClass + " mt-6"} onClick={() => go({ page: (search.page || 1) + 1 })}>Load more</button> : null}
      </div>
    </SiteFrame>
  );
}

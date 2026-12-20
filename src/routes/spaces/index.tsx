import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listSpaceCategoriesFn, featuredServicesFn, listSpacePlansFn } from "@/lib/news/spaces-function";
import { getHome } from "@/lib/news/api-functions";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/spaces/")({
  loader: async () => {
    const [home, categories, featured, plans] = await Promise.all([
      getHome(), listSpaceCategoriesFn(), featuredServicesFn({ data: 8 }), listSpacePlansFn(),
    ]);
    return { chrome: home.chrome, categories, featured, plans };
  },
  head: () => ({ meta: [{ title: "Find services · Ledgerline Spaces" }, { name: "description", content: "Discover services from providers. Search and browse categories." }] }),
  component: SpacesHome,
});

function money(cents: number, currency = "KES") {
  if (!cents) return "Contact for quote";
  return `${currency} ${(cents / 100).toLocaleString()}`;
}

function SpacesHome() {
  const { chrome, categories, featured, plans } = Route.useLoaderData();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const topCats = categories.filter((c) => !c.parentId);
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-2xl border border-line bg-card px-6 py-10 text-center">
          <h1 className="font-serif text-3xl text-claret">Discover services</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-mute">Search or browse categories. Providers publish from their space dashboard.</p>
          <form className="mx-auto mt-6 flex max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/spaces/search", search: { q: q.trim() || undefined } }); }}>
            <input className={inputClass + " flex-1"} placeholder="Search services…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" className={btnClass}>Search</button>
          </form>
          <p className="mt-3 text-sm"><Link to="/space-request" search={{} as any} className="font-semibold text-claret underline">Request a space</Link> · <Link to="/space-dashboard" className="text-claret underline">My dashboard</Link> · <Link to="/earn" className="text-claret underline">Earn by reading</Link></p>
        </div>
        <section className="mt-10">
          <h2 className="text-lg font-semibold">Browse by category</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {topCats.map((c) => (
              <Link key={c.id} to="/spaces/category/$slug" params={{ slug: c.slug }} className="rounded-xl border border-line bg-card p-4 hover:border-claret/40">
                <div className="font-medium">{c.name}</div>
                <p className="mt-1 line-clamp-2 text-sm text-mute">{c.description}</p>
              </Link>
            ))}
          </div>
        </section>
        {featured.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold">Featured & popular</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((s) => (
                <Link key={s.id} to="/spaces/$spaceSlug/$serviceSlug" params={{ spaceSlug: s.spaceSlug || "", serviceSlug: s.slug }} className="rounded-xl border border-line bg-card p-3">
                  <div className="line-clamp-2 font-medium">{s.title}</div>
                  <p className="mt-1 text-xs text-mute">{s.spaceName}</p>
                  <p className="mt-1 text-sm font-medium">{s.priceLabel || money(s.priceCents, s.currency)}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
        {plans.length > 0 ? (
          <section className="mt-12 rounded-2xl border border-line bg-card p-6">
            <h2 className="text-lg font-semibold">Get your own service space</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {plans.map((p) => (
                <div key={p.key} className="rounded-xl border border-line p-4">
                  <div className="font-semibold">{p.name}</div>
                  <p className="mt-1 text-sm text-mute">{p.description}</p>
                  <p className="mt-2 text-lg font-bold">{money(p.priceCents, p.currency)}</p>
                  <Link to="/space-request" search={{ plan: p.key }} className={btnClass + " mt-3 inline-block"}>Choose {p.name}</Link>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </SiteFrame>
  );
}

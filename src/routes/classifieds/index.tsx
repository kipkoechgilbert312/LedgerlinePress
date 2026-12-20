/**
 * SokoHub public feed — listings only. How-it-works / register live under Me.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, listClassifiedsFn, listHubCategoriesFn } from "@/lib/news/api-functions";
import { HubCategoryBar } from "@/components/hub-category-bar";
import { PageAd } from "@/components/page-ad";
import { inputClass } from "@/components/ui";

export const Route = createFileRoute("/classifieds/")({
  loader: async () => {
    try {
      const [home, data, cats] = await Promise.all([
        getHome(),
        listClassifiedsFn({ data: {} }).catch(() => ({ categories: [], listings: [] })),
        listHubCategoriesFn({ data: { hubKey: "soko" } }).catch(() => []),
      ]);
      return {
        chrome: home.chrome,
        listings: data.listings || [],
        hubCats: Array.isArray(cats) ? cats : [],
      };
    } catch {
      return { chrome: undefined, listings: [], hubCats: [] };
    }
  },
  head: () => ({
    meta: [
      { title: "SokoHub · Listings · LedgerlinePress" },
      { name: "description", content: "Browse local marketplace listings on SokoHub." },
    ],
  }),
  component: ClassifiedsFeed,
});

function money(cents: number) {
  if (cents == null) return "";
  return `KES ${(Number(cents) / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function ClassifiedsFeed() {
  const { chrome, listings, hubCats } = Route.useLoaderData();
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState(listings || []);

  useEffect(() => {
    setItems(listings || []);
  }, [listings]);

  async function search(nextCat = cat) {
    const res = await listClassifiedsFn({
      data: { category: nextCat || undefined, q: q || undefined },
    }).catch(() => ({ listings: [] }));
    setItems(res.listings || []);
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl text-ink sm:text-3xl">SokoHub</h1>
            <p className="text-sm text-mute">Marketplace listings</p>
          </div>
          <div className="flex gap-2">
            <input
              className={inputClass + " rounded-full"}
              placeholder="Search…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void search()}
            />
            <button
              type="button"
              className="rounded-full bg-teal-800 px-4 py-2 text-sm font-semibold text-white"
              onClick={() => void search()}
            >
              Search
            </button>
          </div>
        </div>

        <div className="mt-4">
          <HubCategoryBar
            categories={hubCats.map((c: any) => ({ slug: c.slug, name: c.name }))}
            active={cat}
            onSelect={(s) => {
              setCat(s);
              void search(s);
            }}
          />
        </div>

        <PageAd pageKey="classifieds" className="my-4" />

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(items || []).map((item: any) => (
            <Link
              key={item.id}
              to="/classifieds/$slug"
              params={{ slug: item.slug || item.id }}
              className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm no-underline transition hover:shadow-md"
            >
              <div className="aspect-[16/10] bg-teal-50">
                {item.imageUrl || item.coverUrl || item.image_url ? (
                  <img
                    src={item.imageUrl || item.coverUrl || item.image_url}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-teal-200">Listing</div>
                )}
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                  {item.category || item.categoryName || "Listing"}
                  {item.city ? ` · ${item.city}` : ""}
                </p>
                <h2 className="mt-1 text-[15px] font-semibold text-ink">{item.title}</h2>
                {item.priceCents != null ? (
                  <p className="mt-2 text-sm font-semibold text-teal-800">{money(item.priceCents)}</p>
                ) : null}
              </div>
            </Link>
          ))}
          {!(items || []).length ? (
            <p className="col-span-full rounded-2xl border border-dashed border-teal-200 py-16 text-center text-sm text-mute">
              No listings yet.
            </p>
          ) : null}
        </div>
      </div>
    </SiteFrame>
  );
}

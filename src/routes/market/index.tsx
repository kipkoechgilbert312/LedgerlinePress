import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listMarketListingsFn,
  listMarketDealsFn,
  marketSettingsFn,
} from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/market/")({
  head: ({ matches }) => pageHead("/market", "Market", "Browse marketplace listings on LedgerlinePress.", matches),
  component: MarketPage,
});

function money(cents: number) {
  return `KSh ${(cents / 100).toLocaleString()}`;
}

function Stars({ avg, count }: { avg: number; count: number }) {
  const full = Math.min(5, Math.round(avg || 0));
  if (!count && !avg) return null;
  return (
    <p className="mt-1 flex items-center gap-0.5 text-[11px] text-brass">
      {"★".repeat(full || 5)}
      {"☆".repeat(Math.max(0, 5 - (full || 5)))}
      {count ? <span className="ml-1 text-mute">({count})</span> : null}
    </p>
  );
}

function ProductCard({ l }: { l: any }) {
  const hasOffer = l.compareAtCents > l.priceCents;
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-card shadow-sm">
      <Link to="/market/$slug" params={{ slug: l.slug }} className="relative block">
        {l.images?.[0] ? (
          <img src={l.images[0]} alt="" className="aspect-square w-full object-cover" />
        ) : (
          <div className="flex aspect-square items-center justify-center bg-paper text-4xl">📦</div>
        )}
        {hasOffer || l.isPromotion ? (
          <span className="absolute left-2 top-2 rounded bg-claret px-1.5 py-0.5 text-[10px] font-bold text-paper">
            {l.discountPercent ? `-${l.discountPercent}%` : "Offer"}
          </span>
        ) : null}
        {l.isFeatured ? (
          <span className="absolute right-2 top-2 rounded bg-brass px-1.5 py-0.5 text-[10px] font-bold text-paper">
            Featured
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-2.5">
        {l.isPromotion || hasOffer ? (
          <p className="text-[11px] font-semibold text-claret">【Promotion】</p>
        ) : null}
        <h2 className="line-clamp-2 text-[13px] font-medium leading-snug text-ink">
          <Link to="/market/$slug" params={{ slug: l.slug }} className="hover:text-claret">
            {l.title}
          </Link>
        </h2>
        {l.description ? (
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-mute">{l.description}</p>
        ) : null}
        <p className="mt-1 text-base font-bold text-ink">{money(l.priceCents)}</p>
        {hasOffer ? (
          <p className="text-xs text-mute line-through">{money(l.compareAtCents)}</p>
        ) : null}
        <Stars avg={l.ratingAvg} count={l.ratingCount} />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {l.badgeText || l.sellerVerified ? (
            <span className="rounded bg-brass/15 px-1.5 py-0.5 text-[10px] font-semibold text-brass">
              {l.badgeText || "Verified"}
            </span>
          ) : null}
          {l.brandName ? (
            <span className="rounded bg-claret/10 px-1.5 py-0.5 text-[10px] font-semibold text-claret">
              {l.brandName}
            </span>
          ) : null}
        </div>
        {(l.fulfilledBy || l.shopName) && (
          <p className="mt-1 text-[10px] text-brass">⚡ {l.fulfilledBy || l.shopName}</p>
        )}
      </div>
    </article>
  );
}

function MarketPage() {
  const [settings, setSettings] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [s, list, d] = await Promise.all([
        marketSettingsFn(),
        listMarketListingsFn({
          data: { q: q || undefined, category: category || undefined, limit: 48 },
        }),
        listMarketDealsFn(),
      ]);
      setSettings(s);
      setListings(list.listings || []);
      setCategories(list.categories || []);
      setDeals(d.deals || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  if (settings && !settings.enabled) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-2xl text-claret">Market</h1>
        <p className="mt-2 text-mute">Marketplace is currently closed.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper pb-20 text-ink">
      <div className="sticky top-0 z-20 border-b border-line bg-card/95 px-3 py-2 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2">
          <form
            className="flex flex-1 items-center gap-2 rounded-full border border-line bg-paper px-3 py-2"
            onSubmit={(e) => {
              e.preventDefault();
              void load();
            }}
          >
            <span className="text-mute">⌕</span>
            <input
              className="w-full bg-transparent text-sm outline-none placeholder:text-mute"
              placeholder="Search products, brands…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </form>
          <Link
            to="/market/dashboard"
            className="shrink-0 rounded-full bg-claret px-3 py-2 text-xs font-semibold text-paper"
          >
            Sell
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-3 py-4">
        {settings?.adsEnabled !== false ? <PageAd pageKey="market" className="mb-4" /> : null}

        <section className="mb-5">
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-5 md:grid-cols-10">
            {categories.slice(0, 10).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.slug === category ? "" : c.slug)}
                className={`flex flex-col items-center gap-1 rounded-xl p-2 text-center transition ${
                  category === c.slug ? "bg-claret/10 ring-1 ring-claret" : "bg-card hover:bg-claret/5"
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-paper text-2xl shadow-sm ring-1 ring-line">
                  {c.icon}
                </span>
                <span className="line-clamp-2 text-[10px] font-medium leading-tight text-ink">
                  {c.name}
                </span>
              </button>
            ))}
          </div>
          {categories.length > 10 ? (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {categories.slice(10).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.slug === category ? "" : c.slug)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs ${
                    category === c.slug
                      ? "border-claret bg-claret text-paper"
                      : "border-line bg-card text-ink"
                  }`}
                >
                  {c.icon} {c.name}
                </button>
              ))}
            </div>
          ) : null}
        </section>

        {deals.length ? (
          <section className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold text-claret">🔥 Today&apos;s offers</h2>
              <Link to="/market/deals" className="text-xs font-semibold text-claret">
                See all →
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {deals.slice(0, 10).map((d) => (
                <div
                  key={d.id}
                  className="w-36 shrink-0 overflow-hidden rounded-xl border border-line bg-card"
                >
                  {d.imageUrl ? (
                    <img src={d.imageUrl} alt="" className="h-28 w-full object-cover" />
                  ) : (
                    <div className="flex h-28 items-center justify-center bg-paper text-2xl">🏷️</div>
                  )}
                  <div className="p-2">
                    <p className="line-clamp-2 text-[11px] font-medium">{d.title}</p>
                    <p className="mt-0.5 text-sm font-bold text-claret">{money(d.dealPriceCents)}</p>
                    {d.originalPriceCents > d.dealPriceCents ? (
                      <p className="text-[10px] text-mute line-through">
                        {money(d.originalPriceCents)}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mb-3 flex gap-3 overflow-x-auto border-b border-line text-sm font-medium">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={`shrink-0 border-b-2 pb-2 ${
              !category ? "border-claret text-claret" : "border-transparent text-mute"
            }`}
          >
            All
          </button>
          {categories.slice(0, 8).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`shrink-0 border-b-2 pb-2 ${
                category === c.slug
                  ? "border-claret text-claret"
                  : "border-transparent text-mute"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-mute">Loading products…</p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {listings.map((l) => (
              <ProductCard key={l.id} l={l} />
            ))}
          </div>
        )}
        {!loading && !listings.length ? (
          <p className="py-16 text-center text-sm text-mute">
            No products yet.{" "}
            <Link to="/market/sell" className="font-semibold text-claret">
              Start selling
            </Link>
          </p>
        ) : null}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-card">
        <div className="mx-auto flex max-w-lg items-stretch justify-around py-1.5 text-[10px]">
          <Link to="/market" className="flex flex-col items-center gap-0.5 px-3 py-1 text-claret">
            <span className="text-lg">⌂</span>
            Home
          </Link>
          <button
            type="button"
            onClick={() => setCategory("")}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-mute"
          >
            <span className="text-lg">▦</span>
            Category
          </button>
          <Link to="/messages" className="flex flex-col items-center gap-0.5 px-3 py-1 text-mute">
            <span className="text-lg">💬</span>
            Message
          </Link>
          <Link
            to="/market/dashboard"
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-mute"
          >
            <span className="text-lg">🛒</span>
            Sell
          </Link>
          <Link to="/account" className="flex flex-col items-center gap-0.5 px-3 py-1 text-mute">
            <span className="text-lg">☺</span>
            Account
          </Link>
        </div>
      </nav>
    </main>
  );
}

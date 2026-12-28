import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getMarketListingFn, buyMarketListingFn } from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/market/$slug")({
  head: ({ params, matches }) => {
    const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    return pageHead(`/market/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
  },
  component: ListingDetail,
});

function money(cents: number) {
  return `KSh ${(cents / 100).toLocaleString()}`;
}

function ListingDetail() {
  const { slug } = Route.useParams();
  const [listing, setListing] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getMarketListingFn({ data: { idOrSlug: slug } })
      .then((r) => {
        setListing(r.listing);
        setSettings(r.settings);
      })
      .catch((e) => setErr(e instanceof Error ? e.message : "Not found"));
  }, [slug]);

  if (err && !listing) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{err}</p>
        <Link to="/market" className="mt-4 inline-block text-claret underline">
          Back to Market
        </Link>
      </main>
    );
  }
  if (!listing) return <main className="p-8 text-center text-mute">Loading…</main>;

  const hasOffer = listing.compareAtCents > listing.priceCents;
  const images = listing.images?.length ? listing.images : [];

  return (
    <main className="min-h-screen bg-paper pb-28 text-ink">
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-card px-3 py-2">
        <Link to="/market" className="text-claret">
          ←
        </Link>
        <p className="line-clamp-1 flex-1 text-sm font-medium">{listing.title}</p>
      </div>

      <div className="relative bg-card">
        {images[0] ? (
          <img loading="lazy" decoding="async"
            src={images[img] || images[0]}
            alt=""
            className="mx-auto max-h-[420px] w-full max-w-lg object-contain"
          />
        ) : (
          <div className="flex h-64 items-center justify-center text-6xl">📦</div>
        )}
        {hasOffer ? (
          <span className="absolute left-3 top-3 rounded bg-claret px-2 py-1 text-xs font-bold text-paper">
            -{listing.discountPercent}% OFF
          </span>
        ) : null}
        {images.length > 1 ? (
          <div className="flex justify-center gap-1.5 pb-3">
            {images.map((_: string, i: number) => (
              <button
                key={i}
                type="button"
                onClick={() => setImg(i)}
                className={`h-1.5 w-1.5 rounded-full ${i === img ? "bg-claret" : "bg-line"}`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="mx-auto max-w-lg px-4 py-4">
        <div className="flex flex-wrap items-end gap-2">
          <p className="text-2xl font-bold text-claret">{money(listing.priceCents)}</p>
          {hasOffer ? (
            <p className="text-sm text-mute line-through">{money(listing.compareAtCents)}</p>
          ) : null}
        </div>
        {(listing.isPromotion || hasOffer) && (
          <p className="mt-1 text-xs font-semibold text-claret">【Promotion】 Limited offer</p>
        )}
        <h1 className="mt-2 text-lg font-semibold leading-snug">{listing.title}</h1>

        {(listing.ratingCount > 0 || listing.ratingAvg > 0) && (
          <p className="mt-1 text-sm text-brass">
            {"★".repeat(Math.min(5, Math.round(listing.ratingAvg || 5)))}
            <span className="ml-1 text-mute">({listing.ratingCount})</span>
          </p>
        )}

        <div className="mt-2 flex flex-wrap gap-1.5">
          {listing.sellerVerified ? (
            <span className="rounded bg-brass/15 px-2 py-0.5 text-[11px] font-semibold text-brass">
              Verified seller
            </span>
          ) : null}
          {listing.badgeText ? (
            <span className="rounded bg-claret/10 px-2 py-0.5 text-[11px] font-semibold text-claret">
              {listing.badgeText}
            </span>
          ) : null}
          {listing.brandName ? (
            <span className="rounded border border-line px-2 py-0.5 text-[11px]">{listing.brandName}</span>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-brass">
          ⚡ {listing.fulfilledBy || listing.shopName}
          {listing.locationName ? ` · ${listing.locationName}` : ""}
        </p>
        <p className="mt-1 text-xs capitalize text-mute">
          {listing.condition} · {listing.categoryName} · {listing.quantity} left
        </p>

        <section className="mt-5 rounded-xl border border-line bg-card p-4">
          <h2 className="text-sm font-bold text-claret">Description</h2>
          <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
            {listing.description || "No description provided."}
          </div>
        </section>

        {settings?.adsEnabled !== false ? <PageAd pageKey="market" className="mt-6" /> : null}
      </div>

      {listing.status === "active" && listing.quantity > 0 ? (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-line bg-card px-3 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          <div className="mx-auto max-w-lg">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1">
                Qty
                <input
                  type="number"
                  min={1}
                  max={listing.quantity}
                  className="w-14 rounded border border-line px-1 py-1"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value) || 1)}
                />
              </label>
              <select
                className="rounded border border-line px-2 py-1"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
              >
                <option value="mpesa">M-Pesa</option>
                <option value="wallet">Wallet</option>
                <option value="pending">Other</option>
              </select>
              {payMethod === "mpesa" ? (
                <input
                  className="min-w-[100px] flex-1 rounded border border-line px-2 py-1"
                  placeholder="2547…"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              ) : null}
            </div>
            <button
              type="button"
              disabled={busy}
              className="w-full rounded-full bg-claret py-3 text-sm font-bold text-paper disabled:opacity-50"
              onClick={() => {
                setBusy(true);
                setErr("");
                void buyMarketListingFn({
                  data: {
                    listingId: listing.id,
                    quantity: qty,
                    payMethod,
                    phone,
                  },
                })
                  .then((r) => setMsg(r.message))
                  .catch((e) => setErr(e instanceof Error ? e.message : "Purchase failed"))
                  .finally(() => setBusy(false));
              }}
            >
              {busy ? "Processing…" : `Buy now · ${money(listing.priceCents * qty)}`}
            </button>
            <p className="mt-1 text-center text-[10px] text-mute">
              Platform fee ~{((settings?.saleFeeBps || 1000) / 100).toFixed(0)}% · seller paid the rest
            </p>
            {msg ? <p className="mt-1 text-center text-xs text-emerald-800">{msg}</p> : null}
            {err ? <p className="mt-1 text-center text-xs text-red-700">{err}</p> : null}
          </div>
        </div>
      ) : null}
    </main>
  );
}

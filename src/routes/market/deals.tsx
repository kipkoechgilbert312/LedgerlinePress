import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listMarketDealsFn,
  listDealPackagesFn,
  createMarketDealFn,
  redeemMarketDealFn,
} from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/market/deals")({
  component: DealsPage,
});

function money(c: number) {
  return `${(c / 100).toLocaleString()} KES`;
}

function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // create deal form
  const [packageId, setPackageId] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [orig, setOrig] = useState("");
  const [deal, setDeal] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    void listMarketDealsFn().then((r) => setDeals(r.deals || []));
    void listDealPackagesFn().then((r) => {
      setPackages(r.packages || []);
      if (r.packages?.[0]) setPackageId(r.packages[0].id);
    });
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/market" className="text-sm text-claret">
        ← Market
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Local deals & coupons</h1>
      <p className="mt-1 text-sm text-mute">
        Merchants pay for placement. Platform takes a percentage of each redemption.
      </p>
      <PageAd pageKey="market" className="my-6" />

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <select
          className="rounded border border-line px-2 py-1"
          value={payMethod}
          onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
        >
          <option value="mpesa">M-Pesa</option>
          <option value="wallet">Wallet</option>
        </select>
        {payMethod === "mpesa" ? (
          <input
            className="rounded border border-line px-2 py-1"
            placeholder="2547…"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        ) : null}
      </div>

      <div className="grid gap-4">
        {deals.map((d) => (
          <article key={d.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold">{d.title}</h2>
                <p className="text-xs text-mute">{d.shopName}</p>
                <p className="mt-1 text-sm text-mute line-clamp-2">{d.description}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-claret">{money(d.dealPriceCents)}</p>
                {d.originalPriceCents > d.dealPriceCents ? (
                  <p className="text-xs text-mute line-through">{money(d.originalPriceCents)}</p>
                ) : null}
                <button
                  type="button"
                  className="mt-2 rounded bg-claret px-3 py-1 text-sm text-white"
                  onClick={() =>
                    void redeemMarketDealFn({
                      data: { dealId: d.id, payMethod, phone },
                    })
                      .then((r) =>
                        setMsg(
                          r.message + (r.couponCode ? ` Code: ${r.couponCode}` : ""),
                        ),
                      )
                      .catch((e) => setErr(e instanceof Error ? e.message : "Failed"))
                  }
                >
                  Redeem
                </button>
              </div>
            </div>
          </article>
        ))}
        {!deals.length ? <p className="text-center text-mute">No active deals.</p> : null}
      </div>

      <section className="mt-12 rounded-xl border border-line bg-card p-4">
        <h2 className="font-semibold">Merchants: place a deal</h2>
        <p className="mt-1 text-xs text-mute">Requires verified seller + active plan.</p>
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void createMarketDealFn({
              data: {
                packageId,
                title,
                description: desc,
                originalPriceCents: Math.round((Number(orig) || 0) * 100),
                dealPriceCents: Math.round((Number(deal) || 0) * 100),
                couponCode: code,
                payMethod,
                phone,
              },
            })
              .then((r) => {
                setMsg(r.message);
                void listMarketDealsFn().then((x) => setDeals(x.deals || []));
              })
              .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
          }}
        >
          <select
            className="w-full rounded border border-line px-3 py-2 text-sm"
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
          >
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {money(p.priceCents)}
              </option>
            ))}
          </select>
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Deal title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            className="w-full rounded border border-line px-3 py-2 text-sm"
            rows={2}
            placeholder="Description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <div className="flex gap-2">
            <input
              className="w-1/2 rounded border border-line px-3 py-2 text-sm"
              placeholder="Original price"
              value={orig}
              onChange={(e) => setOrig(e.target.value)}
            />
            <input
              className="w-1/2 rounded border border-line px-3 py-2 text-sm"
              placeholder="Deal price"
              value={deal}
              onChange={(e) => setDeal(e.target.value)}
              required
            />
          </div>
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Coupon code (optional)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
            Pay & publish deal
          </button>
        </form>
      </section>

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

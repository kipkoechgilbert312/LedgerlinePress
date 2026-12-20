import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listProductSourcesFn,
  connectProductSourceFn,
  listProductsFn,
  createManualProductFn,
  importCsvProductsFn,
  syncXmlFeedFn,
  syncStoreSourceFn,
  listSyncRunsFn,
  productAnalyticsFn,
  disconnectProductSourceFn,
  listProductSyncPlansFn,
  myProductSyncBillingFn,
  subscribeProductSyncPlanFn,
  buyProductPlacementFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/dashboard/products")({
  component: ProductsDashboard,
});

function money(cents: number, currency = "KES") {
  if (currency === "KES") return `KSh ${(cents / 100).toLocaleString()}`;
  return `${currency} ${(cents / 100).toLocaleString()}`;
}

function ProductsDashboard() {
  const [sources, setSources] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"catalogue" | "connect" | "import" | "analytics" | "billing">(
    "catalogue",
  );
  const [plans, setPlans] = useState<any[]>([]);
  const [billing, setBilling] = useState<any>(null);
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");

  // connect form
  const [sourceType, setSourceType] = useState<
    "shopify" | "woocommerce" | "xml" | "manual" | "csv"
  >("manual");
  const [srcName, setSrcName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [feedUrl, setFeedUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");

  // manual product
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("KES");
  const [imageUrl, setImageUrl] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");

  // csv
  const [csv, setCsv] = useState(
    "external_id,name,description,brand,category,tags,price,currency,image_url,product_url,availability,sku\n",
  );

  async function refresh() {
    try {
      const [s, p, a, pl, b] = await Promise.all([
        listProductSourcesFn(),
        listProductsFn({ data: { q: q || undefined, limit: 50 } }),
        productAnalyticsFn({ data: { days: 30 } }).catch(() => null),
        listProductSyncPlansFn().catch(() => ({ plans: [], settings: null })),
        myProductSyncBillingFn().catch(() => null),
      ]);
      setSources(s.sources || []);
      setProducts(p.products || []);
      setAnalytics(a);
      setPlans(pl.plans || []);
      setBilling(b);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign in required");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-claret">Dashboard</p>
          <h1 className="font-display text-2xl font-semibold">Products & store sync</h1>
          <p className="mt-1 text-sm text-mute">
            Connect Shopify, WooCommerce, XML feeds, or import CSV. Link products into articles
            with relevance matching and click tracking.
          </p>
        </div>
        <Link to="/" className="text-sm text-claret">
          ← Site
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-2 text-sm">
        {(
          [
            ["catalogue", "Catalogue"],
            ["connect", "Connect source"],
            ["import", "Manual / CSV"],
            ["analytics", "Analytics"],
            ["billing", "Plans & pay"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-full px-3 py-1 ${
              tab === k ? "bg-claret text-paper" : "border border-line text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "connect" ? (
        <section className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["shopify", "Shopify", "Store URL + Admin API access token"],
                ["woocommerce", "WooCommerce", "Store URL + consumer key/secret"],
                ["xml", "XML feed", "Public product feed URL (Google Merchant style)"],
                ["manual", "Manual", "Enter products one by one"],
                ["csv", "CSV upload", "Bulk import from spreadsheet"],
              ] as const
            ).map(([k, title, sub]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSourceType(k)}
                className={`rounded-xl border p-4 text-left ${
                  sourceType === k ? "border-claret bg-claret/5" : "border-line bg-card"
                }`}
              >
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-xs text-mute">{sub}</p>
              </button>
            ))}
          </div>
          <form
            className="space-y-2 rounded-xl border border-line bg-card p-4"
            onSubmit={(e) => {
              e.preventDefault();
              void connectProductSourceFn({
                data: {
                  name: srcName || sourceType,
                  sourceType,
                  storeUrl: storeUrl || undefined,
                  feedUrl: feedUrl || undefined,
                  apiKey: apiKey || undefined,
                  apiSecret: apiSecret || undefined,
                  consumerKey: apiKey || undefined,
                  consumerSecret: apiSecret || undefined,
                },
              })
                .then((r) => {
                  setMsg(r.message);
                  void refresh();
                })
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
            }}
          >
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Source name"
              value={srcName}
              onChange={(e) => setSrcName(e.target.value)}
            />
            {(sourceType === "shopify" || sourceType === "woocommerce") && (
              <>
                <input
                  className="w-full rounded border border-line px-3 py-2 text-sm"
                  placeholder="Store URL (https://…)"
                  value={storeUrl}
                  onChange={(e) => setStoreUrl(e.target.value)}
                  required
                />
                <input
                  className="w-full rounded border border-line px-3 py-2 text-sm"
                  placeholder={
                    sourceType === "shopify" ? "Admin API access token" : "Consumer key"
                  }
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                {sourceType === "woocommerce" ? (
                  <input
                    className="w-full rounded border border-line px-3 py-2 text-sm"
                    placeholder="Consumer secret"
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                  />
                ) : null}
              </>
            )}
            {sourceType === "xml" ? (
              <input
                className="w-full rounded border border-line px-3 py-2 text-sm"
                placeholder="Feed URL (https://…)"
                value={feedUrl}
                onChange={(e) => setFeedUrl(e.target.value)}
                required
              />
            ) : null}
            <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-paper">
              Connect source
            </button>
          </form>

          <h2 className="font-semibold">Connected sources</h2>
          <ul className="space-y-2">
            {sources.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {s.name}{" "}
                    <span className="text-xs text-mute">
                      · {s.sourceType} · {s.productCount} products · {s.status}
                    </span>
                  </p>
                  <p className="text-xs text-mute">
                    Last sync: {s.lastSyncAt ? String(s.lastSyncAt).slice(0, 16) : "never"}{" "}
                    {s.lastSyncStatus} {s.lastError ? `· ${s.lastError}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {s.sourceType === "xml" ? (
                    <button
                      type="button"
                      className="rounded border border-line px-2 py-1 text-xs"
                      onClick={() =>
                        void syncXmlFeedFn({ data: { sourceId: s.id } })
                          .then((r) => {
                            setMsg(`Sync: +${r.imported} / ~${r.updated}`);
                            void refresh();
                          })
                          .catch((e) => setErr(e instanceof Error ? e.message : "Sync failed"))
                      }
                    >
                      Sync now
                    </button>
                  ) : null}
                  {s.sourceType === "shopify" || s.sourceType === "woocommerce" ? (
                    <button
                      type="button"
                      className="rounded border border-line px-2 py-1 text-xs"
                      onClick={() =>
                        void syncStoreSourceFn({ data: { sourceId: s.id } })
                          .then((r) => {
                            setMsg(`Sync: +${r.imported} / ~${r.updated}`);
                            void refresh();
                          })
                          .catch((e) => setErr(e instanceof Error ? e.message : "Sync failed"))
                      }
                    >
                      Sync now
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="rounded border border-line px-2 py-1 text-xs text-red-700"
                    onClick={() =>
                      void disconnectProductSourceFn({ data: { sourceId: s.id } }).then(refresh)
                    }
                  >
                    Disconnect
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === "import" ? (
        <section className="mt-6 grid gap-6 md:grid-cols-2">
          <form
            className="space-y-2 rounded-xl border border-line bg-card p-4"
            onSubmit={(e) => {
              e.preventDefault();
              void createManualProductFn({
                data: {
                  name,
                  description: desc,
                  brand,
                  category,
                  priceCents: Math.round((Number(price) || 0) * 100),
                  currency,
                  imageUrl,
                  productUrl,
                },
              })
                .then(() => {
                  setMsg("Product saved");
                  setName("");
                  setDesc("");
                  setPrice("");
                  void refresh();
                })
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
            }}
          >
            <h2 className="font-semibold">Manual product</h2>
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <textarea
              className="w-full rounded border border-line px-3 py-2 text-sm"
              rows={3}
              placeholder="Description"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Currency (KES, USD…)"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Product URL"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              required
            />
            <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-paper">
              Save product
            </button>
          </form>

          <form
            className="space-y-2 rounded-xl border border-line bg-card p-4"
            onSubmit={(e) => {
              e.preventDefault();
              void importCsvProductsFn({ data: { csv } })
                .then((r) => {
                  setMsg(r.message);
                  void refresh();
                })
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Import failed"));
            }}
          >
            <h2 className="font-semibold">CSV import</h2>
            <p className="text-xs text-mute">
              Header required. Price as decimal (e.g. 65000) or major units.
            </p>
            <textarea
              className="h-64 w-full rounded border border-line px-2 py-2 font-mono text-xs"
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
            />
            <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
              Import CSV
            </button>
          </form>
        </section>
      ) : null}

      {tab === "catalogue" ? (
        <section className="mt-6">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void listProductsFn({ data: { q: q || undefined, limit: 50 } }).then((p) =>
                setProducts(p.products || []),
              );
            }}
          >
            <input
              className="flex-1 rounded border border-line px-3 py-2 text-sm"
              placeholder="Search catalogue…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="submit" className="rounded bg-ink px-3 py-2 text-sm text-paper">
              Search
            </button>
          </form>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {products.map((p) => (
              <article
                key={p.id}
                className="flex gap-3 rounded-xl border border-line bg-card p-3 text-sm"
              >
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt="" className="h-16 w-16 rounded object-cover" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded bg-paper">📦</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{p.name}</p>
                  <p className="text-xs text-mute">
                    {p.sourceName} · {p.category || "—"} · {p.availability}
                  </p>
                  <p className="mt-0.5 font-semibold text-claret">
                    {money(p.priceCents, p.currency)}
                  </p>
                </div>
              </article>
            ))}
          </div>
          {!products.length ? (
            <p className="py-12 text-center text-sm text-mute">
              No products yet. Connect a source or add manually.
            </p>
          ) : null}
        </section>
      ) : null}

      {tab === "analytics" ? (
        <section className="mt-6 rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">Last 30 days</h2>
          <p className="mt-2 text-sm">
            Clicks: <strong>{analytics?.totalClicks ?? 0}</strong> · Impressions:{" "}
            <strong>{analytics?.totalImpressions ?? 0}</strong>
          </p>
          <p className="mt-1 text-xs text-mute">
            Clicks are not confirmed sales. Add merchant conversion tracking for revenue attribution.
          </p>
          <ul className="mt-4 space-y-1 text-sm">
            {(analytics?.byProduct || []).map((r: any) => (
              <li key={r.productId} className="flex justify-between border-b border-line py-1">
                <span className="truncate">{r.name}</span>
                <span>{r.clicks} clicks</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}


      {tab === "billing" ? (
        <section className="mt-6 space-y-4">
          <div className="rounded-xl border border-line bg-card p-4 text-sm">
            <p className="font-semibold">Your plan</p>
            <p className="mt-1 text-mute">
              {billing?.plan?.planName || "Free"}
              {billing?.plan?.endsAt
                ? ` · until ${String(billing.plan.endsAt).slice(0, 10)}`
                : ""}
              {billing?.settings?.billingEnabled === false
                ? " · Billing disabled (admin) — full access"
                : ""}
            </p>
            <p className="mt-1 text-xs text-mute">
              Sources up to {billing?.plan?.maxSources ?? "—"} · Products{" "}
              {billing?.plan?.maxProducts === 0
                ? "unlimited"
                : billing?.plan?.maxProducts ?? "—"}{" "}
              · Placements used {billing?.plan?.placementsUsed ?? 0}
              {billing?.plan?.maxPlacements
                ? ` / ${billing.plan.maxPlacements}`
                : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <select
              className="rounded border border-line px-2 py-1.5"
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
            >
              <option value="mpesa">M-Pesa</option>
              <option value="wallet">Wallet</option>
              <option value="pending">Other / invoice</option>
            </select>
            {payMethod === "mpesa" ? (
              <input
                className="rounded border border-line px-2 py-1.5"
                placeholder="2547…"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            ) : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {plans.map((p) => (
              <article key={p.id} className="rounded-xl border border-line bg-card p-4 text-sm">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-1 text-xs text-mute">{p.description}</p>
                <p className="mt-2 text-lg font-bold text-claret">
                  {(p.priceCents / 100).toLocaleString()} {p.currency}
                  <span className="text-xs font-normal text-mute"> / {p.durationDays}d</span>
                </p>
                <ul className="mt-2 space-y-0.5 text-[11px] text-mute">
                  <li>{p.maxSources} source(s)</li>
                  <li>{p.maxProducts === 0 ? "Unlimited" : p.maxProducts} products</li>
                  <li>
                    {p.maxPlacements === 0 ? "Unlimited" : p.maxPlacements} placements / mo
                  </li>
                  {p.allowXml ? <li>XML feeds</li> : null}
                  {p.allowAutoMatch ? <li>Auto-match</li> : null}
                  {p.allowShopify ? <li>Shopify</li> : null}
                  {p.allowWoo ? <li>WooCommerce</li> : null}
                </ul>
                <button
                  type="button"
                  className="mt-3 w-full rounded bg-claret py-2 text-xs font-semibold text-paper"
                  onClick={() =>
                    void subscribeProductSyncPlanFn({
                      data: { planId: p.id, payMethod, phone },
                    })
                      .then((r) => {
                        setMsg(r.message);
                        void refresh();
                      })
                      .catch((e) => setErr(e instanceof Error ? e.message : "Payment failed"))
                  }
                >
                  {payMethod === "mpesa" ? "Pay with M-Pesa" : "Subscribe"}
                </button>
              </article>
            ))}
          </div>
          <p className="text-xs text-mute">
            LedgerlinePress can disable billing or the whole product-sync module. Placement fee:{" "}
            {billing?.settings?.placementFeeCents
              ? `${(billing.settings.placementFeeCents / 100).toLocaleString()} KES`
              : "—"}{" "}
            via buyProductPlacementFn when over plan limits.
          </p>
        </section>
      ) : null}

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

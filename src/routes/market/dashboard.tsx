import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
// seller hub: /market/seller;
import {
  myMarketDashboardFn,
  submitMarketVerificationFn,
  updateSellerProfileFn,
  listSellerPlansFn,
  subscribeSellerPlanFn,
  listMarketCategoriesFn,
  createMarketListingFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/market/dashboard")({
  component: SellerDashboard,
});

function money(c: number) {
  return `${(c / 100).toLocaleString()} KES`;
}

function SellerDashboard() {
  const [data, setData] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet">("mpesa");
  const [phone, setPhone] = useState("");

  // verification
  const [fullName, setFullName] = useState("");
  const [idUrl, setIdUrl] = useState("");
  const [biz, setBiz] = useState("");

  // shop
  const [shopName, setShopName] = useState("");
  const [shopBio, setShopBio] = useState("");
  const [payPhone, setPayPhone] = useState("");
  const [payTill, setPayTill] = useState("");

  // new listing
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [cat, setCat] = useState("mc_electronics");
  const [price, setPrice] = useState("");
  const [compareAt, setCompareAt] = useState("");
  const [images, setImages] = useState("");
  const [location, setLocation] = useState("");

  async function refresh() {
    try {
      const [d, p, c] = await Promise.all([
        myMarketDashboardFn(),
        listSellerPlansFn(),
        listMarketCategoriesFn(),
      ]);
      setData(d);
      setPlans(p.plans || []);
      setCategories(c.categories || []);
      setShopName(d.shopName || "");
      setShopBio(d.shopBio || "");
      setPayPhone(d.payPhone || "");
      setPayTill(d.payTill || "");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign in required");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  if (err && !data) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{err}</p>
        <a href="/login" className="mt-4 inline-block text-claret underline">
          Sign in
        </a>
      </main>
    );
  }
  if (!data) return <main className="p-8 text-center text-mute">Loading…</main>;

  const subActive = data.subUntil && new Date(data.subUntil) > new Date();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/market" className="text-sm text-claret">
        ← Market
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Seller dashboard</h1>
      <p className="mt-1 text-sm text-mute">
        Verified: {data.verified ? "Yes ✓" : data.verificationStatus || "No"} · Plan:{" "}
        {subActive ? `active until ${String(data.subUntil).slice(0, 10)}` : "none"}
      </p>

      {!data.verified ? (
        <section className="mt-6 rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">Verify to sell</h2>
          <form
            className="mt-3 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              void submitMarketVerificationFn({
                data: { fullName, idDocumentUrl: idUrl, businessName: biz },
              })
                .then((r) => setMsg(r.message))
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
            }}
          >
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Full legal name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Shop / business name"
              value={biz}
              onChange={(e) => setBiz(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="ID document image URL"
              value={idUrl}
              onChange={(e) => setIdUrl(e.target.value)}
            />
            <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-white">
              Submit verification
            </button>
          </form>
        </section>
      ) : null}

      <section className="mt-6 rounded-xl border border-line bg-card p-4">
        <h2 className="font-semibold">Shop & payout details</h2>
        <p className="mt-1 text-xs text-mute">
          Buyers pay the platform; your net (after fee) is credited to your wallet. You can also
          publish till/phone for off-platform notes.
        </p>
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void updateSellerProfileFn({
              data: {
                shopName,
                shopBio,
                payMethod: "wallet",
                payPhone,
                payTill,
              },
            })
              .then(() => setMsg("Shop profile saved."))
              .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
          }}
        >
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Shop name"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
          />
          <textarea
            className="w-full rounded border border-line px-3 py-2 text-sm"
            rows={2}
            placeholder="About your shop"
            value={shopBio}
            onChange={(e) => setShopBio(e.target.value)}
          />
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="M-Pesa phone (display)"
            value={payPhone}
            onChange={(e) => setPayPhone(e.target.value)}
          />
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Till number (optional)"
            value={payTill}
            onChange={(e) => setPayTill(e.target.value)}
          />
          <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
            Save
          </button>
        </form>
      </section>

      {!subActive ? (
        <section className="mt-6">
          <h2 className="font-semibold">Seller plans</h2>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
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
          <div className="mt-3 grid gap-3">
            {plans.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-line p-3 text-sm"
              >
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-xs text-mute">{p.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{money(p.priceCents)}</p>
                  <button
                    type="button"
                    className="mt-1 rounded bg-claret px-3 py-1 text-white"
                    onClick={() =>
                      void subscribeSellerPlanFn({
                        data: { planId: p.id, payMethod, phone },
                      })
                        .then((r) => {
                          setMsg(r.message);
                          void refresh();
                        })
                        .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"))
                    }
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {data.verified && subActive ? (
        <section className="mt-8 rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">New listing</h2>
          <form
            className="mt-3 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (desc.trim().length < 20) {
                setErr("Every item must have a description (at least 20 characters).");
                return;
              }
              void createMarketListingFn({
                data: {
                  title,
                  description: desc,
                  categoryId: cat,
                  priceCents: Math.round((Number(price) || 0) * 100),
                  compareAtCents: Math.round((Number(compareAt) || 0) * 100),
                  isPromotion: Boolean(compareAt && Number(compareAt) > Number(price)),
                  images: images
                    .split("\n")
                    .map((u) => u.trim())
                    .filter(Boolean),
                  locationName: location,
                  payMethod,
                  phone,
                },
              })
                .then((r) => {
                  setMsg(r.message);
                  setTitle("");
                  setDesc("");
                  setPrice("");
                  setImages("");
                  void refresh();
                })
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
            }}
          >
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Product title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              className="w-full rounded border border-line px-3 py-2 text-sm"
              rows={5}
              placeholder="Full description (required) — condition, specs, what is included, size, brand, defects if any"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              required
              minLength={20}
            />
            <p className="text-[11px] text-mute">
              Every item must have a description (min 20 characters). {desc.trim().length}/20+
            </p>
            <select
              className="w-full rounded border border-line px-3 py-2 text-sm"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Sale price (KES)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Original price before discount (optional)"
              value={compareAt}
              onChange={(e) => setCompareAt(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <textarea
              className="w-full rounded border border-line px-3 py-2 text-sm"
              rows={2}
              placeholder="Image URLs (one per line) — real product photos"
              value={images}
              onChange={(e) => setImages(e.target.value)}
            />
            <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-white">
              Publish listing
            </button>
          </form>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="font-semibold">Your listings</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {(data.listings || []).map((l: any) => (
            <li key={l.id} className="flex justify-between border-b border-line py-2">
              <span>
                {l.title}{" "}
                <span className="text-mute">({l.status})</span>
              </span>
              <span>
                {money(l.priceCents)}
                {l.status === "active" ? (
                  <a href={`/market/${l.slug}`} className="ml-2 text-claret">
                    View
                  </a>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="font-semibold">Recent orders</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {(data.orders || []).map((o: any) => (
            <li key={o.id} className="flex justify-between border-b border-line py-1.5">
              <span>
                {o.role} · {o.status}
              </span>
              <span>
                {money(o.grossCents)}
                {o.role === "seller" ? ` · net ${money(o.netCents)}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

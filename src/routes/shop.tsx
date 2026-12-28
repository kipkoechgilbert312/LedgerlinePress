import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  listVirtualGoodsFn,
  buyVirtualGoodFn,
  myInventoryFn,
  equipVirtualGoodFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/shop")({
  head: ({ matches }) => pageHead("/shop", "Shop", "Shop products listed on LedgerlinePress.", matches),
  component: ShopPage,
});

function money(c: number) {
  return `${(c / 100).toLocaleString()} KES`;
}

function ShopPage() {
  const [goods, setGoods] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function refresh() {
    const g = await listVirtualGoodsFn();
    setGoods(g.goods || []);
    try {
      const inv = await myInventoryFn();
      setItems(inv.items || []);
    } catch {
      /* not signed in */
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-2xl font-semibold">Badges & virtual goods</h1>
      <p className="mt-1 text-sm text-mute">
        Buy profile flair, badges, and gifts. Pay with M-Pesa or wallet.
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        <select
          className="rounded border border-line px-2 py-1.5"
          value={payMethod}
          onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
        >
          <option value="mpesa">M-Pesa</option>
          <option value="wallet">Wallet</option>
          <option value="pending">Other</option>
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

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {goods.map((g) => (
          <article key={g.id} className="rounded-xl border border-line bg-card p-4">
            <p className="text-2xl">{g.icon}</p>
            <h2 className="mt-1 font-semibold">{g.name}</h2>
            <p className="text-xs text-mute">{g.description}</p>
            <p className="mt-2 font-semibold">{money(g.priceCents)}</p>
            <button
              type="button"
              className="mt-2 rounded bg-claret px-3 py-1.5 text-sm font-semibold text-white"
              onClick={() =>
                void buyVirtualGoodFn({ data: { goodId: g.id, payMethod, phone } })
                  .then((r) => {
                    setMsg(r.message);
                    void refresh();
                  })
                  .catch((e) => setErr(e instanceof Error ? e.message : "Failed"))
              }
            >
              Buy
            </button>
          </article>
        ))}
      </div>

      {items.length ? (
        <section className="mt-10">
          <h2 className="font-semibold">Your inventory</h2>
          <ul className="mt-3 space-y-2">
            {items.map((it) => (
              <li
                key={it.goodId}
                className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm"
              >
                <span>
                  {it.icon} {it.name} ×{it.qty}
                  {it.equipped ? " · equipped" : ""}
                </span>
                <button
                  type="button"
                  className="text-claret"
                  onClick={() =>
                    void equipVirtualGoodFn({
                      data: { goodId: it.goodId, equipped: !it.equipped },
                    }).then(refresh)
                  }
                >
                  {it.equipped ? "Unequip" : "Equip"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

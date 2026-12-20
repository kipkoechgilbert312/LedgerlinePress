import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { joinPaidGroupFn, setGroupPricingFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/groups/paid")({
  component: PaidGroupsHelp,
});

function PaidGroupsHelp() {
  const [groupId, setGroupId] = useState("");
  const [price, setPrice] = useState("500");
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to="/community" className="text-sm text-claret">
        ← Community
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Paid groups / clubs</h1>
      <p className="mt-1 text-sm text-mute">
        Creators set a membership price; the platform takes a percentage of each join payment.
        Members pay with M-Pesa or wallet.
      </p>

      <section className="mt-8 rounded-xl border border-line bg-card p-4">
        <h2 className="font-semibold">Owner: set group price</h2>
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void setGroupPricingFn({
              data: {
                groupId,
                isPaid: true,
                priceCents: Math.round((Number(price) || 0) * 100),
                billingPeriod: "month",
              },
            })
              .then(() => setMsg("Group pricing saved."))
              .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
          }}
        >
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Group ID"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            required
          />
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Price per month (KES)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
            Save pricing
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-xl border border-line bg-card p-4">
        <h2 className="font-semibold">Member: join paid group</h2>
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
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void joinPaidGroupFn({ data: { groupId, payMethod, phone } })
              .then((r) => setMsg(r.message))
              .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
          }}
        >
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Group ID to join"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            required
          />
          <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-white">
            Pay & join
          </button>
        </form>
      </section>

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

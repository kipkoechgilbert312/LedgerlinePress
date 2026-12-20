import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listTenderPlansFn,
  subscribeTenderPlanFn,
  myTenderAccountFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/tenders/subscribe")({
  component: TenderSubscribe,
});

function money(cents: number, currency = "KES") {
  return `${(cents / 100).toLocaleString()} ${currency}`;
}

function TenderSubscribe() {
  const [plans, setPlans] = useState<any[]>([]);
  const [account, setAccount] = useState<any>(null);
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    void listTenderPlansFn().then((r) => setPlans(r.plans || []));
    void myTenderAccountFn()
      .then(setAccount)
      .catch(() => null);
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/tenders" className="text-sm text-claret">
        ← Tenders
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Bidder subscription</h1>
      <p className="mt-1 text-sm text-mute">
        Subscribe to view full opportunities and submit bids on government and corporate tenders.
      </p>

      {account?.subscription?.active ? (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm">
          Active until {String(account.subscription.endsAt).slice(0, 10)}. Bids used:{" "}
          {account.subscription.bidsUsed ?? 0}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-line bg-card p-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-mute">Pay with</span>
          <select
            className="rounded border border-line px-2 py-1.5"
            value={payMethod}
            onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
          >
            <option value="mpesa">M-Pesa (STK prompt)</option>
            <option value="wallet">Wallet</option>
            <option value="pending">Other / invoice</option>
          </select>
        </label>
        {payMethod === "mpesa" ? (
          <label className="flex flex-col gap-1">
            <span className="text-xs text-mute">M-Pesa phone</span>
            <input
              className="rounded border border-line px-2 py-1.5"
              placeholder="2547…"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4">
        {plans.map((p) => (
          <article key={p.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold">{p.name}</h2>
                <p className="mt-1 text-sm text-mute">{p.description}</p>
                <p className="mt-2 text-xs text-mute">
                  {p.durationDays} days ·{" "}
                  {p.maxBids === 0 ? "Unlimited bids" : `Up to ${p.maxBids} bids`}
                  {p.alerts ? " · Alerts" : ""}
                </p>
              </div>
              <p className="text-lg font-semibold">{money(p.priceCents, p.currency)}</p>
            </div>
            <button
              type="button"
              disabled={!!busy}
              className="mt-3 rounded-lg bg-claret px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              onClick={() => {
                setBusy(p.id);
                setErr("");
                void subscribeTenderPlanFn({
                  data: {
                    planId: p.id,
                    payMethod,
                    phone: payMethod === "mpesa" ? phone : undefined,
                  },
                })
                  .then((r) => {
                    setMsg(r.message);
                    void myTenderAccountFn().then(setAccount).catch(() => null);
                  })
                  .catch((e) => setErr(e instanceof Error ? e.message : "Failed"))
                  .finally(() => setBusy(""));
              }}
            >
              {busy === p.id
                ? "Processing…"
                : payMethod === "mpesa"
                  ? "Pay with M-Pesa"
                  : payMethod === "wallet"
                    ? "Pay with wallet"
                    : "Place order"}
            </button>
          </article>
        ))}
      </div>

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

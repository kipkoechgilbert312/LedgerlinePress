import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listInvoicePlansFn,
  subscribeInvoicePlanFn,
  myInvoicesFn,
  createFreelancerInvoiceFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/invoices/")({
  component: InvoicesPage,
});

function money(c: number) {
  return `${(c / 100).toLocaleString()} KES`;
}

function InvoicesPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [subUntil, setSubUntil] = useState("");
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [clientName, setClientName] = useState("");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");

  async function refresh() {
    try {
      const [p, mine] = await Promise.all([listInvoicePlansFn(), myInvoicesFn()]);
      setPlans(p.plans || []);
      setInvoices(mine.invoices || []);
      setSubUntil(mine.subscriptionUntil || "");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign in required");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const active = subUntil && new Date(subUntil) > new Date();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-2xl font-semibold">Freelancer invoices</h1>
      <p className="mt-1 text-sm text-mute">
        Create professional invoices for clients. Subscription required. Pay by M-Pesa or wallet.
      </p>

      {active ? (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm">
          Plan active until {String(subUntil).slice(0, 10)}
        </p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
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
          <div className="mt-4 grid gap-3">
            {plans.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-line p-4">
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-xs text-mute">{p.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{money(p.priceCents)}</p>
                  <button
                    type="button"
                    className="mt-1 rounded bg-claret px-3 py-1 text-sm text-white"
                    onClick={() =>
                      void subscribeInvoicePlanFn({
                        data: { planId: p.id, payMethod, phone },
                      })
                        .then((r) => {
                          setMsg(r.message);
                          void refresh();
                        })
                        .catch((e) => setErr(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {active ? (
        <section className="mt-8">
          <h2 className="font-semibold">New invoice</h2>
          <form
            className="mt-3 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              void createFreelancerInvoiceFn({
                data: {
                  clientName,
                  items: [
                    {
                      description: desc || "Services",
                      qty: 1,
                      unitCents: Math.round((Number(amount) || 0) * 100),
                    },
                  ],
                },
              })
                .then((r) => {
                  setMsg(`Created ${r.number}`);
                  setClientName("");
                  setDesc("");
                  setAmount("");
                  void refresh();
                })
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"));
            }}
          >
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Client name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Description"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Amount (KES)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
              Create invoice
            </button>
          </form>
          <ul className="mt-6 space-y-2 text-sm">
            {invoices.map((inv) => (
              <li key={inv.id} className="flex justify-between border-b border-line py-2">
                <span>
                  {inv.number} · {inv.clientName}
                </span>
                <span>
                  {money(inv.totalCents)} · {inv.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-8 text-xs text-mute">
        <Link to="/jobs" className="text-claret">
          Jobs
        </Link>{" "}
        ·{" "}
        <Link to="/classifieds" className="text-claret">
          Classifieds
        </Link>
      </p>
      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import {
  getHome,
  listPremiumNewsletterPlansFn,
  subscribeNewsletterTierFn,
  getFeatureTermsFn,
  subscribeFn,
} from "@/lib/news/api-functions";
import { useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/newsletter")({
  loader: async () => {
    const [home, plans, terms] = await Promise.all([
      getHome(),
      listPremiumNewsletterPlansFn(),
      getFeatureTermsFn({ data: { key: "newsletter" } }),
    ]);
    return { chrome: home.chrome, plans: plans.plans, terms: terms?.terms ?? null };
  },
  head: () => ({
    meta: [
      { title: "Newsletter · Ledgerline" },
      {
        name: "description",
        content: "Free tips and premium digests — daily brief, business, and sports.",
      },
    ],
  }),
  component: NewsletterPage,
});

function NewsletterPage() {
  const { chrome, plans, terms } = Route.useLoaderData();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState("");

  async function freeSub(e: React.FormEvent) {
    e.preventDefault();
    try {
      await subscribeFn({ data: { email, name: "", trap: "" } });
      setNote("Subscribed to free tips. Check your inbox.");
    } catch (err: any) {
      setNote(String(err?.message || err));
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <PageAd pageKey="newsletter" className="mb-4" />
        <h1 className="font-serif text-3xl text-claret">Newsletter</h1>
        <p className="mt-1 text-sm text-mute">
          Free tips plus premium digests: Daily Brief, Business, and Sports.
        </p>
        <p className="mt-2">
          <Link
            to="/how-it-works/$key"
            params={{ key: "newsletter" }}
            className="inline-flex items-center gap-1 rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret hover:bg-claret/10"
          >
            How it works →
          </Link>
        </p>
        {terms?.summary ? (
          <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute">
            {terms?.summary}
          </p>
        ) : null}

        <form
          onSubmit={freeSub}
          className="mt-6 flex flex-wrap gap-2 rounded-xl border border-line bg-card p-4"
        >
          <input
            className={inputClass + " min-w-[200px] flex-1"}
            type="email"
            required
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className={btnClass}>
            Get free tips
          </button>
        </form>
        {note ? <p className="mt-2 text-sm text-green-800">{note}</p> : null}

        <h2 className="mt-10 font-serif text-xl text-ink">Premium digests</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <select
            className="rounded border border-line px-2 py-1.5"
            value={payMethod}
            onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
          >
            <option value="mpesa">Pay with M-Pesa</option>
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

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {(plans || []).map((p: any) => {
            const price = p.priceCents ?? p.price_cents ?? 0;
            const days = p.periodDays ?? p.period_days ?? 30;
            const tier = p.tier || "general";
            return (
              <div key={p.id} className="flex flex-col rounded-xl border border-line bg-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-claret">
                  {tier} · {p.cadence || "weekly"}
                </p>
                <h3 className="mt-1 font-semibold">{p.name}</h3>
                <p className="mt-1 flex-1 text-sm text-mute">{p.description}</p>
                <p className="mt-3 font-serif text-xl text-claret">
                  {price > 0 ? `KSh ${(price / 100).toLocaleString()}` : "Free"}
                  {price > 0 && days > 0 ? (
                    <span className="text-sm text-mute"> / {days}d</span>
                  ) : null}
                </p>
                {price > 0 ? (
                  <button
                    type="button"
                    disabled={!!busy}
                    className="mt-3 rounded-lg bg-claret py-2 text-sm font-semibold text-white disabled:opacity-50"
                    onClick={() => {
                      setBusy(p.id);
                      void subscribeNewsletterTierFn({
                        data: { planId: p.id, payMethod, phone },
                      })
                        .then((r) => setNote(r.message))
                        .catch((e: any) => setNote(String(e?.message || e)))
                        .finally(() => setBusy(""));
                    }}
                  >
                    {busy === p.id ? "Processing…" : "Subscribe"}
                  </button>
                ) : (
                  <p className="mt-2 text-xs text-mute">Included with free list above.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SiteFrame>
  );
}

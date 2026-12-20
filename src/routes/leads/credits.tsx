import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { buyLeadCreditsFn, listDailyRevenueSettingsFn } from "@/lib/news/daily-revenue-function";
import { myLeadCreditsFn } from "@/lib/news/lead-credits-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/leads/credits")({
  loader: async () => {
    const home = await getHome();
    const settings = await listDailyRevenueSettingsFn().catch(() => ({ settings: [] }));
    return { chrome: home.chrome, cfg: (settings.settings || []).find((s: any) => s.feature_key === "lead_credits") };
  },
  head: () => ({ meta: [{ title: "Lead credits · Ledgerline" }] }),
  component: LeadCreditsPage,
});

function LeadCreditsPage() {
  const { chrome, cfg } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [balance, setBalance] = useState(0);
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) void myLeadCreditsFn().then((r) => setBalance(r.balance)).catch(() => undefined);
  }, [user]);

  async function buy(packIndex: number) {
    try {
      const res = await buyLeadCreditsFn({ data: { packIndex } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg(`Pay for ${res.credits} credits.`);
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  let packs: any[] = [{ n: 10, price_cents: 15000 }, { n: 50, price_cents: 60000 }];
  try {
    const extra = typeof cfg?.extra === "string" ? JSON.parse(cfg.extra) : cfg?.extra;
    if (extra?.pack_sizes?.length) packs = extra.pack_sizes;
  } catch { /* */ }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-3 py-8">
        <h1 className="font-serif text-3xl">Lead credits</h1>
        <p className="mt-2 text-sm text-mute">Each form lead from your articles costs 1 credit.</p>
        {user ? <p className="mt-3 text-sm">Balance: <strong>{balance}</strong> credits</p> : (
          <p className="mt-3 text-sm"><Link to="/join" className="underline text-teal-800">Sign in</Link></p>
        )}
        <div className="mt-6 space-y-2">
          {packs.map((p, i) => (
            <button key={i} type="button" className={btnClass + " w-full"} disabled={!user || cfg?.enabled === false} onClick={() => void buy(i)}>
              {p.n} credits — KSh {(p.price_cents / 100).toLocaleString()}
            </button>
          ))}
        </div>
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="lead_credits" amountCents={amount} refId={orderId} description="Lead credits" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/home-function";
import { subscribeNewsAlertsFn, listDailyRevenueSettingsFn } from "@/lib/news/daily-revenue-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/alerts")({
  loader: async () => {
    const [home, settings] = await Promise.all([
      getHome(),
      listDailyRevenueSettingsFn().catch(() => ({ settings: [] })),
    ]);
    return { chrome: home.chrome, cfg: (settings.settings || []).find((s: any) => s.feature_key === "news_alerts") };
  },
  head: () => ({ meta: [{ title: "News alerts · Ledgerline" }] }),
  component: AlertsPage,
});

function AlertsPage() {
  const { chrome, cfg } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<"sms" | "whatsapp">("sms");
  const [planId, setPlanId] = useState("weekly");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in first."); return; }
    try {
      const res = await subscribeNewsAlertsFn({ data: { channel, phone, planId } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Complete M-Pesa payment to activate alerts.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-3 py-8">
        <h1 className="font-serif text-3xl">News alerts</h1>
        <p className="mt-2 text-sm text-mute">Breaking news to SMS or WhatsApp. Cancel anytime at period end.</p>
        {cfg && cfg.enabled === false ? (
          <p className="mt-4 text-sm text-amber-800">Alerts are disabled by LedgerlinePress.</p>
        ) : !user ? (
          <p className="mt-4 text-sm"><Link to="/join" className="underline text-teal-800">Sign in</Link> to subscribe.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <select className={inputClass + " w-full"} value={channel} onChange={(e) => setChannel(e.target.value as any)}>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
            <input className={inputClass + " w-full"} required placeholder="07… phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <select className={inputClass + " w-full"} value={planId} onChange={(e) => setPlanId(e.target.value)}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <button type="submit" className={btnClass}>Subscribe &amp; pay</button>
          </form>
        )}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="news_alerts" amountCents={amount} refId={orderId} description="News alerts plan" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

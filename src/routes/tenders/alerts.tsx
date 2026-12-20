import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { startTenderAlertsFn } from "@/lib/news/revenue-all-complete-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/tenders/alerts")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Tender alerts · Ledgerline" }] }),
  component: TenderAlertsPage,
});

function TenderAlertsPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [categories, setCat] = useState("");
  const [planId, setPlan] = useState("monthly");
  const [channel, setChannel] = useState("email");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in first"); return; }
    try {
      const r = await startTenderAlertsFn({ data: { email, phone, categories, planId, channel, autoRenew: true } });
      setOrderId(r.orderId);
      setAmount(r.amountCents);
      setMsg("Complete payment to activate tender alerts.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-3 py-8">
        <h1 className="font-serif text-3xl">Tender & RFP alerts</h1>
        <p className="mt-2 text-sm text-mute">B2B digests of matching tenders by email, SMS, or WhatsApp.</p>
        <form onSubmit={buy} className="mt-6 space-y-3">
          <input className={inputClass} placeholder="Work email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={inputClass} placeholder="Phone (for SMS/WhatsApp)" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className={inputClass} placeholder="Categories (e.g. construction, ICT)" value={categories} onChange={(e) => setCat(e.target.value)} />
          <select className={inputClass} value={planId} onChange={(e) => setPlan(e.target.value)}>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly (save)</option>
          </select>
          <select className={inputClass} value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
          <button type="submit" className={btnClass + " w-full"}>Continue to payment</button>
        </form>
        {!user ? <p className="mt-3 text-sm"><Link to="/join" className="underline">Sign in</Link></p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="tender_alerts" amountCents={amount} refId={orderId} description="Tender alerts" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

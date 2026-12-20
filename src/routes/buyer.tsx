import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  requestBuyerPortalFn,
  buyerListOrdersFn,
  buyerSetNotifyFn,
  buyerOptInEarnFn,
} from "@/lib/news/self-serve-revenue-function";
import { SiteFrame } from "@/components/site-frame";
import { PayoutDetailsForm } from "@/components/payout-details-form";
import { btnClass, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/buyer")({
  component: BuyerPage,
});

function BuyerPage() {
  const { user } = useCurrentUserState();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [earnPrompt, setEarnPrompt] = useState(true);

  async function loadOrders() {
    try {
      const r = await buyerListOrdersFn({ data: { email, code: code || undefined } });
      setOrders(r.items || []);
      setMsg("");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
        <h1 className="font-serif text-2xl">Buyer dashboard</h1>
        <p className="text-sm text-mute">
          Monitor paid services, performance, and emails. Request a login code if you paid as a guest.
        </p>
        <div className="flex flex-wrap gap-2">
          <input className={inputClass} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={inputClass} placeholder="Portal code" value={code} onChange={(e) => setCode(e.target.value)} />
          <button type="button" className={btnClass} onClick={() => void requestBuyerPortalFn({ data: { email } }).then((r) => setMsg(r.message || ''))}>
            Email me access
          </button>
          <button type="button" className={btnClass} onClick={() => void loadOrders()}>
            Load orders
          </button>
        </div>
        {msg ? <p className="text-sm">{msg}</p> : null}

        {earnPrompt && user ? (
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm">
            <p className="font-medium">Do you want to earn money you can withdraw?</p>
            <p className="text-xs text-mute mt-1">Reading, sharing, referrals and more can credit your balance when enabled.</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className={btnClass}
                onClick={() =>
                  void buyerOptInEarnFn({ data: { yes: true } }).then(() => {
                    setEarnPrompt(false);
                    setMsg("Earning enabled. Set payout details below.");
                  })
                }
              >
                Yes, enable earning
              </button>
              <button type="button" className="text-xs underline" onClick={() => setEarnPrompt(false)}>
                Not now
              </button>
            </div>
          </div>
        ) : null}

        <ul className="space-y-2 text-sm">
          {orders.map((o) => (
            <li key={o.id} className="border border-line rounded-lg p-3">
              <p className="font-medium">{o.product_key}</p>
              <p className="text-xs text-mute">
                {o.status} · {(o.amount_cents / 100).toFixed(0)} KES · {o.ends_at ? `until ${o.ends_at}` : "no expiry"}
              </p>
              <p className="text-xs mt-1">Performance: {JSON.stringify(o.performance_json || {})}</p>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            className="underline"
            onClick={() => void buyerSetNotifyFn({ data: { email, unsubscribeAll: true } }).then((r) => setMsg(r.message || ''))}
          >
            Unsubscribe all emails
          </button>
        </div>

        {user ? (
          <div>
            <h2 className="font-semibold text-sm mb-2">Payout details</h2>
            <PayoutDetailsForm />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

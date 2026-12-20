import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { startApiLicenseFn } from "@/lib/news/revenue-all-complete-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/api-access")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "API access · Ledgerline" }] }),
  component: ApiAccessPage,
});

function ApiAccessPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [orgName, setOrg] = useState("");
  const [tier, setTier] = useState("starter");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in first"); return; }
    try {
      const r = await startApiLicenseFn({ data: { orgName, tier } });
      setOrderId(r.orderId);
      setAmount(r.amountCents);
      setMsg("Complete payment. API key is issued after confirmation.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-3 py-8">
        <h1 className="font-serif text-3xl">API / white-label feed</h1>
        <p className="mt-2 text-sm text-mute">License our news API for your app or site. Monthly billing.</p>
        <form onSubmit={buy} className="mt-6 space-y-3">
          <input className={inputClass} placeholder="Organisation name" value={orgName} onChange={(e) => setOrg(e.target.value)} required />
          <select className={inputClass} value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="starter">Starter — 1,000 req/day</option>
            <option value="pro">Pro — 10,000 req/day</option>
            <option value="enterprise">Enterprise — 100,000 req/day</option>
          </select>
          <button type="submit" className={btnClass + " w-full"}>Continue to payment</button>
        </form>
        {!user ? <p className="mt-3 text-sm"><Link to="/join" className="underline">Sign in</Link></p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="api_license" amountCents={amount} refId={orderId} description="API license" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

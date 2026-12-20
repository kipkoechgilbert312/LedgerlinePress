import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { subscribeSavedSearchFn } from "@/lib/news/phase2-completion-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/alerts/search")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Search alerts · Ledgerline" }] }),
  component: SearchAlertsPage,
});

function SearchAlertsPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [query, setQuery] = useState("");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function sub(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in"); return; }
    try {
      const res = await subscribeSavedSearchFn({ data: { query } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Pay to activate 7-day search alerts.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-md px-3 py-8">
        <h1 className="font-serif text-2xl">Saved search alerts</h1>
        <p className="mt-1 text-sm text-mute">Get notified when new content matches your query.</p>
        <form onSubmit={sub} className="mt-4 space-y-2">
          <input className={inputClass + " w-full"} required placeholder="e.g. Nakuru tenders" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit" className={btnClass}>Subscribe (7 days)</button>
        </form>
        {!user ? <p className="mt-2 text-sm"><Link to="/join" className="underline">Sign in</Link></p> : null}
        {msg ? <p className="mt-2 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-3">
            <PaymentOptionsPanel featureKey="saved_search_alerts" amountCents={amount} refId={orderId} description="Search alerts" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

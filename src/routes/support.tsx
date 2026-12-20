import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { startAuthorMembershipFn } from "@/lib/news/revenue-all-complete-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/support")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Support a writer · Ledgerline" }] }),
  component: SupportPage,
});

function SupportPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [authorId, setAuthorId] = useState("");
  const [amountKes, setAmountKes] = useState("500");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in first"); return; }
    try {
      const cents = Math.round(Number(amountKes) * 100);
      const r = await startAuthorMembershipFn({ data: { authorId, amountCents: cents, autoRenew: true } });
      setOrderId(r.orderId);
      setAmount(r.amountCents);
      setMsg("Complete payment to start a monthly membership for this writer.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-3 py-8">
        <h1 className="font-serif text-3xl">Support a writer</h1>
        <p className="mt-2 text-sm text-mute">Monthly membership — writers earn most of each payment; platform takes a small fee.</p>
        <form onSubmit={buy} className="mt-6 space-y-3">
          <input className={inputClass} placeholder="Author user id or handle id" value={authorId} onChange={(e) => setAuthorId(e.target.value)} required />
          <input className={inputClass} type="number" min={20} placeholder="Monthly amount (KES)" value={amountKes} onChange={(e) => setAmountKes(e.target.value)} />
          <button type="submit" className={btnClass + " w-full"}>Continue to payment</button>
        </form>
        {!user ? <p className="mt-3 text-sm"><Link to="/join" className="underline">Sign in</Link></p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="author_membership" amountCents={amount} refId={orderId} description="Author membership" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

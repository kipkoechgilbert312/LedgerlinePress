import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { startHomepageTakeoverFn } from "@/lib/news/revenue-all-complete-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/advertise/takeover")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Homepage takeover · Ledgerline" }] }),
  component: TakeoverPage,
});

function TakeoverPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [brandName, setBrand] = useState("");
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [ctaUrl, setCta] = useState("");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in first"); return; }
    try {
      const r = await startHomepageTakeoverFn({
        data: { brandName, headline, body, ctaUrl },
      });
      setOrderId(r.orderId);
      setAmount(r.amountCents);
      setMsg("Complete payment to book your 24h homepage takeover.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-3 py-8">
        <h1 className="font-serif text-3xl">Homepage daily takeover</h1>
        <p className="mt-2 text-sm text-mute">Exclusive top placement on the homepage / For You for 24 hours.</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input className={inputClass} placeholder="Brand name" value={brandName} onChange={(e) => setBrand(e.target.value)} required />
          <input className={inputClass} placeholder="Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} required />
          <textarea className={areaClass} rows={3} placeholder="Short body" value={body} onChange={(e) => setBody(e.target.value)} />
          <input className={inputClass} placeholder="CTA URL" value={ctaUrl} onChange={(e) => setCta(e.target.value)} />
          <button type="submit" className={btnClass + " w-full"}>Continue to payment</button>
        </form>
        {!user ? <p className="mt-3 text-sm"><Link to="/register/advertiser" className="underline">Sign in</Link></p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="homepage_takeover" amountCents={amount} refId={orderId} description="Homepage takeover" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

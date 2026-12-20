import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { startNewsletterSponsorFn } from "@/lib/news/revenue-all-complete-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/newsletter/sponsor")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Sponsor the newsletter · Ledgerline" }] }),
  component: SponsorPage,
});

function SponsorPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [brandName, setBrand] = useState("");
  const [blurb, setBlurb] = useState("");
  const [ctaUrl, setCta] = useState("");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in first"); return; }
    try {
      const r = await startNewsletterSponsorFn({ data: { brandName, blurb, ctaUrl } });
      setOrderId(r.orderId);
      setAmount(r.amountCents);
      setMsg("Complete payment. LedgerlinePress confirms the issue slot.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-3 py-8">
        <h1 className="font-serif text-3xl">Sponsor the newsletter</h1>
        <p className="mt-2 text-sm text-mute">One fixed sponsor slot per issue — high attention, predictable weekly revenue.</p>
        <form onSubmit={buy} className="mt-6 space-y-3">
          <input className={inputClass} placeholder="Brand name" value={brandName} onChange={(e) => setBrand(e.target.value)} required />
          <textarea className={areaClass} rows={3} placeholder="Short sponsor blurb" value={blurb} onChange={(e) => setBlurb(e.target.value)} />
          <input className={inputClass} placeholder="CTA URL" value={ctaUrl} onChange={(e) => setCta(e.target.value)} />
          <button type="submit" className={btnClass + " w-full"}>Continue to payment</button>
        </form>
        {!user ? <p className="mt-3 text-sm"><Link to="/join" className="underline">Sign in</Link></p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="newsletter_sponsor" amountCents={amount} refId={orderId} description="Newsletter sponsorship" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

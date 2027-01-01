import { useMemo, useState } from "react";
import { AdPayBox, AdPaymentHistory } from "@/components/ad-pay-box";
import { AdInvoices } from "@/components/ad-invoices";
import { AdRefunds } from "@/components/ad-refunds";
import { AdvertiserCampaigns } from "@/components/finance-operations";
import { AdSafeSection } from "@/components/ad-safe-section";
import { inputClass } from "@/components/ui";
import { money } from "@/components/ad-dashboard";
import { adStage, adPlacements } from "@/lib/news/ad-lifecycle";

/** Billing: what is paid, what is due, plus payment history, invoices and refunds. */
export function AdBillingPanel({ ads, onChanged }: { ads: any[]; onChanged: () => Promise<void> | void }) {
  const [filter, setFilter] = useState("all");

  const paid = ads.filter((a) => a.paid).reduce((n, a) => n + Number(a.price_cents || 0), 0);
  const due = ads.filter((a) => a.status === "awaiting_payment" && !a.paid).reduce((n, a) => n + Number(a.price_cents || 0), 0);
  const review = ads.filter((a) => a.status === "pending" && !a.paid).reduce((n, a) => n + Number(a.price_cents || 0), 0);

  const rows = useMemo(() => {
    return ads.filter((a) => {
      if (filter === "paid") return Boolean(a.paid);
      if (filter === "awaiting") return a.status === "awaiting_payment" && !a.paid;
      if (filter === "review") return a.status === "pending" && !a.paid;
      return Number(a.price_cents || 0) > 0 || Boolean(a.paid);
    });
  }, [ads, filter]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-card p-4"><p className="text-xs text-mute">Paid</p><p className="mt-1 font-serif text-2xl text-ink">{money(paid)}</p></div>
        <div className="rounded-xl border border-line bg-card p-4"><p className="text-xs text-mute">Due now</p><p className="mt-1 font-serif text-2xl text-claret">{money(due)}</p></div>
        <div className="rounded-xl border border-line bg-card p-4"><p className="text-xs text-mute">Awaiting approval</p><p className="mt-1 font-serif text-2xl text-ink">{money(review)}</p></div>
      </div>

      <section className="space-y-3 rounded-xl border border-line bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-ink">Campaign payments</h2>
          <select aria-label="Payment filter" className={inputClass + " h-9 w-auto text-sm"} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All priced campaigns</option>
            <option value="awaiting">Due now</option>
            <option value="paid">Paid</option>
            <option value="review">Awaiting approval</option>
          </select>
        </div>
        {!rows.length ? <p className="text-sm text-mute">No campaigns match this filter.</p> : null}
        {rows.map((a) => (
          <div key={a.id} className="space-y-2 border-t border-line pt-3 text-sm">
            <p>
              <strong className="text-ink">{a.title}</strong> · {adPlacements(a.placements).join(", ") || "placement not chosen"} · {money(a.price_cents)} ·{" "}
              <span className="text-mute">{a.paid ? "Paid" : adStage(a.status).label}</span>
            </p>
            {a.status === "awaiting_payment" && !a.paid ? <AdPayBox ad={a} onDone={async () => { await onChanged(); }} /> : null}
          </div>
        ))}
      </section>

      <AdSafeSection><AdPaymentHistory /></AdSafeSection>
      <AdSafeSection><AdInvoices /></AdSafeSection>
      <AdSafeSection><AdRefunds /></AdSafeSection>
      <AdSafeSection><AdvertiserCampaigns /></AdSafeSection>
    </div>
  );
}

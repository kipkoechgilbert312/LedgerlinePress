import { useMemo, useState } from "react";
import { AdPayBox, AdPaymentHistory } from "@/components/ad-pay-box";
import { AdInvoices } from "@/components/ad-invoices";
import { AdRefunds } from "@/components/ad-refunds";
import { AdvertiserCampaigns } from "@/components/finance-operations";
import { AdSafeSection } from "@/components/ad-safe-section";
import { Kpis, Panel, money } from "@/components/ad-dashboard";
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
    <div className="adv-stack">
      <Kpis
        items={[
          { label: "Paid", value: money(paid), icon: "money" },
          { label: "Due now", value: money(due), icon: "billing" },
          { label: "Awaiting approval", value: money(review), icon: "overview" },
        ]}
      />

      <Panel
        title="Campaign payments"
        action={
          <div className="adv-field is-fixed">
            <select aria-label="Payment filter" className="adv-input" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All priced campaigns</option>
              <option value="awaiting">Due now</option>
              <option value="paid">Paid</option>
              <option value="review">Awaiting approval</option>
            </select>
          </div>
        }
      >
        {!rows.length ? <p className="adv-muted">No campaigns match this filter.</p> : null}
        <div className="adv-stack" style={{ gap: 12 }}>
          {rows.map((a) => (
            <div key={a.id} className="adv-campaign">
              <div className="adv-campaign-head">
                <div className="adv-min">
                  <p className="adv-campaign-name">{a.title}</p>
                  <p className="adv-meta">{adPlacements(a.placements).join(", ") || "placement not chosen"}</p>
                </div>
                <div className="adv-row">
                  <span className="adv-badge">{money(a.price_cents)}</span>
                  <span className={`adv-badge ${a.paid ? "adv-badge-live" : "adv-badge-warn"}`}>{a.paid ? "Paid" : adStage(a.status).label}</span>
                </div>
              </div>
              {a.status === "awaiting_payment" && !a.paid ? (
                <div className="adv-scroll">
                  <AdPayBox ad={a} onDone={async () => { await onChanged(); }} />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Panel>

      <AdSafeSection><Panel title="Payment history"><div className="adv-scroll"><AdPaymentHistory /></div></Panel></AdSafeSection>
      <AdSafeSection><Panel title="Invoices and receipts"><div className="adv-scroll"><AdInvoices /></div></Panel></AdSafeSection>
      <AdSafeSection><Panel title="Refunds"><div className="adv-scroll"><AdRefunds /></div></Panel></AdSafeSection>
      <AdSafeSection><Panel title="Prepaid campaigns"><div className="adv-scroll"><AdvertiserCampaigns /></div></Panel></AdSafeSection>
    </div>
  );
}

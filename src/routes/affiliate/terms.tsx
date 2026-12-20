import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/affiliate/terms")({
  head: () => ({
    meta: [{ title: "Affiliate programme terms · LedgerlinePress" }],
  }),
  component: () => (
    <SiteFrame>
      <div className="mx-auto max-w-2xl px-4 py-10 prose prose-sm">
        <h1>Affiliate programme terms</h1>
        <p>
          These terms govern participation in the LedgerlinePress Affiliate & Referral Network.
          By applying you agree to them.
        </p>
        <h2>Eligibility</h2>
        <p>Applications are subject to administrator approval. Self-referrals are prohibited.</p>
        <h2>Attribution</h2>
        <p>
          Default model is first-touch for each account within the configured window (default 30
          days). Only accounts created within the recent-account window may be attributed.
        </p>
        <h2>Commissions</h2>
        <p>
          Clicks never create earnings. Commissions are calculated from server-verified events
          using administrator-configured rules (fixed or percentage). Pending commissions are not
          withdrawable until the hold period ends and status becomes available.
        </p>
        <h2>Prohibited conduct</h2>
        <p>
          Cookie stuffing, spam, fake accounts, bot traffic, misleading claims and unauthorized
          brand use are forbidden and may result in suspension and commission reversal.
        </p>
        <h2>Disclosures</h2>
        <p>Affiliates must disclose that they may earn a commission when promoting LedgerlinePress.</p>
        <h2>Payouts</h2>
        <p>
          Withdrawals require a minimum balance. Payment is processed according to the configured
          provider (manual M-Pesa reference, Daraja API keys, PayPal, or bank instructions) set by
          administrators.
        </p>
        <p>
          <Link to="/affiliate">← Programme home</Link>
        </p>
      </div>
    </SiteFrame>
  ),
});

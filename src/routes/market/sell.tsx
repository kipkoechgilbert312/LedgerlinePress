import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/market/sell")({
  component: SellIntro,
});

function SellIntro() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <Link to="/market" className="text-sm text-claret">
        ← Market
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Sell on Market</h1>
      <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-relaxed">
        <li>
          <strong>Register & verify</strong> — submit ID/business proof from the seller dashboard.
        </li>
        <li>
          <strong>Choose a plan</strong> — weekly, monthly, or pro (M-Pesa or wallet).
        </li>
        <li>
          <strong>Set payout details</strong> — sales net to your wallet after platform fee.
        </li>
        <li>
          <strong>List real products</strong> — photos, category, price, location.
        </li>
        <li>
          <strong>Optional deals</strong> — pay for coupon placement; we take a cut on redemptions.
        </li>
      </ol>
      <Link
        to="/market/dashboard"
        className="mt-8 inline-block rounded-full bg-claret px-5 py-2.5 text-sm font-semibold text-white"
      >
        Open seller dashboard →
      </Link>
    </main>
  );
}

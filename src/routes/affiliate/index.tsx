import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthModalTrigger } from "@/components/auth-modal";

export const Route = createFileRoute("/affiliate/")({
  head: () => ({
    meta: [
      { title: "Affiliate Programme · LedgerlinePress" },
      {
        name: "description",
        content:
          "Earn commissions by referring readers, job seekers, event organizers and more to LedgerlinePress.",
      },
    ],
  }),
  component: AffiliateLanding,
});

function AffiliateLanding() {
  const { user } = useCurrentUserState();

  return (
    <SiteFrame>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="font-serif text-3xl text-ink">Affiliate & Referral Network</h1>
        <p className="mt-2 text-mute">
          Share unique referral links. Earn administrator-configured commissions when referred
          visitors complete eligible activities — registrations, premium subscriptions, job
          listings, event tickets and qualifying news readership.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-ink">
          <li>• Unique shareable links and campaign codes</li>
          <li>• First-touch attribution with configurable window</li>
          <li>• Transparent commission ledger and withdrawals</li>
          <li>• No commission on clicks alone</li>
          <li>• Self-referrals blocked</li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          {user ? (
            <>
              <Link to="/affiliate/dashboard" className={btnClass + " bg-claret text-white no-underline"}>
                Affiliate dashboard
              </Link>
              <Link to="/affiliate/register" className={btnClass + " no-underline"}>
                Apply / manage application
              </Link>
            </>
          ) : (
            <>
              <Link to="/login/affiliate" className={btnClass + " bg-claret text-white"}>
                Sign in to apply
              </Link>
              <Link to="/affiliate/terms" className={btnClass + " no-underline"}>
                Programme terms
              </Link>
            </>
          )}
        </div>
        <p className="mt-8 text-xs text-mute">
          Clicks are tracked but never create earnings. Commissions are pending until validation
          and the configured hold period end. Affiliates must disclose that they may earn a
          commission.
        </p>
      </div>
    </SiteFrame>
  );
}

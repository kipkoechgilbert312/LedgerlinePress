import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { startPremiumCheckoutFn } from "@/lib/news/phase2-completion-function";
import { premiumSettingsFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/premium")({
  loader: async () => {
    const home = await getHome();
    let settings = {
      enabled: true,
      dayCents: 5000,
      weekCents: 25000,
      monthCents: 80000,
      annualCents: 800000,
      currency: "KES",
    };
    try {
      settings = await premiumSettingsFn();
    } catch {
      /* public page — settings may require auth on some builds; use defaults */
    }
    return { chrome: home.chrome, settings };
  },
  head: () => ({ meta: [{ title: "Premium · Ledgerline" }] }),
  component: PremiumPage,
});

function formatMoney(cents: number, currency: string) {
  const amount = (cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return `${currency} ${amount}`;
}

function PremiumPage() {
  const { chrome, settings } = Route.useLoaderData() as {
    chrome: any;
    settings: {
      enabled: boolean;
      dayCents: number;
      weekCents: number;
      monthCents: number;
      annualCents: number;
      currency: string;
    };
  };
  const { user } = useCurrentUserState();
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const plans = [
    { id: "day", label: "1 day", cents: settings.dayCents, blurb: "Unlock all premium stories for 24 hours." },
    { id: "week", label: "1 week", cents: settings.weekCents, blurb: "A full week of ad-light premium reading." },
    { id: "month", label: "1 month", cents: settings.monthCents, blurb: "Best for regular readers." },
    { id: "annual", label: "1 year", cents: settings.annualCents, blurb: "Best value — full year access." },
  ];

  async function buy(planId: string) {
    if (!user) {
      setMsg("Sign in first to purchase Premium.");
      return;
    }
    if (!settings.enabled) {
      setMsg("Premium is currently disabled by LedgerlinePress.");
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const res = await startPremiumCheckoutFn({ data: { planId } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setSelectedPlan(planId);
      setMsg("Complete payment below to activate Premium. Access unlocks automatically after a successful M-Pesa payment.");
    } catch (e: any) {
      setMsg(e?.message || "Failed to start checkout");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-3 py-8">
        <h1 className="font-serif text-3xl">Premium</h1>
        <p className="mt-2 text-sm text-mute">
          Ad-light reading and full access to premium-marked stories. Pay once — access starts immediately after confirmed payment.
        </p>

        {!settings.enabled ? (
          <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Premium subscriptions are temporarily disabled.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {plans.map((p) => (
              <div
                key={p.id}
                className={`rounded-xl border p-4 ${selectedPlan === p.id ? "border-teal-600 ring-1 ring-teal-600" : "border-line"}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium">{p.label}</p>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatMoney(p.cents, settings.currency)}
                  </p>
                </div>
                <p className="mt-1 text-xs text-mute">{p.blurb}</p>
                <button
                  type="button"
                  className={btnClass + " mt-3 w-full"}
                  disabled={busy}
                  onClick={() => void buy(p.id)}
                >
                  {busy && selectedPlan === p.id ? "Starting…" : "Continue"}
                </button>
              </div>
            ))}
          </div>
        )}

        {!user ? (
          <p className="mt-4 text-sm">
            <Link to="/join" className="underline text-teal-800">
              Sign in or create an account
            </Link>{" "}
            to purchase Premium.
          </p>
        ) : null}

        {msg ? <p className="mt-3 text-sm text-teal-900">{msg}</p> : null}

        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel
              featureKey="premium"
              amountCents={amount}
              refId={orderId}
              description={`Premium ${selectedPlan || "plan"}`}
            />
          </div>
        ) : null}

        <ul className="mt-8 space-y-1 text-xs text-mute list-disc pl-4">
          <li>M-Pesa STK usually unlocks access automatically within seconds.</li>
          <li>Other methods (PayPal, bank, etc.) unlock after admin verification.</li>
          <li>Your membership is tied to this account — sign in on any device to read premium stories.</li>
        </ul>
      </div>
    </SiteFrame>
  );
}

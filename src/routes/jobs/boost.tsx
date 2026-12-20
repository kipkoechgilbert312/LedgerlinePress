import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { purchaseJobseekerBoostFn, listDailyRevenueSettingsFn } from "@/lib/news/daily-revenue-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/jobs/boost")({
  loader: async () => {
    const [home, settings] = await Promise.all([getHome(), listDailyRevenueSettingsFn().catch(() => ({ settings: [] }))]);
    return { chrome: home.chrome, cfg: (settings.settings || []).find((s: any) => s.feature_key === "jobseeker_boost") };
  },
  head: () => ({ meta: [{ title: "Boost my profile · Ledgerline Jobs" }] }),
  component: BoostPage,
});

function BoostPage() {
  const { chrome, cfg } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy(days: number) {
    try {
      const res = await purchaseJobseekerBoostFn({ data: { days } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Pay to activate profile boost.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-3 py-8">
        <h1 className="font-serif text-3xl">Jobseeker visibility boost</h1>
        <p className="mt-2 text-sm text-mute">Rank higher when employers review applicants.</p>
        {!user ? (
          <p className="mt-4 text-sm"><Link to="/join" className="underline text-teal-800">Sign in</Link></p>
        ) : (
          <div className="mt-6 flex flex-wrap gap-2">
            {[7, 14, 30].map((d) => (
              <button key={d} type="button" className={btnClass} disabled={cfg?.enabled === false} onClick={() => void buy(d)}>
                {d} days
              </button>
            ))}
          </div>
        )}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="jobseeker_boost" amountCents={amount} refId={orderId} description="Jobseeker boost" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

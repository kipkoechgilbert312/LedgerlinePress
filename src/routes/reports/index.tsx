import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { listDataReportsFn, startDataReportPurchaseFn } from "@/lib/news/data-reports-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/reports/")({
  loader: async () => {
    const home = await getHome();
    const products = await listDataReportsFn().catch(() => []);
    return { chrome: home.chrome, products };
  },
  head: () => ({ meta: [{ title: "Data reports · Ledgerline" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const { chrome, products } = Route.useLoaderData() as any;
  const { user } = useCurrentUserState();
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy(productId: string) {
    if (!user) { setMsg("Sign in first"); return; }
    try {
      const r = await startDataReportPurchaseFn({ data: { productId } });
      setOrderId(r.orderId);
      setAmount(r.amountCents);
      setMsg("Complete payment to unlock download.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-8">
        <h1 className="font-serif text-3xl">Data reports</h1>
        <p className="mt-2 text-sm text-mute">Weekly market and sports intelligence as paid PDFs.</p>
        <div className="mt-6 space-y-3">
          {(products || []).map((p: any) => (
            <div key={p.id} className="rounded-xl border border-line p-4 flex justify-between gap-3 items-start">
              <div>
                <p className="font-medium text-sm">{p.title}</p>
                <p className="text-xs text-mute mt-1">{p.summary}</p>
                <p className="text-xs mt-2 tabular-nums">KES {(Number(p.price_cents) / 100).toLocaleString()}</p>
              </div>
              <button type="button" className={btnClass} onClick={() => void buy(p.id)}>Buy</button>
            </div>
          ))}
          {!(products || []).length ? <p className="text-sm text-mute">No reports published yet.</p> : null}
        </div>
        {!user ? <p className="mt-4 text-sm"><Link to="/join" className="underline">Sign in</Link> to purchase.</p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="data_reports" amountCents={amount} refId={orderId} description="Data report" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}

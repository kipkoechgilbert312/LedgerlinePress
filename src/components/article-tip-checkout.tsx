import { useState } from "react";
import { startTipCheckoutFn } from "@/lib/news/phase2-completion.server";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export function ArticleTipCheckout({
  articleSlug,
  authorUserId,
}: {
  articleSlug: string;
  authorUserId?: string;
}) {
  const { user } = useCurrentUserState();
  const [kes, setKes] = useState("50");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function tip() {
    if (!user) { setMsg("Sign in to tip"); return; }
    const cents = Math.round(parseFloat(kes || "0") * 100);
    try {
      const res = await startTipCheckoutFn({
        data: { articleSlug, authorUserId, amountCents: cents },
      });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Complete payment to send tip.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <div className="rounded-lg border border-line p-3">
      <p className="text-sm font-medium">Tip the author</p>
      <div className="mt-2 flex gap-2">
        <input className={inputClass + " w-24"} value={kes} onChange={(e) => setKes(e.target.value)} type="number" min={1} />
        <button type="button" className={btnClass + " text-sm"} onClick={() => void tip()}>Tip KSh</button>
      </div>
      {msg ? <p className="mt-1 text-xs">{msg}</p> : null}
      {orderId && amount > 0 ? (
        <div className="mt-2">
          <PaymentOptionsPanel featureKey="tips" amountCents={amount} refId={orderId} description="Article tip" />
        </div>
      ) : null}
    </div>
  );
}

import { useState } from "react";
import { bumpClassifiedFn } from "@/lib/news/daily-revenue-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export function ClassifiedBumpButton({ listingId }: { listingId: string }) {
  const { user } = useCurrentUserState();
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function bump(autoRenew: boolean) {
    if (!user) { setMsg("Sign in required"); return; }
    try {
      const res = await bumpClassifiedFn({ data: { listingId, autoRenew } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg(res.message);
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <div className="rounded-lg border border-line p-3 text-sm">
      <p className="font-medium">Bump listing</p>
      <p className="text-xs text-mute">Push to top for 24 hours.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={btnClass + " text-xs"} onClick={() => void bump(false)}>Bump once</button>
        <button type="button" className={btnClass + " text-xs"} onClick={() => void bump(true)}>Bump + auto-renew</button>
      </div>
      {msg ? <p className="mt-2 text-xs">{msg}</p> : null}
      {orderId && amount > 0 ? (
        <div className="mt-2">
          <PaymentOptionsPanel featureKey="classified_bump" amountCents={amount} refId={orderId} description="Classified bump" />
        </div>
      ) : null}
    </div>
  );
}

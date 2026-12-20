import { useState } from "react";
import { startNewsletterCheckoutFn } from "@/lib/news/phase2-completion.server";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export function NewsletterCheckoutPanel() {
  const { user } = useCurrentUserState();
  const [email, setEmail] = useState("");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function sub(planId: string) {
    if (!user) { setMsg("Sign in"); return; }
    try {
      const res = await startNewsletterCheckoutFn({ data: { planId, email } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Complete payment.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <div className="rounded-lg border border-line p-3 space-y-2">
      <p className="text-sm font-medium">Paid newsletter</p>
      <input className={inputClass + " w-full"} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="flex gap-2">
        <button type="button" className={btnClass + " text-xs"} onClick={() => void sub("monthly")}>Monthly</button>
        <button type="button" className={btnClass + " text-xs"} onClick={() => void sub("annual")}>Annual</button>
      </div>
      {msg ? <p className="text-xs">{msg}</p> : null}
      {orderId && amount > 0 ? (
        <PaymentOptionsPanel featureKey="newsletter" amountCents={amount} refId={orderId} description="Newsletter plan" />
      ) : null}
    </div>
  );
}

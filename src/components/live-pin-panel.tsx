import { useState } from "react";
import { purchaseLivePinFn } from "@/lib/news/daily-revenue-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export function LivePinPanel({ livePostId }: { livePostId: string }) {
  const { user } = useCurrentUserState();
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function buy() {
    if (!user) { setMsg("Sign in"); return; }
    try {
      const res = await purchaseLivePinFn({
        data: { livePostId, pinType: "message", message, minutes: 15 },
      });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Pay to pin for 15 minutes.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <div className="rounded-lg border border-line bg-card p-3 text-sm">
      <p className="font-medium">Pin on this live</p>
      <input className={inputClass + " mt-2 w-full"} placeholder="Message to pin" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button type="button" className={btnClass + " mt-2 text-xs"} onClick={() => void buy()}>Pin 15 min</button>
      {msg ? <p className="mt-1 text-xs">{msg}</p> : null}
      {orderId && amount > 0 ? (
        <PaymentOptionsPanel featureKey="live_pin" amountCents={amount} refId={orderId} description="Live pin" />
      ) : null}
    </div>
  );
}

import { useState } from "react";
import { startCourseCheckoutFn } from "@/lib/news/phase2-completion.server";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { ServicePriceDisplay } from "@/components/service-price-display";

export function CourseCheckoutPanel({ courseId, priceCents }: { courseId: string; priceCents: number }) {
  const { user } = useCurrentUserState();
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  async function enroll() {
    if (!user) { setMsg("Sign in to enroll"); return; }
    try {
      const res = await startCourseCheckoutFn({ data: { courseId, amountCents: priceCents } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Pay to unlock the course.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <div className="rounded-lg border border-line p-3">
      <ServicePriceDisplay serviceKey="courses" baseCents={priceCents} onQuote={(q) => setAmount(q.finalCents > 0 ? q.finalCents : priceCents)} />
      <button type="button" className={btnClass + " mt-2 text-sm"} onClick={() => void enroll()}>Pay &amp; enroll</button>
      {msg ? <p className="mt-1 text-xs">{msg}</p> : null}
      {orderId && amount > 0 ? (
        <div className="mt-2">
          <PaymentOptionsPanel featureKey="courses" amountCents={amount} refId={orderId} description="Course enrollment" />
        </div>
      ) : null}
    </div>
  );
}

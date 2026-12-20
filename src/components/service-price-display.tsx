import { useEffect, useState } from "react";
import { quoteServicePriceFn, startServiceTrialFn, redeemCouponFn } from "@/lib/news/service-offers.server";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";

type Quote = {
  baseCents: number;
  finalCents: number;
  percentOff: number;
  discountLabel: string;
  isFree: boolean;
  trialDays: number;
  offerEndsAt: string | null;
  couponApplied: string | null;
  strikethrough: boolean;
  currency: string;
  label: string;
};

/**
 * Shows strikethrough original price + discounted price + optional coupon + trial.
 * Parent uses `onQuote` to get final amount for PaymentOptionsPanel.
 */
export function ServicePriceDisplay({
  serviceKey,
  baseCents,
  onQuote,
  showCoupon = true,
  showTrial = true,
}: {
  serviceKey: string;
  baseCents?: number;
  onQuote?: (q: Quote) => void;
  showCoupon?: boolean;
  showTrial?: boolean;
}) {
  const { user } = useCurrentUserState();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");

  async function load(couponCode?: string) {
    try {
      const res = await quoteServicePriceFn({
        data: {
          serviceKey,
          baseCents,
          couponCode: couponCode || undefined,
          userId: user?.id,
        },
      });
      setQuote(res.quote as Quote);
      onQuote?.(res.quote as Quote);
    } catch {
      setQuote(null);
    }
  }

  useEffect(() => {
    void load();
  }, [serviceKey, baseCents, user?.id]);

  async function applyCode() {
    setMsg("");
    await load(code.trim());
    if (code.trim() && user && quote) {
      try {
        // Redemption recorded at payment time; preview only here
        setMsg(quote.couponApplied ? `Coupon ${quote.couponApplied} applied` : "Coupon not valid for this service");
      } catch (e: any) {
        setMsg(e?.message || "");
      }
    }
  }

  async function startTrial() {
    if (!user) {
      setMsg("Sign in to start a trial");
      return;
    }
    try {
      const res = await startServiceTrialFn({ data: { serviceKey } });
      setMsg(res.message);
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Trial failed");
    }
  }

  if (!quote) {
    return baseCents != null ? (
      <p className="text-sm font-medium text-claret">KSh {(baseCents / 100).toLocaleString()}</p>
    ) : null;
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline gap-2">
        {quote.strikethrough ? (
          <span className="text-sm text-mute line-through decoration-2">
            KSh {(quote.baseCents / 100).toLocaleString()}
          </span>
        ) : null}
        <span className="font-serif text-xl font-semibold text-claret">
          {quote.finalCents <= 0 ? "Free" : `KSh ${(quote.finalCents / 100).toLocaleString()}`}
        </span>
        {quote.percentOff > 0 ? (
          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-900">
            −{quote.percentOff}%
          </span>
        ) : null}
      </div>
      {quote.discountLabel ? (
        <p className="text-xs text-emerald-800">{quote.discountLabel}</p>
      ) : null}
      {quote.offerEndsAt ? (
        <p className="text-xs text-mute">
          Offer ends {new Date(quote.offerEndsAt).toLocaleString()}
        </p>
      ) : null}

      {showCoupon ? (
        <div className="flex flex-wrap gap-2 pt-1">
          <input
            className={inputClass + " w-36 text-sm"}
            placeholder="Coupon code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <button type="button" className={btnClass + " text-xs"} onClick={() => void applyCode()}>
            Apply
          </button>
        </div>
      ) : null}

      {showTrial && quote.trialDays > 0 ? (
        <button type="button" className="text-sm text-teal-800 underline" onClick={() => void startTrial()}>
          Start {quote.trialDays}-day free trial
        </button>
      ) : null}

      {msg ? <p className="text-xs text-mute">{msg}</p> : null}
    </div>
  );
}

/** Record coupon redemption after successful payment */
export async function recordCouponIfAny(
  code: string | null | undefined,
  serviceKey: string,
  orderId: string,
  before: number,
  after: number,
) {
  if (!code) return;
  try {
    await redeemCouponFn({
      data: {
        code,
        serviceKey,
        orderId,
        amountBeforeCents: before,
        amountAfterCents: after,
      },
    });
  } catch {
    /* */
  }
}

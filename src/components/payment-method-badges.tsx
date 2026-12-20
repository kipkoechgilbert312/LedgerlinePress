import { useEffect, useState } from "react";
import { getPaymentLogosFn, getFeaturePaymentMethodsFn } from "@/lib/news/api-functions";
import { PAYMENT_METHOD_LOGOS, resolveMethodLogo, type PaymentLogo } from "@/lib/news/payment-logos";

/** Shows payment method logos (M-Pesa, PayPal, cards, etc.) for a feature or full catalog. */
export function PaymentMethodBadges({
  logos: logosProp,
  featureKey,
  className = "",
  /** When true, always show the full built-in catalog if API returns nothing */
  showAllFallback = true,
}: {
  logos?: any[];
  featureKey?: string;
  className?: string;
  showAllFallback?: boolean;
}) {
  const [logos, setLogos] = useState<PaymentLogo[]>(
    logosProp?.length ? logosProp.map((l: any) => resolveMethodLogo(l)) : [],
  );
  const [enabled, setEnabled] = useState<string[] | null>(null);

  useEffect(() => {
    if (logosProp?.length) {
      setLogos(logosProp.map((l: any) => resolveMethodLogo(l)));
      return;
    }
    void getPaymentLogosFn()
      .then((r: any) => {
        const raw = r?.logos || [];
        if (raw.length) {
          setLogos(raw.map((l: any) => resolveMethodLogo(l)));
        } else if (showAllFallback) {
          setLogos(PAYMENT_METHOD_LOGOS);
        }
      })
      .catch(() => {
        if (showAllFallback) setLogos(PAYMENT_METHOD_LOGOS);
      });
  }, [logosProp, showAllFallback]);

  useEffect(() => {
    if (!featureKey) return;
    void getFeaturePaymentMethodsFn({ data: { featureKey } })
      .then((r: any) => setEnabled((r.methods || []).map((m: any) => m.method_code || m.code)))
      .catch(() => setEnabled(null));
  }, [featureKey]);

  const list = (logos.length ? logos : showAllFallback ? PAYMENT_METHOD_LOGOS : []).filter(
    (l) => !enabled || enabled.includes(l.code),
  );
  if (!list.length) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-xs font-medium text-mute">Pay with</span>
      {list.map((l) => (
        <span
          key={l.code}
          className="inline-flex h-8 items-center overflow-hidden rounded-md border border-line bg-paper shadow-sm"
          title={l.label}
        >
          {l.logo_url ? (
            <img
              src={l.logo_url}
              alt={l.label}
              className="h-8 w-auto max-w-[96px] object-contain px-1"
              width={96}
              height={32}
              loading="lazy"
              onError={(e) => {
                const el = e.currentTarget;
                el.style.display = "none";
                const sib = el.nextElementSibling as HTMLElement | null;
                if (sib) sib.style.display = "inline-flex";
              }}
            />
          ) : null}
          <span
            className="hidden items-center px-2 text-[11px] font-bold text-white"
            style={{
              display: l.logo_url ? "none" : "inline-flex",
              background: l.brand_color || "#333",
              height: "100%",
            }}
          >
            {l.label}
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Canonical payment method logos for checkout, badges, and wallets.
 * Prefer /public/payment-logos/*.svg; fall back to brand color chips.
 */
export type PaymentLogo = {
  code: string;
  label: string;
  logo_url: string;
  brand_color: string;
};

export const PAYMENT_METHOD_LOGOS: PaymentLogo[] = [
  { code: "mpesa", label: "M-Pesa", logo_url: "/payment-logos/mpesa.svg", brand_color: "#00A651" },
  { code: "airtel_money", label: "Airtel Money", logo_url: "/payment-logos/airtel_money.svg", brand_color: "#ED1C24" },
  { code: "airtel", label: "Airtel", logo_url: "/payment-logos/airtel.svg", brand_color: "#ED1C24" },
  { code: "mtn_momo", label: "MTN MoMo", logo_url: "/payment-logos/mtn_momo.svg", brand_color: "#FFCC00" },
  { code: "paypal", label: "PayPal", logo_url: "/payment-logos/paypal.svg", brand_color: "#003087" },
  { code: "stripe", label: "Card (Stripe)", logo_url: "/payment-logos/stripe.svg", brand_color: "#635BFF" },
  { code: "paystack", label: "Paystack", logo_url: "/payment-logos/paystack.svg", brand_color: "#00C3F7" },
  { code: "flutterwave", label: "Flutterwave", logo_url: "/payment-logos/flutterwave.svg", brand_color: "#F5A623" },
  { code: "bank", label: "Bank transfer", logo_url: "/payment-logos/bank.svg", brand_color: "#1B4F72" },
  { code: "wise", label: "Wise", logo_url: "/payment-logos/wise.svg", brand_color: "#9FE870" },
  { code: "usdt", label: "USDT", logo_url: "/payment-logos/usdt.svg", brand_color: "#26A17B" },
  { code: "crypto", label: "Crypto", logo_url: "/payment-logos/crypto.svg", brand_color: "#F7931A" },
  { code: "cashia", label: "Cashia", logo_url: "/payment-logos/cashia.svg", brand_color: "#0D9488" },
  { code: "manual", label: "Manual proof", logo_url: "/payment-logos/bank.svg", brand_color: "#475569" },
];

export function logoForMethod(code: string): PaymentLogo {
  const key = String(code || "").toLowerCase();
  return (
    PAYMENT_METHOD_LOGOS.find((l) => l.code === key) || {
      code: key || "pay",
      label: key ? key.replace(/_/g, " ") : "Pay",
      logo_url: "",
      brand_color: "#334155",
    }
  );
}

export function resolveMethodLogo(method: {
  code?: string;
  name?: string;
  logo_url?: string;
  brand_color?: string;
}): PaymentLogo {
  const base = logoForMethod(method.code || "");
  return {
    code: method.code || base.code,
    label: method.name || base.label,
    logo_url: method.logo_url || base.logo_url,
    brand_color: method.brand_color || base.brand_color,
  };
}

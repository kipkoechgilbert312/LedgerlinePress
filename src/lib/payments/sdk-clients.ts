/**
 * Official payment SDKs for LedgerlinePress.
 * - Stripe: `stripe` package
 * - PayPal: `@paypal/paypal-server-sdk`
 * - M-Pesa: remains Daraja REST in `@/lib/news/mpesa` (no official npm SDK)
 *
 * Dynamic imports so the app builds even before `npm install`.
 */

export type StripeClientConfig = {
  secretKey: string;
  /** sandbox | live reflected by key prefix */
};

export async function getStripeClient(cfg: StripeClientConfig) {
  let Stripe: any;
  try {
    const mod = await import("stripe");
    Stripe = mod.default || mod.Stripe || mod;
  } catch {
    throw new Error("Stripe SDK not installed. Run: npm install stripe");
  }
  return new Stripe(cfg.secretKey, {
    apiVersion: "2024-11-20.acacia",
  });
}

/** Create a payout / transfer when Connect is configured. */
export async function stripePayout(opts: {
  secretKey: string;
  amountCents: number;
  currency: string;
  destinationAccountId: string;
  description?: string;
}) {
  const stripe = await getStripeClient({ secretKey: opts.secretKey });
  return stripe.transfers.create({
    amount: Math.max(1, Math.round(opts.amountCents)),
    currency: (opts.currency || "usd").toLowerCase(),
    destination: opts.destinationAccountId,
    description: opts.description || "Ledgerline payout",
  });
}

export type PayPalClientConfig = {
  clientId: string;
  clientSecret: string;
  mode: "sandbox" | "live";
};

export async function getPayPalClient(cfg: PayPalClientConfig) {
  let Client: any;
  let Environment: any;
  try {
    const mod = await import("@paypal/paypal-server-sdk");
    Client = mod.Client;
    Environment = mod.Environment;
  } catch {
    throw new Error(
      "PayPal SDK not installed. Run: npm install @paypal/paypal-server-sdk",
    );
  }
  const env =
    cfg.mode === "live" ? Environment.Production : Environment.Sandbox;
  return new Client({
    clientCredentialsAuthCredentials: {
      oAuthClientId: cfg.clientId,
      oAuthClientSecret: cfg.clientSecret,
    },
    environment: env,
  });
}

/**
 * PayPal Payouts via REST if the server SDK shape differs across versions.
 * Always available as HTTP fallback using client credentials.
 */
export async function paypalPayoutRest(opts: {
  clientId: string;
  clientSecret: string;
  mode: "sandbox" | "live";
  email: string;
  amount: string;
  currency: string;
  note?: string;
  senderItemId?: string;
}) {
  const base =
    opts.mode === "live"
      ? "https://api-m.paypal.com"
      : "https://api-m.sandbox.paypal.com";

  const basic = Buffer.from(
    `${opts.clientId}:${opts.clientSecret}`,
  ).toString("base64");

  const tokenRes = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(`PayPal auth failed: ${JSON.stringify(tokenJson)}`);
  }

  const body = {
    sender_batch_header: {
      sender_batch_id: `ll_${Date.now()}`,
      email_subject: "You have a payout",
      email_message: opts.note || "Ledgerline payout",
    },
    items: [
      {
        recipient_type: "EMAIL",
        amount: {
          value: opts.amount,
          currency: (opts.currency || "USD").toUpperCase(),
        },
        receiver: opts.email,
        note: opts.note || "Ledgerline payout",
        sender_item_id: opts.senderItemId || `item_${Date.now()}`,
      },
    ],
  };

  const payRes = await fetch(`${base}/v1/payments/payouts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenJson.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payJson = await payRes.json();
  if (!payRes.ok) {
    throw new Error(`PayPal payout failed: ${JSON.stringify(payJson)}`);
  }
  return payJson;
}

export const PAYMENT_SDK_NOTES = {
  mpesa: "Uses Safaricom Daraja REST in src/lib/news/mpesa.ts (STK, B2C, C2B).",
  paypal:
    "Official @paypal/paypal-server-sdk + REST payout helper in sdk-clients.ts",
  stripe: "Official stripe package for Connect transfers / payouts",
  install:
    "npm install stripe @paypal/paypal-server-sdk @aws-sdk/client-s3 @aws-sdk/s3-request-presigner tinymce @tinymce/tinymce-react",
};

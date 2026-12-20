/**
 * Multi-country payout gateways.
 * Admin enables methods, stores API keys, and maps them to countries.
 * Users see methods available for their detected/selected country.
 *
 * Integration notes (admin configures keys in Desk):
 * - M-Pesa: Daraja B2C (existing mpesa.ts)
 * - PayPal: Payouts API (client id + secret)
 * - Stripe: Connect transfers / payouts (secret key)
 * - Flutterwave: Transfer API (secret key)
 * - Paystack: Transfer API (secret key)
 * - Wise: API token (optional; often manual)
 * - Airtel / MTN: partner APIs or Flutterwave/Paystack rails
 * - Bank / USDT: usually manual or exchange API
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function actorUserId(context: any): string {
  return String(context?.userId || context?.user?.id || "").trim();
}


function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function clean(s: string, max: number) {
  return s.trim().slice(0, max);
}

/** ISO country → suggested methods (admin can still override). */
export const COUNTRY_METHODS: Record<string, string[]> = {
  KE: ["mpesa", "airtel_money", "bank", "paypal", "flutterwave", "paystack", "wise", "usdt"],
  TZ: ["mpesa", "airtel_money", "bank", "paypal", "flutterwave", "wise", "usdt"],
  UG: ["mtn_momo", "airtel_money", "bank", "paypal", "flutterwave", "wise", "usdt"],
  RW: ["mtn_momo", "airtel_money", "bank", "paypal", "flutterwave", "wise", "usdt"],
  NG: ["bank", "paystack", "flutterwave", "paypal", "wise", "usdt"],
  GH: ["mtn_momo", "bank", "paystack", "flutterwave", "paypal", "wise", "usdt"],
  ZA: ["bank", "paystack", "flutterwave", "paypal", "wise", "stripe", "usdt"],
  US: ["bank", "paypal", "stripe", "wise", "usdt"],
  GB: ["bank", "paypal", "stripe", "wise", "usdt"],
  CA: ["bank", "paypal", "stripe", "wise", "usdt"],
  DE: ["bank", "paypal", "stripe", "wise", "usdt"],
  FR: ["bank", "paypal", "stripe", "wise", "usdt"],
  IN: ["bank", "paypal", "wise", "usdt"],
  AE: ["bank", "paypal", "wise", "usdt"],
  // default fallback used when country unknown
};

export const GLOBAL_METHODS = ["bank", "paypal", "wise", "usdt", "stripe", "flutterwave"];

export type GatewayConfig = {
  code: string;
  name: string;
  enabled: boolean;
  /** Empty = all countries; otherwise ISO list */
  countries: string[];
  /** Non-secret display / public keys */
  publicKey: string;
  /** Secret stored server-side only — never sent to client in full */
  secretKeySet: boolean;
  secretKey?: string;
  mode: "sandbox" | "live";
  extra: Record<string, string>;
  instructions: string;
  /** Field keys user must fill when selecting this method */
  fields: string[];
  sortOrder: number;
};

const DEFAULT_GATEWAYS: Omit<GatewayConfig, "secretKeySet" | "secretKey">[] = [
  {
    code: "mpesa",
    name: "M-Pesa",
    enabled: true,
    countries: ["KE", "TZ"],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "Safaricom Daraja B2C. Configure consumer key/secret/shortcode under M-Pesa settings or here.",
    fields: ["phone", "accountName"],
    sortOrder: 10,
  },
  {
    code: "airtel_money",
    name: "Airtel Money",
    enabled: true,
    countries: ["KE", "TZ", "UG", "RW", "ZM", "MG"],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "Airtel Money wallet number. Auto-payout needs a partner API or Flutterwave rail.",
    fields: ["phone", "accountName"],
    sortOrder: 20,
  },
  {
    code: "mtn_momo",
    name: "MTN Mobile Money",
    enabled: true,
    countries: ["UG", "GH", "RW", "ZM", "CI", "CM"],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "MTN MoMo. Use MTN Collection/Disbursement API keys or Flutterwave.",
    fields: ["phone", "accountName"],
    sortOrder: 30,
  },
  {
    code: "bank",
    name: "Bank transfer",
    enabled: true,
    countries: [],
    publicKey: "",
    mode: "live",
    extra: {},
    instructions: "Local or international bank. SWIFT/BIC for cross-border.",
    fields: ["accountName", "bankName", "accountNumber", "branch", "swift"],
    sortOrder: 40,
  },
  {
    code: "paypal",
    name: "PayPal",
    enabled: true,
    countries: [],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "PayPal Payouts API — Client ID + Secret from developer.paypal.com",
    fields: ["paypalEmail", "accountName"],
    sortOrder: 50,
  },
  {
    code: "stripe",
    name: "Stripe",
    enabled: false,
    countries: ["US", "GB", "CA", "AU", "DE", "FR", "NL", "IE", "SG", "ZA"],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "Stripe secret key for Connect transfers / payouts to linked accounts.",
    fields: ["accountName", "stripeAccountId"],
    sortOrder: 60,
  },
  {
    code: "flutterwave",
    name: "Flutterwave",
    enabled: false,
    countries: ["KE", "NG", "GH", "ZA", "UG", "TZ", "RW"],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "Flutterwave secret key for transfers (dashboard.flutterwave.com)",
    fields: ["accountName", "accountNumber", "bankCode", "phone"],
    sortOrder: 70,
  },
  {
    code: "paystack",
    name: "Paystack",
    enabled: false,
    countries: ["NG", "GH", "ZA", "KE"],
    publicKey: "",
    mode: "sandbox",
    extra: {},
    instructions: "Paystack secret key for Transfer API (dashboard.paystack.com)",
    fields: ["accountName", "accountNumber", "bankCode"],
    sortOrder: 80,
  },
  {
    code: "wise",
    name: "Wise",
    enabled: true,
    countries: [],
    publicKey: "",
    mode: "live",
    extra: {},
    instructions: "Wise email or account. API token optional; many teams pay manually.",
    fields: ["email", "accountName"],
    sortOrder: 90,
  },
  {
    code: "usdt",
    name: "USDT (crypto)",
    enabled: true,
    countries: [],
    publicKey: "",
    mode: "live",
    extra: { network: "TRC20" },
    instructions: "USDT wallet. Confirm network (TRC20 recommended for low fees).",
    fields: ["walletAddress", "network", "accountName"],
    sortOrder: 100,
  },
];

type StoredGateway = GatewayConfig & { secretKey?: string };

async function loadStored(): Promise<StoredGateway[]> {
  const sql = await getSql();
  try {
    const rows = await sql`select payment_gateways_json from site_settings where id = 1`;
    const parsed = JSON.parse(String(rows[0]?.payment_gateways_json || "[]"));
    if (Array.isArray(parsed) && parsed.length) return parsed as StoredGateway[];
  } catch {
    /* */
  }
  return DEFAULT_GATEWAYS.map((g) => ({ ...g, secretKeySet: false }));
}

function mergeDefaults(stored: StoredGateway[]): StoredGateway[] {
  const byCode = new Map(stored.map((g) => [g.code, g]));
  const out: StoredGateway[] = [];
  for (const d of DEFAULT_GATEWAYS) {
    const s = byCode.get(d.code);
    if (s) {
      out.push({
        ...d,
        ...s,
        code: d.code,
        name: s.name || d.name,
        fields: s.fields?.length ? s.fields : d.fields,
        secretKeySet: Boolean(s.secretKey) || Boolean(s.secretKeySet),
        secretKey: s.secretKey,
      });
      byCode.delete(d.code);
    } else {
      out.push({ ...d, secretKeySet: false });
    }
  }
  for (const s of byCode.values()) out.push({ ...s, secretKeySet: Boolean(s.secretKey) || Boolean(s.secretKeySet) });
  return out.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

/** Public view — never includes raw secrets */
export async function listPaymentGatewaysAdmin(): Promise<GatewayConfig[]> {
  const all = mergeDefaults(await loadStored());
  return all.map(({ secretKey, ...rest }) => ({
    ...rest,
    secretKeySet: Boolean(secretKey) || rest.secretKeySet,
  }));
}

export async function savePaymentGateway(
  adminId: string,
  input: Partial<GatewayConfig> & { code: string; secretKey?: string },
) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor"].includes(text(me[0].role))) {
    throw new Error("Admin or editor access required to update payment gateways.");
  }

  const all = mergeDefaults(await loadStored());
  const idx = all.findIndex((g) => g.code === input.code);
  const base = idx >= 0 ? all[idx] : { ...DEFAULT_GATEWAYS[0], code: input.code, name: input.code, secretKeySet: false };

  const next: StoredGateway = {
    ...base,
    name: clean(input.name || base.name, 80),
    enabled: input.enabled !== undefined ? Boolean(input.enabled) : base.enabled,
    countries: Array.isArray(input.countries) ? input.countries.map((c) => String(c).toUpperCase().slice(0, 2)) : base.countries,
    publicKey: input.publicKey !== undefined ? clean(input.publicKey, 200) : base.publicKey,
    mode: input.mode === "live" ? "live" : input.mode === "sandbox" ? "sandbox" : base.mode,
    extra:
      input.extra && typeof input.extra === "object"
        ? { ...(base.extra || {}), ...(input.extra as Record<string, unknown>) }
        : base.extra || {},
    instructions: input.instructions !== undefined ? clean(input.instructions, 800) : base.instructions,
    fields: Array.isArray(input.fields) ? input.fields.map(String) : base.fields,
    sortOrder: input.sortOrder !== undefined ? Number(input.sortOrder) || base.sortOrder : base.sortOrder,
    secretKeySet: base.secretKeySet,
    secretKey: base.secretKey,
  };
  // Only update secret if a new non-empty value is provided
  if (input.secretKey && String(input.secretKey).trim()) {
    next.secretKey = clean(String(input.secretKey), 500);
    next.secretKeySet = true;
  }

  if (idx >= 0) all[idx] = next;
  else all.push(next);

  const payload = JSON.stringify(all);
  try {
    await sql`
      update site_settings set payment_gateways_json = ${payload}, updated_at = now() where id = 1
    `;
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    // Column may be missing on older installs — add it and retry once
    if (/payment_gateways_json|column.*does not exist/i.test(msg)) {
      try {
        await sql`alter table site_settings add column if not exists payment_gateways_json jsonb default '[]'::jsonb`;
      } catch { /* */ }
      await sql`
        update site_settings set payment_gateways_json = ${payload}::jsonb, updated_at = now() where id = 1
      `;
    } else {
      throw e;
    }
  }

  // Keep withdrawal_methods table in sync for legacy UI
  try {
    await sql`
      insert into withdrawal_methods (id, name, code, min_cents, instructions, fields_json, enabled, sort_order)
      values (
        ${crypto.randomUUID()}, ${next.name}, ${next.code}, 0, ${next.instructions},
        ${JSON.stringify(next.fields)}, ${next.enabled}, ${next.sortOrder}
      )
      on conflict (code) do update set
        name = excluded.name, instructions = excluded.instructions,
        fields_json = excluded.fields_json, enabled = excluded.enabled, sort_order = excluded.sort_order
    `;
  } catch {
    /* table may differ */
  }

  return "Gateway saved.";
}

/**
 * Detect country: profile → explicit → Accept-Language region → default KE.
 */
export function detectCountryCode(opts: {
  profileCountry?: string;
  queryCountry?: string;
  acceptLanguage?: string;
  cfCountry?: string;
}): string {
  const q = String(opts.queryCountry || "").toUpperCase().slice(0, 2);
  if (q && /^[A-Z]{2}$/.test(q)) return q;
  const p = String(opts.profileCountry || "").toUpperCase().slice(0, 2);
  if (p && /^[A-Z]{2}$/.test(p)) return p;
  const cf = String(opts.cfCountry || "").toUpperCase().slice(0, 2);
  if (cf && /^[A-Z]{2}$/.test(cf)) return cf;
  const al = String(opts.acceptLanguage || "");
  const m = al.match(/-([A-Za-z]{2})\b/);
  if (m) return m[1].toUpperCase();
  return "KE";
}

/** Methods a user in this country may select (enabled + country match). */
export async function methodsForCountry(countryCode: string): Promise<
  {
    code: string;
    name: string;
    fields: string[];
    instructions: string;
    mode: string;
  }[]
> {
  const cc = (countryCode || "KE").toUpperCase();
  const all = mergeDefaults(await loadStored()).filter((g) => g.enabled);
  const suggested = COUNTRY_METHODS[cc] || GLOBAL_METHODS;
  const matched = all.filter((g) => {
    if (!g.countries || g.countries.length === 0) return true; // global
    return g.countries.includes(cc);
  });
  // Prefer suggested order, then rest
  const order = new Map(suggested.map((c, i) => [c, i]));
  matched.sort((a, b) => (order.get(a.code) ?? 500) - (order.get(b.code) ?? 500) || a.sortOrder - b.sortOrder);
  return matched.map((g) => ({
    code: g.code,
    name: g.name,
    fields: g.fields,
    instructions: g.instructions,
    mode: g.mode,
  }));
}

export async function setProfileCountry(userId: string, countryCode: string) {
  const sql = await getSql();
  const cc = countryCode.toUpperCase().slice(0, 2);
  if (!/^[A-Z]{2}$/.test(cc)) throw new Error("Use a 2-letter country code (e.g. KE, US, NG).");
  await sql`update profiles set country_code = ${cc} where user_id = ${userId}`;
  return methodsForCountry(cc);
}

export async function getProfileCountry(userId: string) {
  const sql = await getSql();
  const rows = await sql`select country_code from profiles where user_id = ${userId}`;
  return text(rows[0]?.country_code);
}

/** Server-side secret lookup for payout dispatch */
export async function getGatewaySecret(code: string): Promise<StoredGateway | null> {
  const all = mergeDefaults(await loadStored());
  return all.find((g) => g.code === code && g.enabled) || null;
}

/**
 * Attempt automated payout for a method when keys exist.
 * Returns { ok, detail }. On failure caller should reverse payout row.
 */
export async function dispatchPayout(input: {
  method: string;
  netCents: number;
  currency: string;
  destination: Record<string, string>;
  reference: string;
}): Promise<{ ok: boolean; detail: string; providerRef?: string }> {
  const gw = await getGatewaySecret(input.method);
  const amountMajor = input.netCents / 100;

  if (input.method === "mpesa") {
    try {
      const { getMpesaConfigFromSettings, b2cPayout } = await import("./mpesa");
      const cfg = await getMpesaConfigFromSettings();
      if (!cfg.enabled) return { ok: false, detail: "M-Pesa not enabled in settings" };
      const phone = text(input.destination.phone || input.destination.mpesa);
      const publicBase = process.env.PUBLIC_APP_URL || process.env.APP_URL || "https://example.com";
      const res = await b2cPayout(
        cfg,
        phone,
        amountMajor,
        input.reference.slice(0, 100),
        `${publicBase}/api/mpesa/b2c-result`,
        `${publicBase}/api/mpesa/b2c-timeout`,
      );
      return { ok: true, detail: "M-Pesa B2C submitted", providerRef: res.conversationId };
    } catch (e: any) {
      return { ok: false, detail: String(e?.message || e) };
    }
  }

  if (input.method === "paypal" && gw?.secretKey && gw.publicKey) {
    try {
      const base =
        gw.mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
      const basic = Buffer.from(`${gw.publicKey}:${gw.secretKey}`).toString("base64");
      const tokRes = await fetch(`${base}/v1/oauth2/token`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
      });
      const tok = (await tokRes.json()) as { access_token?: string };
      if (!tok.access_token) return { ok: false, detail: "PayPal auth failed" };
      const email = text(input.destination.paypalEmail || input.destination.email);
      const batch = {
        sender_batch_header: {
          sender_batch_id: input.reference.slice(0, 30),
          email_subject: "You have a payout",
        },
        items: [
          {
            recipient_type: "EMAIL",
            amount: { value: amountMajor.toFixed(2), currency: (input.currency || "USD").toUpperCase() },
            receiver: email,
            note: input.reference.slice(0, 100),
            sender_item_id: input.reference.slice(0, 30),
          },
        ],
      };
      const payRes = await fetch(`${base}/v1/payments/payouts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tok.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(batch),
      });
      const raw = await payRes.json();
      if (!payRes.ok) return { ok: false, detail: `PayPal: ${JSON.stringify(raw).slice(0, 200)}` };
      return {
        ok: true,
        detail: "PayPal payout submitted",
        providerRef: text((raw as any).batch_header?.payout_batch_id),
      };
    } catch (e: any) {
      return { ok: false, detail: String(e?.message || e) };
    }
  }

  if (input.method === "flutterwave" && gw?.secretKey) {
    try {
      const res = await fetch("https://api.flutterwave.com/v3/transfers", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gw.secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          account_bank: text(input.destination.bankCode) || "MPS",
          account_number: text(input.destination.accountNumber || input.destination.phone),
          amount: amountMajor,
          currency: (input.currency || "KES").toUpperCase(),
          narration: input.reference.slice(0, 100),
          reference: input.reference.slice(0, 40),
          beneficiary_name: text(input.destination.accountName) || "Beneficiary",
        }),
      });
      const raw = await res.json();
      if (!res.ok || (raw as any).status === "error") {
        return { ok: false, detail: `Flutterwave: ${JSON.stringify(raw).slice(0, 200)}` };
      }
      return { ok: true, detail: "Flutterwave transfer submitted", providerRef: text((raw as any).data?.id) };
    } catch (e: any) {
      return { ok: false, detail: String(e?.message || e) };
    }
  }

  if (input.method === "paystack" && gw?.secretKey) {
    try {
      // Create transfer recipient then transfer
      const recRes = await fetch("https://api.paystack.co/transferrecipient", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gw.secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "nuban",
          name: text(input.destination.accountName) || "Beneficiary",
          account_number: text(input.destination.accountNumber),
          bank_code: text(input.destination.bankCode),
          currency: (input.currency || "NGN").toUpperCase(),
        }),
      });
      const rec = await recRes.json();
      const recipient = text((rec as any).data?.recipient_code);
      if (!recipient) return { ok: false, detail: `Paystack recipient: ${JSON.stringify(rec).slice(0, 200)}` };
      const trRes = await fetch("https://api.paystack.co/transfer", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gw.secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source: "balance",
          amount: input.netCents, // Paystack uses kobo/cents
          recipient,
          reason: input.reference.slice(0, 100),
        }),
      });
      const tr = await trRes.json();
      if (!trRes.ok || !(tr as any).status) {
        return { ok: false, detail: `Paystack transfer: ${JSON.stringify(tr).slice(0, 200)}` };
      }
      return { ok: true, detail: "Paystack transfer submitted", providerRef: text((tr as any).data?.transfer_code) };
    } catch (e: any) {
      return { ok: false, detail: String(e?.message || e) };
    }
  }

  if (input.method === "stripe" && gw?.secretKey) {
    try {
      const acct = text(input.destination.stripeAccountId);
      if (!acct) return { ok: false, detail: "Missing Stripe connected account id" };
      const body = new URLSearchParams({
        amount: String(input.netCents),
        currency: (input.currency || "usd").toLowerCase(),
        destination: acct,
      });
      const res = await fetch("https://api.stripe.com/v1/transfers", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gw.secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      });
      const raw = await res.json();
      if (!res.ok) return { ok: false, detail: `Stripe: ${JSON.stringify(raw).slice(0, 200)}` };
      return { ok: true, detail: "Stripe transfer submitted", providerRef: text((raw as any).id) };
    } catch (e: any) {
      return { ok: false, detail: String(e?.message || e) };
    }
  }

  // Manual rails: bank, wise, usdt, airtel, mtn without keys
  return {
    ok: true,
    detail: `Queued for manual ${input.method} transfer (no auto API or keys not set)`,
  };
}

// ── Server functions ───────────────────────────────────────────────

export const paymentGatewaysAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = actorUserId(context);
    if (!userId) throw new Error("Sign in required.");
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${userId}`;
    const role = text(me[0]?.role);
    if (!["admin", "super_admin", "editor", "accountant"].includes(role)) {
      throw new Error("Desk access required to view payment gateways.");
    }
    return listPaymentGatewaysAdmin();
  });

export const savePaymentGatewayFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ context, data }) => {
    const userId = actorUserId(context);
    if (!userId) throw new Error("Sign in required.");
    const message = await savePaymentGateway(userId, data);
    return { ok: true, message: typeof message === "string" ? message : "Gateway saved." };
  });

export const methodsForCountryFn = createServerFn({ method: "GET" })
  .validator((d: { country?: string } = {}) => d || {})
  .handler(async ({ data }) => {
    const country = detectCountryCode({ queryCountry: data?.country });
    const methods = await methodsForCountry(country);
    return { country, methods, catalog: Object.keys(COUNTRY_METHODS) };
  });

export const myPaymentMethodsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    const cc = (await getProfileCountry(context.userId)) || "KE";
    const methods = await methodsForCountry(cc);
    return { country: cc, methods };
  });

export const setMyCountryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { country: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    const methods = await setProfileCountry(context.userId, data.country);
    return { country: data.country.toUpperCase().slice(0, 2), methods };
  });

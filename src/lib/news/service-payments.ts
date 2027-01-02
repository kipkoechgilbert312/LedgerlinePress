/**
 * Multi-method payments for premium services.
 * Admin enables methods; M-Pesa STK and PayPal can auto-confirm; bank is reference-based / manual.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { markServiceOrderPaid, getOrderById } from "./services";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export type ServicePayMethod = "mpesa" | "paypal" | "bank" | "usdt";

export type ServicePaymentConfig = {
  methods: ServicePayMethod[];
  mpesaEnabled: boolean;
  paypalEnabled: boolean;
  paypalClientId: string;
  paypalMode: string;
  paypalAutoConfirm: boolean;
  servicesAutoConfirm: boolean;
  receiving: {
    mpesaTill: string;
    mpesaPaybill: string;
    mpesaPaybillAccount: string;
    mpesaPhone: string;
    bankName: string;
    bankAccountName: string;
    bankAccountNumber: string;
    bankBranch: string;
    paypalEmail: string;
    notes: string;
  };
};

export async function getServicePaymentConfig(): Promise<ServicePaymentConfig> {
  const sql = await getSql();
  const rows = await sql`
    select
      service_payment_methods, services_auto_confirm,
      mpesa_enabled, paypal_enabled, paypal_client_id, paypal_client_secret, paypal_mode,
      paypal_auto_confirm_services,
      receiving_mpesa_till, receiving_mpesa_paybill, receiving_mpesa_paybill_account,
      receiving_mpesa_phone, receiving_bank_name, receiving_bank_account_name,
      receiving_bank_account_number, receiving_bank_branch, receiving_paypal_email, receiving_notes
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let methods: ServicePayMethod[] = ["mpesa", "paypal", "bank"];
  try {
    const parsed = JSON.parse(String(r.service_payment_methods || "[]"));
    if (Array.isArray(parsed) && parsed.length) methods = parsed.map(String) as ServicePayMethod[];
  } catch { /* default */ }

  return {
    methods,
    mpesaEnabled: flag(r.mpesa_enabled),
    paypalEnabled: flag(r.paypal_enabled) && Boolean(text(r.paypal_client_id)),
    paypalClientId: text(r.paypal_client_id),
    paypalMode: text(r.paypal_mode) || "sandbox",
    paypalAutoConfirm:
      r.paypal_auto_confirm_services === undefined || r.paypal_auto_confirm_services === null
        ? true
        : flag(r.paypal_auto_confirm_services),
    servicesAutoConfirm:
      r.services_auto_confirm === undefined || r.services_auto_confirm === null
        ? true
        : flag(r.services_auto_confirm),
    receiving: {
      mpesaTill: text(r.receiving_mpesa_till),
      mpesaPaybill: text(r.receiving_mpesa_paybill),
      mpesaPaybillAccount: text(r.receiving_mpesa_paybill_account),
      mpesaPhone: text(r.receiving_mpesa_phone),
      bankName: text(r.receiving_bank_name),
      bankAccountName: text(r.receiving_bank_account_name),
      bankAccountNumber: text(r.receiving_bank_account_number),
      bankBranch: text(r.receiving_bank_branch),
      paypalEmail: text(r.receiving_paypal_email),
      notes: text(r.receiving_notes),
    },
  };
}

export async function paypalAccessToken(clientId: string, secret: string, mode: string): Promise<string> {
  const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
  const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal token failed: ${res.status}`);
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("PayPal token missing");
  return data.access_token;
}

/** Create a PayPal order for a service order; returns approval URL. */
export async function createPaypalServiceOrder(orderId: string, returnUrl: string, cancelUrl: string): Promise<{
  paypalOrderId: string;
  approveUrl: string;
}> {
  const sql = await getSql();
  const cfgRows = await sql`
    select paypal_enabled, paypal_client_id, paypal_client_secret, paypal_mode
    from site_settings where id = 1
  `;
  const c = cfgRows[0] || {};
  if (!flag(c.paypal_enabled)) throw new Error("PayPal is not enabled by LedgerlinePress.");
  const clientId = text(c.paypal_client_id);
  const secret = text(c.paypal_client_secret);
  if (!clientId || !secret) throw new Error("PayPal credentials are not configured.");

  const order = await getOrderById(orderId);
  if (!order) throw new Error("Order not found.");
  if (["paid", "in_progress", "delivered"].includes(order.status)) {
    throw new Error("Order is already paid.");
  }

  const mode = text(c.paypal_mode) || "sandbox";
  const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
  const token = await paypalAccessToken(clientId, secret, mode);
  const currency = (order.currency || "USD").toUpperCase() === "KES" ? "USD" : (order.currency || "USD").toUpperCase();
  // PayPal may not support KES in all regions — use USD amount estimate if KES (admin should set USD prices for PayPal)
  const value = (order.amountCents / 100).toFixed(2);

  const body = {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: orderId.slice(0, 64),
        description: `Ledgerline service ${order.serviceTitle || orderId}`.slice(0, 120),
        custom_id: orderId,
        amount: { currency_code: currency === "KES" ? "USD" : currency, value },
      },
    ],
    application_context: {
      return_url: returnUrl,
      cancel_url: cancelUrl,
      user_action: "PAY_NOW",
      shipping_preference: "NO_SHIPPING",
    },
  };

  const res = await fetch(`${base}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const raw = await res.json();
  if (!res.ok) throw new Error(`PayPal create order failed: ${JSON.stringify(raw)}`);
  const paypalOrderId = text((raw as any).id);
  const links = ((raw as any).links || []) as { rel: string; href: string }[];
  const approve = links.find((l) => l.rel === "approve")?.href || "";
  if (!paypalOrderId || !approve) throw new Error("PayPal did not return an approval link.");

  await sql`
    update service_orders set
      payment_method = 'paypal',
      payment_ref = ${paypalOrderId},
      status = 'pending_payment',
      updated_at = now()
    where id = ${orderId}
  `;
  return { paypalOrderId, approveUrl: approve };
}

/** Capture PayPal order after buyer approval; marks service order paid when COMPLETED. */
export async function capturePaypalServiceOrder(paypalOrderId: string): Promise<{ status: string; orderId?: string }> {
  const sql = await getSql();
  const cfgRows = await sql`
    select paypal_client_id, paypal_client_secret, paypal_mode, paypal_auto_confirm_services, services_auto_confirm
    from site_settings where id = 1
  `;
  const c = cfgRows[0] || {};
  const mode = text(c.paypal_mode) || "sandbox";
  const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
  const token = await paypalAccessToken(text(c.paypal_client_id), text(c.paypal_client_secret), mode);

  const res = await fetch(`${base}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  const raw = await res.json();
  const status = text((raw as any).status);
  const customId =
    text((raw as any)?.purchase_units?.[0]?.payments?.captures?.[0]?.custom_id) ||
    text((raw as any)?.purchase_units?.[0]?.reference_id);

  const auto =
    c.paypal_auto_confirm_services === undefined || c.paypal_auto_confirm_services === null
      ? true
      : flag(c.paypal_auto_confirm_services);
  const servicesAuto =
    c.services_auto_confirm === undefined || c.services_auto_confirm === null
      ? true
      : flag(c.services_auto_confirm);

  const cvOrders = await sql`
    select o.id from service_orders o join premium_services s on s.id = o.service_id
    where (o.payment_ref = ${paypalOrderId} or o.id = ${customId}) and s.service_type = 'cv_builder'
  `;
  if (status === "COMPLETED" && cvOrders[0]) {
    await sql`update service_orders set payment_method = 'paypal', payment_ref = ${paypalOrderId},
      admin_note = 'PayPal captured - awaiting approval', status = 'pending_payment', updated_at = now()
      where id = ${text(cvOrders[0].id)} and status in ('draft', 'pending_payment')`;
    return { status: "AWAITING_APPROVAL", orderId: text(cvOrders[0].id) };
  }

  if (status === "COMPLETED" && auto && servicesAuto) {
    // Find by payment_ref (paypal order id) or custom_id
    const orders = await sql`
      select id from service_orders
      where payment_ref = ${paypalOrderId}
         or id = ${customId}
      limit 1
    `;
    if (orders[0]) {
      await markServiceOrderPaid({
        orderId: text(orders[0].id),
        paymentMethod: "paypal",
        paymentRef: paypalOrderId,
      });
      return { status: "COMPLETED", orderId: text(orders[0].id) };
    }
  }
  return { status: status || "UNKNOWN" };
}

/** Record bank / USDT payment reference submitted by customer (pending until admin or auto rules). */
export async function submitManualPaymentRef(input: {
  orderId: string;
  method: string;
  reference: string;
  note?: string;
}): Promise<void> {
  const sql = await getSql();
  const ref = text(input.reference).slice(0, 120);
  if (ref.length < 4) throw new Error("Enter a valid payment reference.");
  await sql`
    update service_orders set
      payment_method = ${input.method},
      payment_ref = ${ref},
      admin_note = ${text(input.note).slice(0, 300)},
      status = 'pending_payment',
      updated_at = now()
    where id = ${input.orderId} and status in ('draft', 'pending_payment')
  `;
}

// ---------- Server functions ----------

export const servicePaymentConfigFn = createServerFn({ method: "GET" }).handler(async () =>
  getServicePaymentConfig(),
);

export const createPaypalServiceOrderFn = createServerFn({ method: "POST" })
  .validator((input: { orderId: string; returnUrl: string; cancelUrl: string }) => input)
  .handler(async ({ data }) => createPaypalServiceOrder(data.orderId, data.returnUrl, data.cancelUrl));

export const capturePaypalServiceOrderFn = createServerFn({ method: "POST" })
  .validator((input: { paypalOrderId: string }) => input)
  .handler(async ({ data }) => capturePaypalServiceOrder(data.paypalOrderId));

export const submitManualPaymentRefFn = createServerFn({ method: "POST" })
  .validator((input: { orderId: string; method: string; reference: string; note?: string; email?: string }) => input)
  .handler(async ({ data }) => {
    if (data.email !== undefined) {
      const { setOrderEmail } = await import("./services");
      await setOrderEmail(data.orderId, data.email);
    }
    await submitManualPaymentRef(data);
    return { ok: true };
  });

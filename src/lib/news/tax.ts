/**
 * Kenya KRA-oriented tax invoices, email receipts (logo + stamp), eTIMS submission queue.
 *
 * Legal note: True eTIMS fiscalisation requires official KRA OSCU/VSCU credentials
 * and compliance review. This module calculates VAT, issues internal tax invoices
 * matching Tax Procedures (Electronic Tax Invoice) Regulations 2024 field expectations,
 * emails stamped receipts, and optionally POSTs to a configured eTIMS API base when
 * LedgerlinePress enables auto-submit.
 *
 * Standard VAT rate in Kenya: 16% (configurable in admin as basis points).
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export type TaxSettings = {
  taxEnabled: boolean;
  vatRateBps: number;
  pricesIncludeVat: boolean;
  kraPin: string;
  kraVatNumber: string;
  companyLegalName: string;
  companyAddress: string;
  companyLogoUrl: string;
  companyStampUrl: string;
  receiptEmailEnabled: boolean;
  etimsEnabled: boolean;
  etimsAutoSubmit: boolean;
  etimsApiBase: string;
  etimsUsername: string;
  etimsPasswordSet: boolean;
  etimsBranchId: string;
  etimsDeviceSerial: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpFromEmail: string;
  smtpFromName: string;
};

export async function getTaxSettings(): Promise<TaxSettings> {
  const sql = await getSql();
  const rows = await sql`
    select
      tax_enabled, tax_vat_rate_bps, tax_prices_include_vat,
      kra_pin, kra_vat_number, company_legal_name, company_address,
      company_logo_url, company_stamp_url, receipt_email_enabled,
      etims_enabled, etims_auto_submit, etims_api_base, etims_username,
      etims_password, etims_branch_id, etims_device_serial,
      smtp_host, smtp_port, smtp_user, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  return {
    taxEnabled: r.tax_enabled === undefined || r.tax_enabled === null ? true : flag(r.tax_enabled),
    vatRateBps: num(r.tax_vat_rate_bps) || 1600,
    pricesIncludeVat: r.tax_prices_include_vat === undefined || r.tax_prices_include_vat === null ? true : flag(r.tax_prices_include_vat),
    kraPin: text(r.kra_pin),
    kraVatNumber: text(r.kra_vat_number),
    companyLegalName: text(r.company_legal_name),
    companyAddress: text(r.company_address),
    companyLogoUrl: text(r.company_logo_url),
    companyStampUrl: text(r.company_stamp_url),
    receiptEmailEnabled: r.receipt_email_enabled === undefined || r.receipt_email_enabled === null ? true : flag(r.receipt_email_enabled),
    etimsEnabled: flag(r.etims_enabled),
    etimsAutoSubmit: flag(r.etims_auto_submit),
    etimsApiBase: text(r.etims_api_base) || "https://etims-api-sbx.kra.go.ke",
    etimsUsername: text(r.etims_username),
    etimsPasswordSet: Boolean(text(r.etims_password)),
    etimsBranchId: text(r.etims_branch_id) || "00",
    etimsDeviceSerial: text(r.etims_device_serial),
    smtpHost: text(r.smtp_host),
    smtpPort: num(r.smtp_port) || 587,
    smtpUser: text(r.smtp_user),
    smtpFromEmail: text(r.smtp_from_email),
    smtpFromName: text(r.smtp_from_name),
  };
}

/** Split gross/net given include-VAT flag and rate in basis points (1600 = 16%). */
export function splitVat(grossOrNetCents: number, rateBps: number, pricesIncludeVat: boolean): {
  netCents: number;
  vatCents: number;
  grossCents: number;
} {
  const rate = Math.max(0, rateBps) / 10000;
  if (pricesIncludeVat) {
    const gross = Math.round(grossOrNetCents);
    const net = rate > 0 ? Math.round(gross / (1 + rate)) : gross;
    return { netCents: net, vatCents: gross - net, grossCents: gross };
  }
  const net = Math.round(grossOrNetCents);
  const vat = Math.round(net * rate);
  return { netCents: net, vatCents: vat, grossCents: net + vat };
}

async function nextInvoiceNo(sql: Awaited<ReturnType<typeof getSql>>): Promise<string> {
  const rows = await sql`
    update tax_invoice_seq set next_no = next_no + 1 where id = 1
    returning next_no - 1 as n
  `;
  const n = num(rows[0]?.n) || 1;
  const y = new Date().getFullYear();
  return `LL-${y}-${String(n).padStart(6, "0")}`;
}

export function renderTaxReceiptHtml(input: {
  invoiceNo: string;
  issuedAt: string;
  company: TaxSettings;
  buyerName: string;
  buyerEmail: string;
  buyerPin: string;
  description: string;
  currency: string;
  netCents: number;
  vatCents: number;
  grossCents: number;
  vatRateBps: number;
  etimsCu?: string;
  etimsQr?: string;
  paymentMethod?: string;
  paymentRef?: string;
}): string {
  const c = input.company;
  const money = (cents: number) =>
    `${input.currency} ${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const ratePct = (input.vatRateBps / 100).toFixed(2);
  const logo = c.companyLogoUrl
    ? `<img src="${c.companyLogoUrl}" alt="Logo" style="max-height:56px;max-width:160px"/>`
    : "";
  const stamp = c.companyStampUrl
    ? `<img src="${c.companyStampUrl}" alt="Official stamp" style="max-height:90px;max-width:120px;opacity:0.9"/>`
    : `<div style="border:2px solid #8B1A2B;color:#8B1A2B;padding:8px 12px;font-size:11px;font-weight:700;transform:rotate(-8deg);display:inline-block">PAID · TAX INVOICE</div>`;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><title>Tax Invoice ${input.invoiceNo}</title>
<style>
  body{font-family:Segoe UI,Arial,sans-serif;color:#111;font-size:12px;margin:0;background:#f6f6f6}
  .sheet{max-width:640px;margin:16px auto;background:#fff;padding:28px 32px;border:1px solid #ddd}
  .top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:2px solid #111;padding-bottom:12px}
  h1{font-size:18px;margin:0 0 4px;letter-spacing:0.04em}
  .muted{color:#555}
  table{width:100%;border-collapse:collapse;margin-top:16px}
  th,td{text-align:left;padding:8px;border-bottom:1px solid #eee}
  th{background:#fafafa;font-size:11px;text-transform:uppercase;letter-spacing:0.04em}
  .totals td{border:none;padding:4px 8px}
  .stamp-wrap{margin-top:24px;display:flex;justify-content:flex-end;align-items:flex-end;gap:24px}
  .foot{margin-top:20px;font-size:10px;color:#666;border-top:1px solid #eee;padding-top:10px}
</style></head><body>
<div class="sheet">
  <div class="top">
    <div>
      ${logo}
      <h1>TAX INVOICE</h1>
      <p style="margin:0;font-weight:700">${c.companyLegalName || "LedgerlinePress"}</p>
      <p class="muted" style="margin:4px 0 0;white-space:pre-line">${c.companyAddress || ""}</p>
      <p class="muted" style="margin:4px 0 0">KRA PIN: ${c.kraPin || "—"} ${c.kraVatNumber ? `· VAT: ${c.kraVatNumber}` : ""}</p>
    </div>
    <div style="text-align:right">
      <p style="margin:0"><strong>Invoice No.</strong> ${input.invoiceNo}</p>
      <p class="muted" style="margin:4px 0 0">${input.issuedAt}</p>
      ${input.etimsCu ? `<p class="muted" style="margin:4px 0 0">eTIMS CU: ${input.etimsCu}</p>` : ""}
    </div>
  </div>
  <p style="margin:16px 0 4px"><strong>Bill to</strong></p>
  <p style="margin:0">${input.buyerName || "Customer"}</p>
  <p class="muted" style="margin:2px 0">${input.buyerEmail || ""}</p>
  ${input.buyerPin ? `<p class="muted" style="margin:2px 0">Buyer PIN: ${input.buyerPin}</p>` : ""}
  <table>
    <thead><tr><th>Description</th><th>Qty</th><th>Tax</th><th>Amount</th></tr></thead>
    <tbody>
      <tr>
        <td>${input.description || "Services"}</td>
        <td>1</td>
        <td>VAT ${ratePct}%</td>
        <td>${money(input.netCents)}</td>
      </tr>
    </tbody>
  </table>
  <table class="totals" style="width:240px;margin-left:auto;margin-top:12px">
    <tr><td class="muted">Net (excl. VAT)</td><td style="text-align:right">${money(input.netCents)}</td></tr>
    <tr><td class="muted">VAT ${ratePct}%</td><td style="text-align:right">${money(input.vatCents)}</td></tr>
    <tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${money(input.grossCents)}</strong></td></tr>
  </table>
  ${input.paymentMethod ? `<p class="muted" style="margin-top:12px">Payment: ${input.paymentMethod}${input.paymentRef ? ` · Ref ${input.paymentRef}` : ""}</p>` : ""}
  <div class="stamp-wrap">
    <div>
      <p class="muted" style="margin:0 0 6px">Authorised receipt</p>
      ${stamp}
    </div>
  </div>
  ${input.etimsQr ? `<p class="muted" style="margin-top:12px;word-break:break-all">eTIMS verify: ${input.etimsQr}</p>` : ""}
  <div class="foot">
    This is a computer-generated tax invoice. VAT is charged under the Value Added Tax Act (Kenya) at the rate configured by the supplier.
    Electronic tax invoices may be transmitted to KRA eTIMS when enabled by LedgerlinePress. Confirm compliance with your tax advisor.
  </div>
</div>
</body></html>`;
}

export async function issueTaxInvoiceForServiceOrder(orderId: string): Promise<{ invoiceId: string; invoiceNo: string } | null> {
  const sql = await getSql();
  const tax = await getTaxSettings();
  if (!tax.taxEnabled) return null;

  const existing = await sql`select id, invoice_no from tax_invoices where order_id = ${orderId} limit 1`;
  if (existing[0]) return { invoiceId: text(existing[0].id), invoiceNo: text(existing[0].invoice_no) };

  const orders = await sql`
    select o.*, s.title as service_title
    from service_orders o
    left join premium_services s on s.id = o.service_id
    where o.id = ${orderId}
  `;
  if (!orders[0]) return null;
  const o = orders[0];
  const split = splitVat(num(o.amount_cents), tax.vatRateBps, tax.pricesIncludeVat);
  const invoiceNo = await nextInvoiceNo(sql);
  const id = crypto.randomUUID();
  const issuedAt = new Date().toISOString();
  const html = renderTaxReceiptHtml({
    invoiceNo,
    issuedAt: issuedAt.slice(0, 19).replace("T", " "),
    company: tax,
    buyerName: text(o.customer_name),
    buyerEmail: text(o.customer_email),
    buyerPin: "",
    description: text(o.service_title) || "Premium service",
    currency: text(o.currency) || "KES",
    ...split,
    vatRateBps: tax.vatRateBps,
    paymentMethod: text(o.payment_method),
    paymentRef: text(o.payment_ref),
  });

  let status = "issued";
  await sql`
    insert into tax_invoices (
      id, invoice_no, order_id, kind, buyer_name, buyer_email, description,
      currency, net_cents, vat_cents, gross_cents, vat_rate_bps, status, receipt_html
    ) values (
      ${id}, ${invoiceNo}, ${orderId}, 'service',
      ${text(o.customer_name)}, ${text(o.customer_email)},
      ${text(o.service_title) || "Premium service"},
      ${text(o.currency) || "KES"},
      ${split.netCents}, ${split.vatCents}, ${split.grossCents}, ${tax.vatRateBps},
      ${status}, ${html}
    )
  `;

  if (tax.receiptEmailEnabled && text(o.customer_email)) {
    try {
      await sendReceiptEmail(tax, text(o.customer_email), invoiceNo, html);
      await sql`update tax_invoices set status = 'emailed', emailed_at = now() where id = ${id}`;
    } catch (e) {
      console.error("[tax] email receipt", e);
    }
  }

  if (tax.etimsEnabled) {
    if (tax.etimsAutoSubmit) {
      try {
        await submitInvoiceToEtims(id);
      } catch (e) {
        console.error("[tax] etims auto", e);
      }
    } else {
      await sql`update tax_invoices set status = 'etims_pending' where id = ${id}`;
    }
  }

  return { invoiceId: id, invoiceNo };
}

/** Hook after service order marked paid */
export async function onServiceOrderPaid(orderId: string): Promise<void> {
  try {
    await issueTaxInvoiceForServiceOrder(orderId);
  } catch (e) {
    console.error("[tax] onServiceOrderPaid", e);
  }
}

async function sendReceiptEmail(tax: TaxSettings, to: string, invoiceNo: string, html: string): Promise<void> {
  if (!tax.smtpHost || !tax.smtpFromEmail) {
    console.warn("[tax] SMTP not configured — receipt not emailed");
    return;
  }
  // Lightweight SMTP via nodemailer if available, else log
  try {
    const nodemailer = await import("nodemailer").catch(() => null);
    if (!nodemailer) {
      console.warn("[tax] nodemailer not installed — store receipt only");
      return;
    }
    const sql = await getSql();
    const rows = await sql`select smtp_password, smtp_secure from site_settings where id = 1`;
    const pass = text(rows[0]?.smtp_password);
    const secure = flag(rows[0]?.smtp_secure);
    const transport = nodemailer.createTransport({
      host: tax.smtpHost,
      port: tax.smtpPort || 587,
      secure,
      auth: tax.smtpUser ? { user: tax.smtpUser, pass } : undefined,
    });
    await transport.sendMail({
      from: `"${tax.smtpFromName || tax.companyLegalName || "LedgerlinePress"}" <${tax.smtpFromEmail}>`,
      to,
      subject: `Tax Invoice ${invoiceNo} — ${tax.companyLegalName || "LedgerlinePress"}`,
      html,
    });
  } catch (e) {
    console.error("[tax] sendMail", e);
    throw e;
  }
}

/**
 * Submit invoice to KRA eTIMS API when credentials are configured.
 * Payload shape follows common OSCU sales-transaction fields; adjust to your
 * approved KRA integration specification after OSCU/VSCU onboarding.
 */
export async function submitInvoiceToEtims(invoiceId: string): Promise<{ ok: boolean; detail: string }> {
  const sql = await getSql();
  const tax = await getTaxSettings();
  if (!tax.etimsEnabled) return { ok: false, detail: "eTIMS disabled" };
  const rows = await sql`select * from tax_invoices where id = ${invoiceId}`;
  if (!rows[0]) return { ok: false, detail: "Invoice not found" };
  const inv = rows[0];

  const rowsCred = await sql`select etims_password from site_settings where id = 1`;
  const password = text(rowsCred[0]?.etims_password);

  const payload = {
    tin: tax.kraPin,
    bhfId: tax.etimsBranchId || "00",
    invcNo: text(inv.invoice_no),
    salesDt: new Date().toISOString().slice(0, 10).replace(/-/g, ""),
    totItemCnt: 1,
    taxblAmtA: num(inv.net_cents) / 100,
    taxAmtA: num(inv.vat_cents) / 100,
    totTaxblAmt: num(inv.net_cents) / 100,
    totTaxAmt: num(inv.vat_cents) / 100,
    totAmt: num(inv.gross_cents) / 100,
    itemList: [
      {
        itemSeq: 1,
        itemNm: text(inv.description).slice(0, 200),
        qty: 1,
        prc: num(inv.net_cents) / 100,
        splyAmt: num(inv.net_cents) / 100,
        taxTyCd: "B", // standard rated — confirm with KRA codes for your registration
        taxAmt: num(inv.vat_cents) / 100,
      },
    ],
    custNm: text(inv.buyer_name),
    remark: "Ledgerline service invoice",
  };

  // If credentials incomplete, queue as pending for admin
  if (!tax.etimsUsername || !password) {
    await sql`
      update tax_invoices set
        status = 'etims_pending',
        etims_payload = ${JSON.stringify(payload)}::jsonb
      where id = ${invoiceId}
    `;
    return { ok: false, detail: "eTIMS credentials missing — queued as pending" };
  }

  try {
    const base = tax.etimsApiBase.replace(/\/$/, "");
    // Auth + sales endpoints vary by OSCU/VSCU; this is a best-effort connector.
    const authRes = await fetch(`${base}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: tax.etimsUsername, password }),
    }).catch(() => null);

    let token = "";
    if (authRes && authRes.ok) {
      const authJson = (await authRes.json()) as { access_token?: string };
      token = authJson.access_token || "";
    }

    const submitRes = await fetch(`${base}/sales/sendSalesTrns`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    const responseBody = await submitRes.json().catch(() => ({}));
    if (!submitRes.ok) {
      await sql`
        update tax_invoices set
          status = 'etims_failed',
          etims_payload = ${JSON.stringify(payload)}::jsonb,
          etims_response = ${JSON.stringify(responseBody)}::jsonb
        where id = ${invoiceId}
      `;
      return { ok: false, detail: `eTIMS rejected: ${submitRes.status}` };
    }

    const cu = text((responseBody as any).intrlData || (responseBody as any).cuInvoiceNo || (responseBody as any).resultCd);
    const qr = text((responseBody as any).qrCodeUrl || (responseBody as any).qrCode);
    await sql`
      update tax_invoices set
        status = 'etims_submitted',
        etims_cu_invoice = ${cu},
        etims_qr = ${qr},
        etims_payload = ${JSON.stringify(payload)}::jsonb,
        etims_response = ${JSON.stringify(responseBody)}::jsonb,
        etims_submitted_at = now()
      where id = ${invoiceId}
    `;
    return { ok: true, detail: "Submitted to eTIMS" };
  } catch (e) {
    await sql`
      update tax_invoices set
        status = 'etims_failed',
        etims_payload = ${JSON.stringify(payload)}::jsonb,
        etims_response = ${JSON.stringify({ error: String(e) })}::jsonb
      where id = ${invoiceId}
    `;
    return { ok: false, detail: String(e) };
  }
}

// Hook into mark paid
export async function markServiceOrderPaidWithTax(input: {
  orderId: string;
  paymentMethod: string;
  paymentRef: string;
}): Promise<void> {
  const { markServiceOrderPaid } = await import("./services");
  await markServiceOrderPaid(input);
  await onServiceOrderPaid(input.orderId);
}

export const taxSettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    return getTaxSettings();
  });

export const listTaxInvoicesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    const inv = await sql`
      select id, invoice_no, order_id, buyer_name, buyer_email, description,
             currency, net_cents, vat_cents, gross_cents, status, etims_cu_invoice, created_at
      from tax_invoices order by created_at desc limit 100
    `;
    return inv.map((r: Record<string, any>) => ({
      id: text(r.id),
      invoiceNo: text(r.invoice_no),
      orderId: text(r.order_id),
      buyerName: text(r.buyer_name),
      buyerEmail: text(r.buyer_email),
      description: text(r.description),
      currency: text(r.currency),
      netCents: num(r.net_cents),
      vatCents: num(r.vat_cents),
      grossCents: num(r.gross_cents),
      status: text(r.status),
      etimsCu: text(r.etims_cu_invoice),
      createdAt: text(r.created_at),
    }));
  });

export const submitEtimsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { invoiceId: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    return submitInvoiceToEtims(data.invoiceId);
  });

export const resendReceiptFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { invoiceId: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    const inv = await sql`select * from tax_invoices where id = ${data.invoiceId}`;
    if (!inv[0]) throw new Error("Invoice not found");
    const tax = await getTaxSettings();
    await sendReceiptEmail(tax, text(inv[0].buyer_email), text(inv[0].invoice_no), text(inv[0].receipt_html));
    await sql`update tax_invoices set status = 'emailed', emailed_at = now() where id = ${data.invoiceId}`;
    return { ok: true };
  });

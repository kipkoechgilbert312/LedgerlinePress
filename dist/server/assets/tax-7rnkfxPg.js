import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-xlfG-JoR.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/tax.ts?tss-serverfn-split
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
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function getTaxSettings() {
	const r = (await (await getSql())`
    select
      tax_enabled, tax_vat_rate_bps, tax_prices_include_vat,
      kra_pin, kra_vat_number, company_legal_name, company_address,
      company_logo_url, company_stamp_url, receipt_email_enabled,
      etims_enabled, etims_auto_submit, etims_api_base, etims_username,
      etims_password, etims_branch_id, etims_device_serial,
      smtp_host, smtp_port, smtp_user, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `)[0] || {};
	return {
		taxEnabled: r.tax_enabled === void 0 || r.tax_enabled === null ? true : flag(r.tax_enabled),
		vatRateBps: num(r.tax_vat_rate_bps) || 1600,
		pricesIncludeVat: r.tax_prices_include_vat === void 0 || r.tax_prices_include_vat === null ? true : flag(r.tax_prices_include_vat),
		kraPin: text(r.kra_pin),
		kraVatNumber: text(r.kra_vat_number),
		companyLegalName: text(r.company_legal_name),
		companyAddress: text(r.company_address),
		companyLogoUrl: text(r.company_logo_url),
		companyStampUrl: text(r.company_stamp_url),
		receiptEmailEnabled: r.receipt_email_enabled === void 0 || r.receipt_email_enabled === null ? true : flag(r.receipt_email_enabled),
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
		smtpFromName: text(r.smtp_from_name)
	};
}
async function sendReceiptEmail(tax, to, invoiceNo, html) {
	if (!tax.smtpHost || !tax.smtpFromEmail) {
		console.warn("[tax] SMTP not configured — receipt not emailed");
		return;
	}
	try {
		const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default)).catch(() => null);
		if (!nodemailer) {
			console.warn("[tax] nodemailer not installed — store receipt only");
			return;
		}
		const rows = await (await getSql())`select smtp_password, smtp_secure from site_settings where id = 1`;
		const pass = text(rows[0]?.smtp_password);
		const secure = flag(rows[0]?.smtp_secure);
		await nodemailer.createTransport({
			host: tax.smtpHost,
			port: tax.smtpPort || 587,
			secure,
			auth: tax.smtpUser ? {
				user: tax.smtpUser,
				pass
			} : void 0
		}).sendMail({
			from: `"${tax.smtpFromName || tax.companyLegalName || "LedgerlinePress"}" <${tax.smtpFromEmail}>`,
			to,
			subject: `Tax Invoice ${invoiceNo} — ${tax.companyLegalName || "LedgerlinePress"}`,
			html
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
async function submitInvoiceToEtims(invoiceId) {
	const sql = await getSql();
	const tax = await getTaxSettings();
	if (!tax.etimsEnabled) return {
		ok: false,
		detail: "eTIMS disabled"
	};
	const rows = await sql`select * from tax_invoices where id = ${invoiceId}`;
	if (!rows[0]) return {
		ok: false,
		detail: "Invoice not found"
	};
	const inv = rows[0];
	const password = text((await sql`select etims_password from site_settings where id = 1`)[0]?.etims_password);
	const payload = {
		tin: tax.kraPin,
		bhfId: tax.etimsBranchId || "00",
		invcNo: text(inv.invoice_no),
		salesDt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, ""),
		totItemCnt: 1,
		taxblAmtA: num(inv.net_cents) / 100,
		taxAmtA: num(inv.vat_cents) / 100,
		totTaxblAmt: num(inv.net_cents) / 100,
		totTaxAmt: num(inv.vat_cents) / 100,
		totAmt: num(inv.gross_cents) / 100,
		itemList: [{
			itemSeq: 1,
			itemNm: text(inv.description).slice(0, 200),
			qty: 1,
			prc: num(inv.net_cents) / 100,
			splyAmt: num(inv.net_cents) / 100,
			taxTyCd: "B",
			taxAmt: num(inv.vat_cents) / 100
		}],
		custNm: text(inv.buyer_name),
		remark: "Ledgerline service invoice"
	};
	if (!tax.etimsUsername || !password) {
		await sql`
      update tax_invoices set
        status = 'etims_pending',
        etims_payload = ${JSON.stringify(payload)}::jsonb
      where id = ${invoiceId}
    `;
		return {
			ok: false,
			detail: "eTIMS credentials missing — queued as pending"
		};
	}
	try {
		const base = tax.etimsApiBase.replace(/\/$/, "");
		const authRes = await fetch(`${base}/oauth/token`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username: tax.etimsUsername,
				password
			})
		}).catch(() => null);
		let token = "";
		if (authRes && authRes.ok) token = (await authRes.json()).access_token || "";
		const submitRes = await fetch(`${base}/sales/sendSalesTrns`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...token ? { Authorization: `Bearer ${token}` } : {}
			},
			body: JSON.stringify(payload)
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
			return {
				ok: false,
				detail: `eTIMS rejected: ${submitRes.status}`
			};
		}
		await sql`
      update tax_invoices set
        status = 'etims_submitted',
        etims_cu_invoice = ${text(responseBody.intrlData || responseBody.cuInvoiceNo || responseBody.resultCd)},
        etims_qr = ${text(responseBody.qrCodeUrl || responseBody.qrCode)},
        etims_payload = ${JSON.stringify(payload)}::jsonb,
        etims_response = ${JSON.stringify(responseBody)}::jsonb,
        etims_submitted_at = now()
      where id = ${invoiceId}
    `;
		return {
			ok: true,
			detail: "Submitted to eTIMS"
		};
	} catch (e) {
		await sql`
      update tax_invoices set
        status = 'etims_failed',
        etims_payload = ${JSON.stringify(payload)}::jsonb,
        etims_response = ${JSON.stringify({ error: String(e) })}::jsonb
      where id = ${invoiceId}
    `;
		return {
			ok: false,
			detail: String(e)
		};
	}
}
var taxSettingsFn_createServerFn_handler = createServerRpc({
	id: "4daefb681c0e78db21bf937ab64dc12d68add101369ba89d2b7b979bc9f28203",
	name: "taxSettingsFn",
	filename: "src/lib/news/tax.ts"
}, (opts) => taxSettingsFn.__executeServer(opts));
var taxSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(taxSettingsFn_createServerFn_handler, async ({ context }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	return getTaxSettings();
});
var listTaxInvoicesFn_createServerFn_handler = createServerRpc({
	id: "76edb70a9bedb86d4f5fa61cba7fc27e96e79cd34c4fc725e813c12a6ace79d6",
	name: "listTaxInvoicesFn",
	filename: "src/lib/news/tax.ts"
}, (opts) => listTaxInvoicesFn.__executeServer(opts));
var listTaxInvoicesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listTaxInvoicesFn_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const rows = await sql`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	return (await sql`
      select id, invoice_no, order_id, buyer_name, buyer_email, description,
             currency, net_cents, vat_cents, gross_cents, status, etims_cu_invoice, created_at
      from tax_invoices order by created_at desc limit 100
    `).map((r) => ({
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
		createdAt: text(r.created_at)
	}));
});
var submitEtimsFn_createServerFn_handler = createServerRpc({
	id: "1ab68ca343b8f7c4d24db7ea033bbf46b442c24c5e8f5d3d56886af2789561ff",
	name: "submitEtimsFn",
	filename: "src/lib/news/tax.ts"
}, (opts) => submitEtimsFn.__executeServer(opts));
var submitEtimsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(submitEtimsFn_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	return submitInvoiceToEtims(data.invoiceId);
});
var resendReceiptFn_createServerFn_handler = createServerRpc({
	id: "181dabd3fa9de328407e319fc2a3ef96d50d9cf0306cd9254b7a4f0136f33208",
	name: "resendReceiptFn",
	filename: "src/lib/news/tax.ts"
}, (opts) => resendReceiptFn.__executeServer(opts));
var resendReceiptFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(resendReceiptFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const rows = await sql`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	const inv = await sql`select * from tax_invoices where id = ${data.invoiceId}`;
	if (!inv[0]) throw new Error("Invoice not found");
	await sendReceiptEmail(await getTaxSettings(), text(inv[0].buyer_email), text(inv[0].invoice_no), text(inv[0].receipt_html));
	await sql`update tax_invoices set status = 'emailed', emailed_at = now() where id = ${data.invoiceId}`;
	return { ok: true };
});
//#endregion
export { listTaxInvoicesFn_createServerFn_handler, resendReceiptFn_createServerFn_handler, submitEtimsFn_createServerFn_handler, taxSettingsFn_createServerFn_handler };

//# sourceMappingURL=tax-7rnkfxPg.js.map
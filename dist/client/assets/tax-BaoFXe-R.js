const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/nodemailer-CTC9WsCE.js","assets/rolldown-runtime-B0Z9INg1.js","assets/__vite-browser-external-CV6URZNE.js","assets/services-WiPWCryi.js","assets/createServerFn-BoRI-Y1l.js","assets/not-found-DIgawKw1.js","assets/redirect-DmtLUW0N.js","assets/invariant-DEEwAagU.js","assets/qss-JC7fkHHg.js","assets/preload-helper-BLdHbfdN.js","assets/middleware-LnE_KIyF.js","assets/db-U7XQFln_.js"])))=>i.map(i=>d[i]);
import{a as e,r as t}from"./rolldown-runtime-B0Z9INg1.js";import{n,t as r}from"./createServerFn-BoRI-Y1l.js";import{t as i}from"./preload-helper-BLdHbfdN.js";import{t as a}from"./middleware-LnE_KIyF.js";import{t as o}from"./db-U7XQFln_.js";var s=t({getTaxSettings:()=>d,issueTaxInvoiceForServiceOrder:()=>h,listTaxInvoicesFn:()=>x,markServiceOrderPaidWithTax:()=>y,onServiceOrderPaid:()=>g,renderTaxReceiptHtml:()=>m,resendReceiptFn:()=>C,splitVat:()=>f,submitEtimsFn:()=>S,submitInvoiceToEtims:()=>v,taxSettingsFn:()=>b});function c(e){return e==null?``:String(e)}function l(e){let t=typeof e==`number`?e:Number(e);return Number.isFinite(t)?t:0}function u(e){return e===!0||e===`t`||e===`true`||e===1}async function d(){let e=(await(await o())`
    select
      tax_enabled, tax_vat_rate_bps, tax_prices_include_vat,
      kra_pin, kra_vat_number, company_legal_name, company_address,
      company_logo_url, company_stamp_url, receipt_email_enabled,
      etims_enabled, etims_auto_submit, etims_api_base, etims_username,
      etims_password, etims_branch_id, etims_device_serial,
      smtp_host, smtp_port, smtp_user, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `)[0]||{};return{taxEnabled:e.tax_enabled===void 0||e.tax_enabled===null||u(e.tax_enabled),vatRateBps:l(e.tax_vat_rate_bps)||1600,pricesIncludeVat:e.tax_prices_include_vat===void 0||e.tax_prices_include_vat===null||u(e.tax_prices_include_vat),kraPin:c(e.kra_pin),kraVatNumber:c(e.kra_vat_number),companyLegalName:c(e.company_legal_name),companyAddress:c(e.company_address),companyLogoUrl:c(e.company_logo_url),companyStampUrl:c(e.company_stamp_url),receiptEmailEnabled:e.receipt_email_enabled===void 0||e.receipt_email_enabled===null||u(e.receipt_email_enabled),etimsEnabled:u(e.etims_enabled),etimsAutoSubmit:u(e.etims_auto_submit),etimsApiBase:c(e.etims_api_base)||`https://etims-api-sbx.kra.go.ke`,etimsUsername:c(e.etims_username),etimsPasswordSet:!!c(e.etims_password),etimsBranchId:c(e.etims_branch_id)||`00`,etimsDeviceSerial:c(e.etims_device_serial),smtpHost:c(e.smtp_host),smtpPort:l(e.smtp_port)||587,smtpUser:c(e.smtp_user),smtpFromEmail:c(e.smtp_from_email),smtpFromName:c(e.smtp_from_name)}}function f(e,t,n){let r=Math.max(0,t)/1e4;if(n){let t=Math.round(e),n=r>0?Math.round(t/(1+r)):t;return{netCents:n,vatCents:t-n,grossCents:t}}let i=Math.round(e),a=Math.round(i*r);return{netCents:i,vatCents:a,grossCents:i+a}}async function p(e){let t=l((await e`
    update tax_invoice_seq set next_no = next_no + 1 where id = 1
    returning next_no - 1 as n
  `)[0]?.n)||1;return`LL-${new Date().getFullYear()}-${String(t).padStart(6,`0`)}`}function m(e){let t=e.company,n=t=>`${e.currency} ${(t/100).toLocaleString(void 0,{minimumFractionDigits:2,maximumFractionDigits:2})}`,r=(e.vatRateBps/100).toFixed(2),i=t.companyLogoUrl?`<img src="${t.companyLogoUrl}" alt="Logo" style="max-height:56px;max-width:160px"/>`:``,a=t.companyStampUrl?`<img src="${t.companyStampUrl}" alt="Official stamp" style="max-height:90px;max-width:120px;opacity:0.9"/>`:`<div style="border:2px solid #8B1A2B;color:#8B1A2B;padding:8px 12px;font-size:11px;font-weight:700;transform:rotate(-8deg);display:inline-block">PAID · TAX INVOICE</div>`;return`<!DOCTYPE html>
<html><head><meta charset="utf-8"/><title>Tax Invoice ${e.invoiceNo}</title>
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
      ${i}
      <h1>TAX INVOICE</h1>
      <p style="margin:0;font-weight:700">${t.companyLegalName||`LedgerlinePress`}</p>
      <p class="muted" style="margin:4px 0 0;white-space:pre-line">${t.companyAddress||``}</p>
      <p class="muted" style="margin:4px 0 0">KRA PIN: ${t.kraPin||`—`} ${t.kraVatNumber?`· VAT: ${t.kraVatNumber}`:``}</p>
    </div>
    <div style="text-align:right">
      <p style="margin:0"><strong>Invoice No.</strong> ${e.invoiceNo}</p>
      <p class="muted" style="margin:4px 0 0">${e.issuedAt}</p>
      ${e.etimsCu?`<p class="muted" style="margin:4px 0 0">eTIMS CU: ${e.etimsCu}</p>`:``}
    </div>
  </div>
  <p style="margin:16px 0 4px"><strong>Bill to</strong></p>
  <p style="margin:0">${e.buyerName||`Customer`}</p>
  <p class="muted" style="margin:2px 0">${e.buyerEmail||``}</p>
  ${e.buyerPin?`<p class="muted" style="margin:2px 0">Buyer PIN: ${e.buyerPin}</p>`:``}
  <table>
    <thead><tr><th>Description</th><th>Qty</th><th>Tax</th><th>Amount</th></tr></thead>
    <tbody>
      <tr>
        <td>${e.description||`Services`}</td>
        <td>1</td>
        <td>VAT ${r}%</td>
        <td>${n(e.netCents)}</td>
      </tr>
    </tbody>
  </table>
  <table class="totals" style="width:240px;margin-left:auto;margin-top:12px">
    <tr><td class="muted">Net (excl. VAT)</td><td style="text-align:right">${n(e.netCents)}</td></tr>
    <tr><td class="muted">VAT ${r}%</td><td style="text-align:right">${n(e.vatCents)}</td></tr>
    <tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${n(e.grossCents)}</strong></td></tr>
  </table>
  ${e.paymentMethod?`<p class="muted" style="margin-top:12px">Payment: ${e.paymentMethod}${e.paymentRef?` · Ref ${e.paymentRef}`:``}</p>`:``}
  <div class="stamp-wrap">
    <div>
      <p class="muted" style="margin:0 0 6px">Authorised receipt</p>
      ${a}
    </div>
  </div>
  ${e.etimsQr?`<p class="muted" style="margin-top:12px;word-break:break-all">eTIMS verify: ${e.etimsQr}</p>`:``}
  <div class="foot">
    This is a computer-generated tax invoice. VAT is charged under the Value Added Tax Act (Kenya) at the rate configured by the supplier.
    Electronic tax invoices may be transmitted to KRA eTIMS when enabled by LedgerlinePress. Confirm compliance with your tax advisor.
  </div>
</div>
</body></html>`}async function h(e){let t=await o(),n=await d();if(!n.taxEnabled)return null;let r=await t`select id, invoice_no from tax_invoices where order_id = ${e} limit 1`;if(r[0])return{invoiceId:c(r[0].id),invoiceNo:c(r[0].invoice_no)};let i=await t`
    select o.*, s.title as service_title
    from service_orders o
    left join premium_services s on s.id = o.service_id
    where o.id = ${e}
  `;if(!i[0])return null;let a=i[0],s=f(l(a.amount_cents),n.vatRateBps,n.pricesIncludeVat),u=await p(t),h=crypto.randomUUID(),g=m({invoiceNo:u,issuedAt:new Date().toISOString().slice(0,19).replace(`T`,` `),company:n,buyerName:c(a.customer_name),buyerEmail:c(a.customer_email),buyerPin:``,description:c(a.service_title)||`Premium service`,currency:c(a.currency)||`KES`,...s,vatRateBps:n.vatRateBps,paymentMethod:c(a.payment_method),paymentRef:c(a.payment_ref)});if(await t`
    insert into tax_invoices (
      id, invoice_no, order_id, kind, buyer_name, buyer_email, description,
      currency, net_cents, vat_cents, gross_cents, vat_rate_bps, status, receipt_html
    ) values (
      ${h}, ${u}, ${e}, 'service',
      ${c(a.customer_name)}, ${c(a.customer_email)},
      ${c(a.service_title)||`Premium service`},
      ${c(a.currency)||`KES`},
      ${s.netCents}, ${s.vatCents}, ${s.grossCents}, ${n.vatRateBps},
      ${`issued`}, ${g}
    )
  `,n.receiptEmailEnabled&&c(a.customer_email))try{await _(n,c(a.customer_email),u,g),await t`update tax_invoices set status = 'emailed', emailed_at = now() where id = ${h}`}catch(e){console.error(`[tax] email receipt`,e)}if(n.etimsEnabled){if(n.etimsAutoSubmit)try{await v(h)}catch(e){console.error(`[tax] etims auto`,e)}else await t`update tax_invoices set status = 'etims_pending' where id = ${h}`}return{invoiceId:h,invoiceNo:u}}async function g(e){try{await h(e)}catch(e){console.error(`[tax] onServiceOrderPaid`,e)}}async function _(t,n,r,a){if(!t.smtpHost||!t.smtpFromEmail)console.warn(`[tax] SMTP not configured — receipt not emailed`);else try{let s=await i(()=>import(`./nodemailer-CTC9WsCE.js`).then(t=>e(t.default,1)),__vite__mapDeps([0,1,2])).catch(()=>null);if(!s){console.warn(`[tax] nodemailer not installed — store receipt only`);return}let l=await(await o())`select smtp_password, smtp_secure from site_settings where id = 1`,d=c(l[0]?.smtp_password),f=u(l[0]?.smtp_secure);await s.createTransport({host:t.smtpHost,port:t.smtpPort||587,secure:f,auth:t.smtpUser?{user:t.smtpUser,pass:d}:void 0}).sendMail({from:`"${t.smtpFromName||t.companyLegalName||`LedgerlinePress`}" <${t.smtpFromEmail}>`,to:n,subject:`Tax Invoice ${r} — ${t.companyLegalName||`LedgerlinePress`}`,html:a})}catch(e){throw console.error(`[tax] sendMail`,e),e}}async function v(e){let t=await o(),n=await d();if(!n.etimsEnabled)return{ok:!1,detail:`eTIMS disabled`};let r=await t`select * from tax_invoices where id = ${e}`;if(!r[0])return{ok:!1,detail:`Invoice not found`};let i=r[0],a=c((await t`select etims_password from site_settings where id = 1`)[0]?.etims_password),s={tin:n.kraPin,bhfId:n.etimsBranchId||`00`,invcNo:c(i.invoice_no),salesDt:new Date().toISOString().slice(0,10).replace(/-/g,``),totItemCnt:1,taxblAmtA:l(i.net_cents)/100,taxAmtA:l(i.vat_cents)/100,totTaxblAmt:l(i.net_cents)/100,totTaxAmt:l(i.vat_cents)/100,totAmt:l(i.gross_cents)/100,itemList:[{itemSeq:1,itemNm:c(i.description).slice(0,200),qty:1,prc:l(i.net_cents)/100,splyAmt:l(i.net_cents)/100,taxTyCd:`B`,taxAmt:l(i.vat_cents)/100}],custNm:c(i.buyer_name),remark:`Ledgerline service invoice`};if(!n.etimsUsername||!a)return await t`
      update tax_invoices set
        status = 'etims_pending',
        etims_payload = ${JSON.stringify(s)}::jsonb
      where id = ${e}
    `,{ok:!1,detail:`eTIMS credentials missing — queued as pending`};try{let r=n.etimsApiBase.replace(/\/$/,``),i=await fetch(`${r}/oauth/token`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({username:n.etimsUsername,password:a})}).catch(()=>null),o=``;i&&i.ok&&(o=(await i.json()).access_token||``);let l=await fetch(`${r}/sales/sendSalesTrns`,{method:`POST`,headers:{"Content-Type":`application/json`,...o?{Authorization:`Bearer ${o}`}:{}},body:JSON.stringify(s)}),u=await l.json().catch(()=>({}));return l.ok?(await t`
      update tax_invoices set
        status = 'etims_submitted',
        etims_cu_invoice = ${c(u.intrlData||u.cuInvoiceNo||u.resultCd)},
        etims_qr = ${c(u.qrCodeUrl||u.qrCode)},
        etims_payload = ${JSON.stringify(s)}::jsonb,
        etims_response = ${JSON.stringify(u)}::jsonb,
        etims_submitted_at = now()
      where id = ${e}
    `,{ok:!0,detail:`Submitted to eTIMS`}):(await t`
        update tax_invoices set
          status = 'etims_failed',
          etims_payload = ${JSON.stringify(s)}::jsonb,
          etims_response = ${JSON.stringify(u)}::jsonb
        where id = ${e}
      `,{ok:!1,detail:`eTIMS rejected: ${l.status}`})}catch(n){return await t`
      update tax_invoices set
        status = 'etims_failed',
        etims_payload = ${JSON.stringify(s)}::jsonb,
        etims_response = ${JSON.stringify({error:String(n)})}::jsonb
      where id = ${e}
    `,{ok:!1,detail:String(n)}}}async function y(e){let{markServiceOrderPaid:t}=await i(async()=>{let{markServiceOrderPaid:e}=await import(`./services-WiPWCryi.js`).then(e=>e.m);return{markServiceOrderPaid:e}},__vite__mapDeps([3,1,4,5,6,7,8,9,10,2,11]));await t(e),await g(e.orderId)}var b=r({method:`GET`}).middleware([a]).handler(n(`4daefb681c0e78db21bf937ab64dc12d68add101369ba89d2b7b979bc9f28203`)),x=r({method:`GET`}).middleware([a]).handler(n(`76edb70a9bedb86d4f5fa61cba7fc27e96e79cd34c4fc725e813c12a6ace79d6`)),S=r({method:`POST`}).middleware([a]).handler(n(`1ab68ca343b8f7c4d24db7ea033bbf46b442c24c5e8f5d3d56886af2789561ff`)),C=r({method:`POST`}).middleware([a]).handler(n(`181dabd3fa9de328407e319fc2a3ef96d50d9cf0306cd9254b7a4f0136f33208`));export{s as a,b as i,C as n,S as r,x as t};
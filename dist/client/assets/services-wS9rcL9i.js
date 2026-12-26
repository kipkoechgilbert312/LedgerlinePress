const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/send-auth-email-AhxJvoMP.js","assets/rolldown-runtime-B0Z9INg1.js","assets/preload-helper-BLdHbfdN.js","assets/db-D5QNYUzg.js","assets/nodemailer-CTC9WsCE.js","assets/__vite-browser-external-CV6URZNE.js","assets/tax-BxSLga51.js","assets/createServerFn-BoRI-Y1l.js","assets/not-found-DIgawKw1.js","assets/redirect-DmtLUW0N.js","assets/invariant-DEEwAagU.js","assets/qss-JC7fkHHg.js","assets/middleware-5CWbmFDq.js"])))=>i.map(i=>d[i]);
import{a as e,r as t}from"./rolldown-runtime-B0Z9INg1.js";import{n,t as r}from"./createServerFn-BoRI-Y1l.js";import{t as i}from"./preload-helper-BLdHbfdN.js";import{t as a}from"./middleware-5CWbmFDq.js";import{n as o}from"./db-D5QNYUzg.js";var s=[{id:`executive`,name:`Executive Navy`,blurb:`CEO/COO style — navy banners, key qualifications grid, accomplishment panels.`},{id:`sales`,name:`Sales & Growth`,blurb:`Color-bar sections, two-column qualifications, achievement highlights.`},{id:`hr_classic`,name:`HR Classic`,blurb:`Clean professional bars, role subsections, select accomplishments with checks.`},{id:`modern_clean`,name:`Modern Clean`,blurb:`Centered name, refined serif headings, minimal rules — general professional.`}];function c(e){return String(e||``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function l(e){return c(e).replace(/\*\*(.+?)\*\*/g,`<strong>$1</strong>`)}function u(e,t=` | `){return[e.location,e.phone,e.email,e.linkedin,e.website].filter(Boolean).map(c).join(t)}function d(e){return e?`<div class="lock-banner">PREVIEW — Pay to download a clean, watermark-free CV</div>`:``}function f(e,t,n){return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Curriculum Vitae</title>
<style>
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #1a1a1a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.lock-banner {
  background: #7f1d1d; color: #fff; text-align: center; font: 700 11px/1.4 system-ui,sans-serif;
  letter-spacing: 0.06em; padding: 8px 12px; margin-bottom: 10px;
}
${e}
@media print {
  .lock-banner { display: none !important; }
  a { color: inherit; text-decoration: none; }
}
</style>
</head>
<body>
${d(n)}
${t}
</body>
</html>`}function p(e,t={}){let n=t.roleClass||`role`,r=t.companyClass||`company`,i=t.bulletClass||``;return(e.experience||[]).map(e=>`<div class="job">${`
        <div class="job-head">
          <div>
            <div class="${r}">${c(e.company)}${e.location?` <span class="muted">· ${c(e.location)}</span>`:``}</div>
            <div class="${n}">${c(e.title)}</div>
          </div>
          <div class="dates">${c(e.start)}${e.end?` – ${c(e.end)}`:``}</div>
        </div>`}${t.showScope!==!1&&e.scope?`<p class="scope">${l(e.scope)}</p>`:``}${(e.sections||[]).filter(e=>e.heading||(e.bullets||[]).some(Boolean)).map(e=>(e.heading?`<p class="subhead">${c(e.heading)}</p>`:``)+`<ul class="${i}">${(e.bullets||[]).filter(Boolean).map(e=>`<li>${t.checkMarks?`✓ `:``}${l(e)}</li>`).join(``)}</ul>`).join(``)}${e.tools?`<p class="tools"><strong>Tools:</strong> ${c(e.tools)}</p>`:``}${(e.achievements||[]).filter(Boolean).length>0?`<p class="subhead">Selected accomplishments</p><ul class="${i}">${(e.achievements||[]).filter(Boolean).map(e=>`<li>${t.checkMarks?`✓ `:``}${l(e)}</li>`).join(``)}</ul>`:``}</div>`).join(``)}function m(e){return(e.education||[]).filter(e=>e.degree||e.school).map(e=>`<div class="edu-row"><strong>${c(e.degree)}</strong>${e.school?` | ${c(e.school)}`:``}${e.year?` | ${c(e.year)}`:``}${e.detail?`<div class="muted">${c(e.detail)}</div>`:``}</div>`).join(``)}function h(e,t=3){let n=(e||[]).filter(Boolean);return n.length?`<ul class="skills-grid cols-${t}">${n.map(e=>`<li>${c(e)}</li>`).join(``)}</ul>`:``}function g(e,t){let n=u(e),r=(e.skills||[]).filter(Boolean);return f(`
  body { font: 10.5pt/1.35 "Georgia","Times New Roman",serif; }
  .wrap { max-width: 210mm; margin: 0 auto; }
  .name { text-align: center; font-size: 22pt; font-weight: 700; letter-spacing: 0.04em; margin: 0 0 4px; text-transform: uppercase; }
  .contact { text-align: center; font-size: 9pt; color: #333; margin-bottom: 10px; }
  .banner {
    background: #0b2c5c; color: #fff; text-align: center; font: 700 11pt/1.3 system-ui,sans-serif;
    letter-spacing: 0.08em; text-transform: uppercase; padding: 10px 14px; margin: 10px 0 8px;
  }
  .banner.quote { font-style: italic; font-weight: 600; letter-spacing: 0.02em; text-transform: none; font-size: 10pt; }
  .summary { font-size: 10pt; text-align: justify; margin: 0 0 10px; }
  .section-bar {
    background: #0b2c5c; color: #fff; font: 700 10pt system-ui,sans-serif; letter-spacing: 0.1em;
    text-transform: uppercase; padding: 6px 12px; margin: 14px 0 8px;
  }
  .panel {
    background: #eef3f9; border: 1px solid #c5d4e8; padding: 10px 12px; margin: 8px 0 12px;
  }
  .panel h3 { margin: 0 0 6px; font: 700 10pt system-ui,sans-serif; color: #0b2c5c; text-transform: uppercase; letter-spacing: 0.06em; }
  .skills-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px 16px; list-style: disc; margin: 0; padding-left: 18px; font-size: 9.5pt; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
  .company { font-weight: 700; font-size: 10.5pt; }
  .role { font: 700 10pt system-ui,sans-serif; color: #0b2c5c; text-transform: uppercase; margin-top: 2px; }
  .dates { font-size: 9.5pt; white-space: nowrap; color: #333; }
  .scope { background: #eef3f9; padding: 6px 10px; margin: 6px 0; font-size: 9.5pt; border-left: 3px solid #0b2c5c; }
  .subhead { font: 700 9.5pt system-ui,sans-serif; color: #0b2c5c; text-transform: uppercase; margin: 8px 0 4px; letter-spacing: 0.04em; }
  ul { margin: 4px 0 6px; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .muted { color: #555; font-weight: 400; }
  .edu-row { margin-bottom: 4px; font-size: 10pt; }
  `,`
  <div class="wrap">
    <h1 class="name">${c(e.fullName||`Your Name`)}</h1>
    <div class="contact">${n}</div>
    ${e.headline?`<div class="banner">${c(e.headline)}</div>`:``}
    ${e.tagline?`<div class="banner quote">“${c(e.tagline)}”</div>`:``}
    ${e.summary?`<p class="summary">${l(e.summary)}</p>`:``}
    ${r.length?`<div class="panel"><h3>Key qualifications</h3>${h(r,3)}</div>`:``}
    ${(e.personalSkills||[]).filter(Boolean).length?`<div class="panel"><h3>Representative accomplishments</h3><ul>${(e.personalSkills||[]).filter(Boolean).map(e=>`<li>${l(e)}</li>`).join(``)}</ul></div>`:``}
    <div class="section-bar">Professional experience</div>
    ${p(e,{showScope:!0})}
    ${m(e)?`<div class="section-bar">Education</div>${m(e)}`:``}
    ${(e.certifications||[]).filter(Boolean).length?`<div class="section-bar">Other credentials</div><ul>${(e.certifications||[]).filter(Boolean).map(e=>`<li>${c(e)}</li>`).join(``)}</ul>`:``}
  </div>`,t)}function _(e,t){let n=[e.location,e.phone,e.email,e.linkedin,e.website].filter(Boolean),r=(e.skills||[]).filter(Boolean),i=Math.ceil(r.length/2)||1,a=r.slice(0,i),o=r.slice(i);return f(`
  body { font: 10pt/1.4 "Calibri", "Segoe UI", system-ui, sans-serif; }
  .wrap { max-width: 210mm; margin: 0 auto; }
  .header {
    background: #0a3d62; color: #fff; padding: 18px 20px 14px; display: flex; justify-content: space-between; gap: 16px;
  }
  .header .name { font-size: 22pt; font-weight: 800; letter-spacing: 0.04em; margin: 0; }
  .header .contact { font-size: 9pt; text-align: right; line-height: 1.5; opacity: 0.95; }
  .tag-row {
    background: #0d4a75; color: #d6e8f5; text-align: center; font-size: 8.5pt; letter-spacing: 0.18em;
    text-transform: uppercase; padding: 6px 10px; font-weight: 700;
  }
  .accent { height: 6px; background: linear-gradient(90deg,#c0392b 0 25%, #27ae60 25% 50%, #8e44ad 50% 75%, #f1c40f 75% 100%); }
  .pad { padding: 12px 18px; }
  h2.sec {
    color: #0a3d62; font-size: 11pt; letter-spacing: 0.08em; text-transform: uppercase;
    border-bottom: 2px solid #0a3d62; padding-bottom: 4px; margin: 14px 0 8px;
  }
  h2.sec.bar {
    background: #0a3d62; color: #fff; border: 0; padding: 6px 12px; margin: 14px -18px 10px;
  }
  .headline { font-size: 12pt; font-weight: 800; color: #0a3d62; margin: 0 0 4px; text-transform: uppercase; }
  .industry { background: #e8eef3; padding: 4px 10px; font-weight: 700; font-size: 9.5pt; margin: 0 0 8px; display: inline-block; }
  .summary { margin: 0 0 10px; text-align: justify; }
  .qual-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
  .qual-grid ul { margin: 0; padding-left: 16px; }
  .qual-grid li { margin-bottom: 3px; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 10px; }
  .company { font-weight: 800; font-size: 11pt; }
  .role { font-weight: 800; color: #0a3d62; text-transform: uppercase; font-size: 9.5pt; margin-top: 2px; }
  .dates { font-weight: 700; white-space: nowrap; }
  .scope { background: #f0f4f8; padding: 8px 10px; margin: 6px 0; border-left: 4px solid #0a3d62; font-size: 9.5pt; }
  .subhead { font-weight: 800; color: #0a3d62; text-transform: uppercase; font-size: 9pt; letter-spacing: 0.04em; margin: 8px 0 4px; }
  ul { margin: 4px 0; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .muted { color: #555; font-weight: 400; }
  .edu-row { margin-bottom: 4px; }
  `,`
  <div class="wrap">
    <div class="header">
      <h1 class="name">${c(e.fullName||`Your Name`)}</h1>
      <div class="contact">${n.map(c).join(`<br/>`)}</div>
    </div>
    ${e.tagline?`<div class="tag-row">${c(e.tagline)}</div>`:`<div class="tag-row">Personable · Articulate · Organized · Results-driven</div>`}
    <div class="accent"></div>
    <div class="pad">
      ${e.headline?`<div class="headline">${c(e.headline)}</div>`:``}
      ${e.areasOfExpertise?`<div class="industry">${c(e.areasOfExpertise)}</div>`:``}
      ${e.summary?`<p class="summary">${l(e.summary)}</p>`:``}
      ${r.length?`<h2 class="sec bar">Sales qualifications</h2>
      <div class="qual-grid">
        <ul>${a.map(e=>`<li>${c(e)}</li>`).join(``)}</ul>
        <ul>${o.map(e=>`<li>${c(e)}</li>`).join(``)}</ul>
      </div>`:``}
      <h2 class="sec bar">Professional history</h2>
      ${p(e,{showScope:!0})}
      ${m(e)?`<h2 class="sec bar">Education</h2>${m(e)}`:``}
    </div>
    <div class="accent"></div>
  </div>`,t)}function v(e,t){let n=u(e);return f(`
  body { font: 10.5pt/1.4 "Georgia", "Times New Roman", serif; }
  .wrap { max-width: 210mm; margin: 0 auto; padding: 0 4px; }
  .name { text-align: center; font-size: 26pt; font-weight: 700; margin: 0 0 4px; font-variant: small-caps; letter-spacing: 0.02em; }
  .contact { text-align: center; font-size: 9pt; color: #333; margin-bottom: 8px; }
  .title-bar {
    border: 1.5px solid #222; text-align: center; font: 700 11pt system-ui,sans-serif;
    padding: 6px 10px; margin: 8px 0 10px; text-transform: uppercase; letter-spacing: 0.04em;
  }
  .summary { text-align: justify; margin: 0 0 10px; font-size: 10pt; }
  .tech { font-size: 9.5pt; margin: 0 0 10px; }
  .sec-bar {
    background: #5b7c99; color: #fff; text-align: center; font: 700 11pt system-ui,sans-serif;
    letter-spacing: 0.08em; text-transform: uppercase; padding: 5px 10px; margin: 14px 0 8px;
  }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 2px; }
  .company { font-weight: 700; font-size: 10.5pt; }
  .role { font: 700 10pt system-ui,sans-serif; color: #1e3a5f; text-transform: uppercase; }
  .dates { font-weight: 600; white-space: nowrap; font-size: 10pt; }
  .subhead { font: 700 9.5pt system-ui,sans-serif; color: #1e3a5f; text-decoration: underline; margin: 8px 0 4px; }
  ul { margin: 2px 0 6px; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .checks li { list-style: none; margin-left: -6px; }
  .muted { color: #444; font-weight: 400; }
  .edu-row { margin-bottom: 4px; }
  `,`
  <div class="wrap">
    <h1 class="name">${c(e.fullName||`Your Name`)}</h1>
    <div class="contact">${n}</div>
    ${e.headline?`<div class="title-bar">${c(e.headline)}</div>`:``}
    ${e.summary?`<p class="summary">${l(e.summary)}</p>`:``}
    ${e.skillsProfile?`<p class="tech"><strong>Technology profile:</strong> ${c(e.skillsProfile)}</p>`:``}
    <div class="sec-bar">Professional experience</div>
    ${p(e,{checkMarks:!0,showScope:!0,bulletClass:`checks`})}
    ${m(e)?`<div class="sec-bar">Education</div>${m(e)}`:``}
    ${(e.certifications||[]).filter(Boolean).length?`<div class="sec-bar">Certifications</div><ul>${(e.certifications||[]).filter(Boolean).map(e=>`<li>${c(e)}</li>`).join(``)}</ul>`:``}
  </div>`,t)}function y(e,t){let n=u(e,` · `);return f(`
  body { font: 10.5pt/1.45 "Georgia", serif; color: #111; }
  .wrap { max-width: 200mm; margin: 0 auto; }
  .name { text-align: center; font-size: 24pt; margin: 0 0 4px; letter-spacing: 0.02em; }
  .headline { text-align: center; font: 600 11pt system-ui,sans-serif; color: #333; margin: 0 0 4px; }
  .contact { text-align: center; font-size: 9pt; color: #444; margin-bottom: 14px; }
  hr { border: 0; border-top: 1px solid #ccc; margin: 12px 0; }
  h2 { font: 700 10pt system-ui,sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: #222; margin: 14px 0 6px; }
  .summary { text-align: justify; margin-bottom: 10px; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; }
  .company { font-weight: 700; }
  .role { font-style: italic; color: #333; }
  .dates { color: #555; font-size: 9.5pt; }
  ul { margin: 4px 0; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .skills-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px 12px; list-style: disc; padding-left: 18px; }
  .edu-row { margin-bottom: 4px; }
  .muted { color: #555; }
  `,`
  <div class="wrap">
    <h1 class="name">${c(e.fullName||`Your Name`)}</h1>
    ${e.headline?`<div class="headline">${c(e.headline)}</div>`:``}
    <div class="contact">${n}</div>
    <hr/>
    ${e.summary?`<h2>Profile</h2><p class="summary">${l(e.summary)}</p>`:``}
    ${(e.skills||[]).filter(Boolean).length?`<h2>Skills</h2>${h(e.skills,3)}`:``}
    <h2>Experience</h2>
    ${p(e)}
    ${m(e)?`<h2>Education</h2>${m(e)}`:``}
  </div>`,t)}function b(e,t){let n=String(t?.templateId||e.templateId||`executive`).toLowerCase();return n===`sales`?_(e,t?.locked):n===`hr_classic`||n===`hr`?v(e,t?.locked):n===`modern_clean`||n===`classic`||n===`modern`?y(e,t?.locked):g(e,t?.locked)}var x=t({createOrderFn:()=>I,deliverCvAfterPayment:()=>D,deliverCvOrderFn:()=>q,downloadCvHtmlFn:()=>H,getOrderById:()=>A,getOrderByTokenFn:()=>B,getServiceFn:()=>P,initiateServicePaymentFn:()=>U,listAllServicesFn:()=>N,listCvBuilderOrdersFn:()=>K,listOrdersFn:()=>R,listServicesFn:()=>M,markOrderPaidFn:()=>L,markServiceOrderPaid:()=>k,previewCvHtmlFn:()=>V,renderCvHtml:()=>j,saveServiceFn:()=>F,serviceOrderStatusFn:()=>W,servicePaymentSettingsFn:()=>G,updateOrderStatusFn:()=>z});function S(e){return e==null?``:String(e)}function C(e){let t=typeof e==`number`?e:Number(e);return Number.isFinite(t)?t:0}function w(e,t){return e.trim().replace(/\s+/g,` `).slice(0,t)}async function T(){let e=await o();try{await e.unsafe?.(`alter table service_orders add column if not exists downloaded_at timestamptz`),await e.unsafe?.(`alter table service_orders add column if not exists download_count int not null default 0`)}catch{}}function E(e){let t={};try{t=typeof e.payload==`string`?JSON.parse(e.payload):e.payload||{}}catch{t={}}return{id:S(e.id),serviceId:S(e.service_id),serviceTitle:S(e.service_title),userId:S(e.user_id),customerName:S(e.customer_name),customerEmail:S(e.customer_email),customerPhone:S(e.customer_phone),brief:S(e.brief),payload:t,amountCents:C(e.amount_cents),currency:S(e.currency)||`KES`,status:S(e.status),paymentMethod:S(e.payment_method),paymentRef:S(e.payment_ref),downloadToken:S(e.download_token),adminNote:S(e.admin_note),createdAt:S(e.created_at),paidAt:e.paid_at?S(e.paid_at):null,deliveredAt:e.delivered_at?S(e.delivered_at):null,downloadedAt:e.downloaded_at?S(e.downloaded_at):null,downloadCount:typeof e.download_count==`number`?e.download_count:Number(e.download_count||0)}}async function D(e){await T();let t=await A(e);if(!t)return{emailed:!1,reason:`Order not found`};if(![`paid`,`in_progress`,`delivered`].includes(t.status))return{emailed:!1,reason:`Not paid`};let n=t.payload,r=j(n,{locked:!1,templateId:n?.templateId}),a=String(t.customerEmail||``).trim().toLowerCase();if(!a||!a.includes(`@`))return{emailed:!1,reason:`No customer email on order`};let s=`${String(n.fullName||t.customerName||`CV`).replace(/[^\w\- ]+/g,`_`).slice(0,60)||`CV`}_CV.html`,c=!1;try{let{sendAuthEmail:e}=await i(async()=>{let{sendAuthEmail:e}=await import(`./send-auth-email-AhxJvoMP.js`);return{sendAuthEmail:e}},__vite__mapDeps([0,1,2,3]));c=await O({to:a,subject:`Your LedgerlinePress CV — ${n.fullName||t.customerName||`ready`}`,customerName:t.customerName||n.fullName||`there`,htmlCv:r,filename:s})}catch(e){return console.error(`[cv-deliver] email failed`,e),{emailed:!1,reason:e instanceof Error?e.message:`Email failed`}}return await(await o())`
    update service_orders set
      status = case when status in ('paid', 'in_progress') then 'delivered' else status end,
      delivered_at = coalesce(delivered_at, now()),
      updated_at = now(),
      admin_note = case
        when ${c} then left(coalesce(admin_note,'') || ' | CV emailed to customer', 500)
        else admin_note
      end
    where id = ${e}
  `.catch(()=>null),{emailed:c,reason:c?void 0:`SMTP not configured or send failed`}}async function O(t){let{getSql:n}=await i(async()=>{let{getSql:e}=await import(`./db-D5QNYUzg.js`).then(e=>e.t);return{getSql:e}},__vite__mapDeps([3,1,2])),r=(await(await n())`
    select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `)[0]||{},a=String(r.smtp_host||``),o=String(r.smtp_from_email||``),s=`Hi ${t.customerName},\n\nYour professional CV is ready. Open the attached HTML file on your phone or computer, then use Print → Save as PDF if you need a PDF.\n\nYou can also return to the CV builder and download again anytime with your order link.\n\n— LedgerlinePress`,c=`<p>Hi ${t.customerName.replace(/</g,``)},</p><p>Your professional CV is ready. The full document is attached as <strong>${t.filename}</strong>.</p><p>On your phone: open the attachment in a browser, then use <em>Share / Print → Save as PDF</em> if needed.</p><p>— LedgerlinePress</p>`;if(!a||!o)return console.warn(`[cv-email] SMTP not configured; CV not emailed to`,t.to),console.info(`[cv-email] subject`,t.subject),!1;let l=await i(()=>import(`./nodemailer-CTC9WsCE.js`).then(t=>e(t.default,1)),__vite__mapDeps([4,1,5])).catch(()=>null);if(!l)return console.error(`[cv-email] nodemailer missing`),!1;let u=Number(r.smtp_port)||587;return await l.createTransport({host:a,port:u,secure:r.smtp_secure===!0||r.smtp_secure===`t`||r.smtp_secure===`true`,auth:r.smtp_user?{user:String(r.smtp_user),pass:String(r.smtp_password||``)}:void 0}).sendMail({from:`"${String(r.smtp_from_name||`LedgerlinePress`)}" <${o}>`,to:t.to,subject:t.subject,text:s,html:c,attachments:[{filename:t.filename,content:t.htmlCv,contentType:`text/html; charset=utf-8`}]}),!0}async function k(e){await(await o())`
    update service_orders set
      status = 'paid',
      payment_method = ${w(e.paymentMethod,40)},
      payment_ref = ${w(e.paymentRef,120)},
      paid_at = now(),
      updated_at = now()
    where id = ${e.orderId} and status in ('draft', 'pending_payment')
  `;try{let{onServiceOrderPaid:t}=await i(async()=>{let{onServiceOrderPaid:e}=await import(`./tax-BxSLga51.js`).then(e=>e.a);return{onServiceOrderPaid:e}},__vite__mapDeps([6,1,7,8,9,10,11,2,12,3]));await t(e.orderId)}catch(e){console.error(`[services] tax invoice after pay`,e)}try{let t=await D(e.orderId);t.emailed||console.warn(`[services] CV email:`,t.reason)}catch(e){console.error(`[services] CV deliver after pay`,e)}}async function A(e){let t=await(await o())`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    where o.id = ${e}
    limit 1
  `;return t[0]?E(t[0]):null}function j(e,t){return b(e,{locked:t?.locked,templateId:t?.templateId||e.templateId||`executive`})}var M=r({method:`GET`}).handler(n(`ca42b92a65299c112078ab6c44dd85be8015a26b30d228b687d66f2036e49320`)),N=r({method:`GET`}).middleware([a]).handler(n(`09a9651d7eba2f936c050fb4e960dc34f737a6bffb2cf87ba401b721934f67c1`)),P=r({method:`GET`}).handler(n(`3af56288e1eae58f0510bb0e55e2b321e37bc5fdbd56b4f3b3ce931bdd676dc5`)),F=r({method:`POST`}).middleware([a]).handler(n(`4869eb2a5bc88e1e0ea2734da75919fe57a5f7fba3f32fe9ca0f5ad270fc54a9`)),I=r({method:`POST`}).handler(n(`cb0c7a3deccec847b1b1f53ae12947133e4ba3fdb11ce151df4f42a4d4c62924`)),L=r({method:`POST`}).middleware([a]).handler(n(`9f5794258f2740f7161ff03356f342e9dccaa8b8a4233db3b356b339da3b88c0`)),R=r({method:`GET`}).middleware([a]).handler(n(`4df0a8cdb39552a50375368c6d02e831ffe8b96f3a465350026183c55e13832d`)),z=r({method:`POST`}).middleware([a]).handler(n(`0cd996a2de4982dde227fee35d644eb5bdc66ef07943ca64818d88087cc830ab`)),B=r({method:`GET`}).handler(n(`93dbbd3644a7e7678933aa18c56b280c94cab3877a097a1a820cdd6763fd69ab`)),V=r({method:`POST`}).handler(n(`3de0d27b856cc752cd2307b548d02e339fb559be235f36f7cad7fc54ed4430cb`)),H=r({method:`POST`}).handler(n(`1fc110cc7eed6633cfc5f8eb9d25029fbbce19e34ca7162e5f477cbb0bc4a25f`)),U=r({method:`POST`}).handler(n(`02a20d144c91e825cedb03acc2871b87ea7ae58a462de70a49a5c5520dc9aa1e`)),W=r({method:`GET`}).handler(n(`5917ba1f53c7339c022ba5c3bb4f5addde5f8ad508f38bf50ee81ace684d1214`)),G=r({method:`GET`}).handler(n(`8e7dbb566b47a63ddb1bc5db39d45adf5b73dd283349f3751fdab0b1a6327767`)),K=r({method:`GET`}).middleware([a]).handler(n(`0540b7999b9d96e518c60bfa186c517664c1816bfda8c4cf97af91c63f92b85b`)),q=r({method:`POST`}).middleware([a]).handler(n(`b109840dab02c2e1a9acc745893b0462d13d9169802f49b71d652b7c619d55cd`));export{z as _,P as a,K as c,L as d,V as f,x as g,G as h,B as i,R as l,W as m,q as n,U as o,F as p,H as r,N as s,I as t,M as u,s as v};
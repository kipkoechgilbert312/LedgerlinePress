import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/cv-templates.ts
function esc(s) {
	return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function rich(s) {
	return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}
function contactBits(cv) {
	return [
		cv.location,
		cv.phone,
		cv.email,
		cv.linkedin,
		cv.website
	].filter(Boolean).map(esc);
}
function expBlocks(cv, style) {
	return (cv.experience || []).map((e) => {
		const sections = (e.sections || []).filter((sec) => sec.heading || (sec.bullets || []).some(Boolean)).map((sec) => `${sec.heading ? `<p class="subhead">${esc(sec.heading)}</p>` : ""}<ul>${(sec.bullets || []).filter(Boolean).map((b) => `<li>${rich(b)}</li>`).join("")}</ul>`).join("");
		const achievements = (e.achievements || []).filter(Boolean);
		const achLabel = style === "sales" ? "SELECTED ACCOMPLISHMENTS" : style === "navy" ? "SELECTED CONTRIBUTIONS" : "SELECT ACHIEVEMENTS";
		const ach = achievements.length ? `<p class="subhead">${achLabel}</p><ul>${achievements.map((a) => `<li>${rich(a)}</li>`).join("")}</ul>` : "";
		if (style === "navy") return `<div class="job">
  <div class="job-head">
    <div><strong>${esc(e.company || e.title)}</strong>${e.location ? ` · ${esc(e.location)}` : ""}</div>
    <span class="dates">${esc(e.start)}${e.end ? " to " + esc(e.end) : ""}</span>
  </div>
  ${e.company && e.title ? `<p class="role-title">${esc(e.title)}</p>` : ""}
  ${e.scope ? `<div class="scope-box">${esc(e.scope)}</div>` : ""}
  ${sections}${ach}
</div>`;
		if (style === "sales") return `<div class="job">
  <div class="job-head">
    <div><strong>${esc(e.company)}</strong>${e.location ? ` · ${esc(e.location)}` : ""}</div>
    <span class="dates">${esc(e.start)}${e.end ? " to " + esc(e.end) : ""}</span>
  </div>
  <p class="role-title">${esc(e.title)}</p>
  ${e.scope ? `<p class="scope"><strong>SCOPE:</strong> ${esc(e.scope)}</p>` : ""}
  ${achievements.length ? `<div class="highlight-box"><strong>ACHIEVEMENT HIGHLIGHTS:</strong> ${rich(achievements[0])}</div>` : ""}
  ${sections}
  ${achievements.length > 1 ? `<p class="subhead">SELECTED ACCOMPLISHMENTS:</p><ul>${achievements.slice(1).map((a) => `<li>${rich(a)}</li>`).join("")}</ul>` : ""}
</div>`;
		return `<div class="job">
  <div class="job-head">
    <div><strong class="role-title">${esc(e.title)}</strong>${e.company ? ` | ${esc(e.company)}` : ""}${e.location ? ` | ${esc(e.location)}` : ""}</div>
    <span class="dates">${esc(e.start)}${e.end ? " – " + esc(e.end) : ""}</span>
  </div>
  ${e.scope ? `<p class="scope">${esc(e.scope)}</p>` : ""}
  ${sections}${ach}
</div>`;
	}).join("");
}
function eduBlocks(cv) {
	return (cv.education || []).map((e) => `<div class="edu"><strong>${esc(e.degree)}</strong>${e.school ? `, ${esc(e.school)}` : ""}${e.year ? ` | ${esc(e.year)}` : ""}${e.detail ? `<br/><span class="muted">${esc(e.detail)}</span>` : ""}</div>`).join("");
}
function lockBanner(locked) {
	return locked ? `<div class="lock-banner">PREVIEW ONLY — pay the admin-set fee to download a clean CV with no watermark.</div>` : "";
}
function shell(title, css, body, locked) {
	return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)} — Curriculum Vitae</title>
<style>
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { margin: 0; background: #fff; color: #111; }
.lock-banner { background: #0f172a; color: #fff; text-align: center; padding: 8px 12px; font-size: 9pt; font-weight: 600; letter-spacing: 0.04em; }
.page { max-width: 210mm; margin: 0 auto; padding: 12mm 14mm; }
${css}
@media print { .lock-banner { display: none !important; } }
</style></head><body>${lockBanner(locked)}<div class="page">${body}</div></body></html>`;
}
function renderExecutive(cv, locked) {
	const contacts = contactBits(cv).join(" | ");
	const quals = (cv.skills || []).filter(Boolean);
	const qualHtml = quals.length ? `<div class="qual-grid">${quals.map((q) => `<div class="qual-item">▪ ${esc(q)}</div>`).join("")}</div>` : "";
	const topAch = (cv.experience?.[0]?.achievements || []).filter(Boolean).slice(0, 4);
	const body = `
  <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
  <p class="contact">${contacts}</p>
  <div class="banner">
    <div class="banner-title">${esc(cv.headline || "SENIOR PROFESSIONAL")}</div>
    ${cv.summary ? `<p class="banner-quote">“${esc(cv.summary.slice(0, 220))}${cv.summary.length > 220 ? "…" : ""}”</p>` : ""}
    ${cv.skillsProfile ? `<p class="banner-body">${esc(cv.skillsProfile)}</p>` : ""}
  </div>
  ${quals.length ? `<h2 class="sec">KEY QUALIFICATIONS</h2>${qualHtml}` : ""}
  ${topAch.length ? `<div class="rep-box"><h2 class="sec-inner">REPRESENTATIVE ACCOMPLISHMENTS</h2><ul>${topAch.map((a) => `<li>${rich(a)}</li>`).join("")}</ul></div>` : ""}
  <h2 class="sec bar">PROFESSIONAL EXPERIENCE</h2>
  ${expBlocks(cv, "navy")}
  ${(cv.education || []).length ? `<h2 class="sec bar">EDUCATION</h2>${eduBlocks(cv)}` : ""}
  ${(cv.certifications || []).filter(Boolean).length ? `<h2 class="sec bar">OTHER CREDENTIALS</h2><p>${(cv.certifications || []).filter(Boolean).map(esc).join(" · ")}</p>` : ""}
  `;
	return shell(cv.fullName || "CV", `
  .name { font-family: Georgia, "Times New Roman", serif; font-size: 22pt; font-weight: 700; letter-spacing: 0.06em; text-align: center; margin: 0 0 4px; text-transform: uppercase; color: #0c2340; }
  .contact { text-align: center; font-size: 9pt; color: #333; margin: 0 0 14px; }
  .banner { background: #0c2340; color: #fff; padding: 14px 16px; margin: 0 0 14px; }
  .banner-title { font-size: 11pt; font-weight: 700; letter-spacing: 0.08em; text-align: center; text-transform: uppercase; margin-bottom: 8px; }
  .banner-quote { font-style: italic; font-size: 9.5pt; text-align: center; margin: 0 0 8px; opacity: 0.95; }
  .banner-body { font-size: 9pt; line-height: 1.45; margin: 0; text-align: center; opacity: 0.92; }
  .sec { font-size: 10pt; font-weight: 700; letter-spacing: 0.12em; color: #0c2340; margin: 16px 0 8px; text-transform: uppercase; }
  .sec.bar { background: #0c2340; color: #fff; padding: 6px 10px; }
  .sec-inner { font-size: 9.5pt; letter-spacing: 0.1em; margin: 0 0 6px; color: #0c2340; }
  .qual-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px 12px; font-size: 9pt; margin-bottom: 10px; }
  .rep-box { background: #e8eef5; padding: 10px 12px; margin-bottom: 12px; }
  .rep-box ul { margin: 0; padding-left: 16px; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 12px; font-size: 9.5pt; }
  .role-title { font-size: 9.5pt; font-weight: 700; color: #0c2340; text-transform: uppercase; margin: 2px 0 4px; }
  .dates { white-space: nowrap; color: #333; font-size: 9pt; }
  .scope-box { background: #e8eef5; padding: 8px 10px; font-size: 9pt; margin: 6px 0; line-height: 1.4; }
  .subhead { font-size: 8.5pt; font-weight: 700; letter-spacing: 0.06em; margin: 8px 0 4px; text-transform: uppercase; color: #0c2340; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #555; font-size: 9pt; }
  `, body, locked);
}
function renderSales(cv, locked) {
	const contacts = contactBits(cv);
	const skills = (cv.skills || []).filter(Boolean);
	const half = Math.ceil(skills.length / 2) || 1;
	const body = `
  <div class="topbar">
    <div class="top-left"><h1 class="name">${esc(cv.fullName || "Your Name")}</h1></div>
    <div class="top-right">${contacts.map((c) => `<div>${c}</div>`).join("")}</div>
  </div>
  <div class="accent-row"></div>
  ${cv.tagline || cv.skillsProfile ? `<p class="tagline">${esc(cv.tagline || cv.skillsProfile)}</p>` : ""}
  <h2 class="h-blue">${esc(cv.headline || "PROFESSIONAL")}</h2>
  ${cv.areasOfExpertise ? `<div class="industry">${esc(cv.areasOfExpertise)}</div>` : ""}
  ${cv.summary ? `<p class="summary">${esc(cv.summary)}</p>` : ""}
  <div class="split-head"><span class="h-teal">SALES QUALIFICATIONS</span><span class="h-green"></span></div>
  <div class="qual-2">
    <ul>${skills.slice(0, half).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    <ul>${skills.slice(half).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
  </div>
  <h2 class="h-blue bar">PROFESSIONAL HISTORY</h2>
  ${expBlocks(cv, "sales")}
  ${(cv.education || []).length ? `<h2 class="h-blue bar">EDUCATION</h2>${eduBlocks(cv)}` : ""}
  `;
	return shell(cv.fullName || "CV", `
  body { font-family: Calibri, "Segoe UI", Arial, sans-serif; font-size: 10pt; }
  .topbar { display: flex; justify-content: space-between; gap: 16px; background: #0c4a6e; color: #fff; margin: -12mm -14mm 0; padding: 16px 18px; }
  .name { margin: 0; font-size: 20pt; font-weight: 700; letter-spacing: 0.04em; }
  .top-right { text-align: right; font-size: 8.5pt; line-height: 1.45; opacity: 0.95; }
  .accent-row { height: 6px; background: linear-gradient(90deg, #c2410c, #ca8a04, #15803d, #1d4ed8); margin: 0 -14mm 10px; }
  .tagline { text-align: center; font-size: 8.5pt; letter-spacing: 0.14em; text-transform: uppercase; color: #334155; margin: 0 0 10px; }
  .h-blue { color: #0c4a6e; font-size: 11pt; font-weight: 700; letter-spacing: 0.06em; margin: 12px 0 6px; text-transform: uppercase; }
  .h-blue.bar { background: #0c4a6e; color: #fff; padding: 6px 10px; }
  .h-teal { background: #0e7490; color: #fff; padding: 5px 10px; font-size: 9.5pt; font-weight: 700; letter-spacing: 0.06em; }
  .industry { background: #e2e8f0; padding: 6px 10px; font-size: 9pt; font-weight: 600; margin-bottom: 8px; }
  .summary { font-size: 9.5pt; line-height: 1.45; margin: 0 0 12px; }
  .split-head { display: flex; margin: 12px 0 6px; }
  .qual-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 12px; }
  .qual-2 ul { margin: 0; padding-left: 14px; font-size: 9.5pt; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; font-size: 9.5pt; }
  .role-title { font-weight: 700; color: #0c4a6e; text-transform: uppercase; font-size: 9.5pt; margin: 2px 0; }
  .scope { font-size: 9pt; margin: 4px 0; }
  .highlight-box { background: #f1f5f9; padding: 8px 10px; font-size: 9pt; margin: 6px 0; }
  .subhead { font-size: 8.5pt; font-weight: 700; margin: 8px 0 4px; letter-spacing: 0.04em; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #555; }
  `, body, locked);
}
function renderHr(cv, locked) {
	const contacts = contactBits(cv).join(" | ");
	const body = `
  <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
  <p class="contact">${contacts}</p>
  <div class="title-bar">${esc(cv.headline || "Professional")}${cv.areasOfExpertise ? ` | ${esc(cv.areasOfExpertise)}` : ""}</div>
  ${cv.summary ? `<p class="summary">${esc(cv.summary)}</p>` : ""}
  ${(cv.skills || []).length ? `<p class="tech"><strong>Technology / skills:</strong> ${(cv.skills || []).map(esc).join(" | ")}</p>` : ""}
  <h2 class="sec">Professional experience</h2>
  ${expBlocks(cv, "hr")}
  ${(cv.education || []).length ? `<h2 class="sec">Education</h2>${eduBlocks(cv)}` : ""}
  ${(cv.certifications || []).filter(Boolean).length ? `<h2 class="sec">Credentials</h2><p>${(cv.certifications || []).filter(Boolean).map(esc).join(" · ")}</p>` : ""}
  `;
	return shell(cv.fullName || "CV", `
  body { font-family: Calibri, Arial, sans-serif; font-size: 10pt; }
  .name { font-family: Georgia, serif; font-size: 22pt; text-align: center; margin: 0 0 4px; color: #1e293b; }
  .contact { text-align: center; font-size: 9pt; margin: 0 0 8px; color: #334155; }
  .title-bar { border: 1px solid #1e293b; text-align: center; padding: 6px 8px; font-weight: 700; font-size: 10pt; margin-bottom: 10px; }
  .summary { font-size: 9.5pt; line-height: 1.45; margin: 0 0 8px; }
  .tech { font-size: 9pt; margin: 0 0 12px; }
  .sec { font-size: 11pt; font-weight: 700; border-bottom: 2px solid #1e293b; padding-bottom: 3px; margin: 14px 0 8px; color: #1e293b; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 8px; font-size: 9.5pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 4px; }
  .role-title { color: #1e40af; }
  .dates { white-space: nowrap; }
  .subhead { font-size: 9pt; font-weight: 700; color: #1e40af; margin: 6px 0 2px; text-transform: uppercase; letter-spacing: 0.03em; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .scope { font-size: 9pt; color: #334155; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #64748b; }
  `, body, locked);
}
function renderModern(cv, locked) {
	const contacts = contactBits(cv).join(" · ");
	const body = `
  <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
  <p class="contact">${contacts}</p>
  ${cv.headline ? `<p class="headline">${esc(cv.headline)}</p>` : ""}
  <hr/>
  ${cv.summary ? `<h2 class="sec">Profile</h2><p class="summary">${esc(cv.summary)}</p>` : ""}
  ${(cv.skills || []).length ? `<h2 class="sec">Skills</h2><p>${(cv.skills || []).map(esc).join(" · ")}</p>` : ""}
  <h2 class="sec">Experience</h2>
  ${expBlocks(cv, "clean")}
  ${(cv.education || []).length ? `<h2 class="sec">Education</h2>${eduBlocks(cv)}` : ""}
  `;
	return shell(cv.fullName || "CV", `
  body { font-family: "Segoe UI", Calibri, Arial, sans-serif; font-size: 10pt; color: #0f172a; }
  .name { font-size: 20pt; font-weight: 700; text-align: center; margin: 0; letter-spacing: 0.02em; }
  .contact { text-align: center; font-size: 9pt; color: #475569; margin: 4px 0 6px; }
  .headline { text-align: center; font-size: 10pt; font-weight: 600; color: #1e40af; margin: 0 0 8px; }
  hr { border: none; border-top: 1.5px solid #0f172a; margin: 8px 0 12px; }
  .sec { font-size: 10pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin: 14px 0 6px; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
  .summary { line-height: 1.45; font-size: 9.5pt; }
  .job { margin-bottom: 10px; }
  .job-head { display: flex; justify-content: space-between; font-size: 9.5pt; }
  .role-title { font-weight: 700; }
  .subhead { font-size: 8.5pt; font-weight: 700; margin: 6px 0 2px; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #64748b; }
  `, body, locked);
}
function renderPremiumCvHtml(cv, opts) {
	const id = String(opts?.templateId || cv.templateId || "executive").toLowerCase();
	if (id === "sales") return renderSales(cv, opts?.locked);
	if (id === "hr_classic" || id === "hr") return renderHr(cv, opts?.locked);
	if (id === "modern_clean" || id === "classic" || id === "modern") return renderModern(cv, opts?.locked);
	return renderExecutive(cv, opts?.locked);
}
//#endregion
//#region src/lib/news/services.ts?tss-serverfn-split
/**
* Premium paid services: CV builder, revamp, cover letters, etc.
* Admin manages catalogue; customers preview free and pay to unlock delivery/download.
*/
/** Random hex string from Web Crypto, which exists on both server and browser. */
function randomHex(size) {
	return Array.from(crypto.getRandomValues(new Uint8Array(size)), (b) => b.toString(16).padStart(2, "0")).join("");
}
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
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
var DEFAULT_CV_SECTIONS = [
	"header",
	"summary",
	"skillsProfile",
	"experience",
	"competence",
	"education",
	"languages",
	"certifications",
	"referees"
];
function mapService(r) {
	return {
		id: text(r.id),
		slug: text(r.slug),
		title: text(r.title),
		summary: text(r.summary),
		body: text(r.body),
		category: text(r.category),
		serviceType: text(r.service_type),
		priceCents: num(r.price_cents),
		currency: text(r.currency) || "KES",
		active: flag(r.active),
		featured: flag(r.featured),
		sortOrder: num(r.sort_order),
		deliveryNote: text(r.delivery_note)
	};
}
function mapOrder(r) {
	let payload = {};
	try {
		payload = typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload || {};
	} catch {
		payload = {};
	}
	return {
		id: text(r.id),
		serviceId: text(r.service_id),
		serviceTitle: text(r.service_title),
		userId: text(r.user_id),
		customerName: text(r.customer_name),
		customerEmail: text(r.customer_email),
		customerPhone: text(r.customer_phone),
		brief: text(r.brief),
		payload,
		amountCents: num(r.amount_cents),
		currency: text(r.currency) || "KES",
		status: text(r.status),
		paymentMethod: text(r.payment_method),
		paymentRef: text(r.payment_ref),
		downloadToken: text(r.download_token),
		adminNote: text(r.admin_note),
		createdAt: text(r.created_at),
		paidAt: r.paid_at ? text(r.paid_at) : null,
		deliveredAt: r.delivered_at ? text(r.delivered_at) : null
	};
}
async function listActiveServices() {
	try {
		return (await (await getSql())`
      select * from premium_services where active = true order by sort_order, title
    `).map(mapService);
	} catch (err) {
		console.error("[listActiveServices]", err);
		return [];
	}
}
async function listAllServices() {
	return (await (await getSql())`select * from premium_services order by sort_order, title`).map(mapService);
}
async function getServiceBySlug(slug) {
	const sql = await getSql();
	let rows = await sql`select * from premium_services where slug = ${slug} limit 1`;
	if (!rows[0] && slug === "cv-builder") {
		try {
			await sql`
        insert into premium_services (
          id, slug, title, description, service_type, price_cents, currency, active, sort_order, created_at, updated_at
        ) values (
          ${"svc-cv-builder"},
          ${"cv-builder"},
          ${"Professional CV builder"},
          ${"Build a premium CV (executive, sales, HR, modern templates). Preview free. Pay to download without watermark."},
          ${"download"},
          ${29900},
          ${"KES"},
          ${true},
          ${10},
          now(), now()
        )
        on conflict do nothing
      `;
		} catch {
			try {
				await sql`
          insert into premium_services (id, slug, title, description, price_cents, currency, active)
          values (${"svc-cv-builder"}, ${"cv-builder"}, ${"Professional CV builder"},
            ${"Premium CV download"}, ${29900}, ${"KES"}, ${true})
          on conflict do nothing
        `;
			} catch {}
		}
		rows = await sql`select * from premium_services where slug = ${slug} limit 1`;
	}
	return rows[0] ? mapService(rows[0]) : null;
}
async function saveService(input) {
	const sql = await getSql();
	const id = input.id || `svc-${randomHex(6)}`;
	const slug = clean(input.slug || input.title, 80).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || id;
	if ((await sql`select id from premium_services where id = ${id}`)[0]) await sql`
      update premium_services set
        slug = ${slug},
        title = ${clean(input.title, 120)},
        summary = ${clean(input.summary || "", 300)},
        body = ${text(input.body).slice(0, 5e3)},
        category = ${input.category || "career"},
        service_type = ${input.serviceType || "order"},
        price_cents = ${Math.max(0, Math.round(input.priceCents || 0))},
        currency = ${input.currency || "KES"},
        active = ${input.active !== false},
        featured = ${Boolean(input.featured)},
        sort_order = ${Math.round(input.sortOrder || 0)},
        delivery_note = ${clean(input.deliveryNote || "", 200)},
        updated_at = now()
      where id = ${id}
    `;
	else await sql`
      insert into premium_services (
        id, slug, title, summary, body, category, service_type, price_cents, currency,
        active, featured, sort_order, delivery_note
      ) values (
        ${id}, ${slug}, ${clean(input.title, 120)}, ${clean(input.summary || "", 300)},
        ${text(input.body).slice(0, 5e3)}, ${input.category || "career"},
        ${input.serviceType || "order"}, ${Math.max(0, Math.round(input.priceCents || 0))},
        ${input.currency || "KES"}, ${input.active !== false}, ${Boolean(input.featured)},
        ${Math.round(input.sortOrder || 0)}, ${clean(input.deliveryNote || "", 200)}
      )
    `;
	return id;
}
async function createServiceOrder(input) {
	const sql = await getSql();
	const svc = await sql`select * from premium_services where id = ${input.serviceId} and active = true`;
	if (!svc[0]) throw new Error("Service not available.");
	const s = mapService(svc[0]);
	const id = crypto.randomUUID();
	const token = randomHex(24);
	await sql`
    insert into service_orders (
      id, service_id, user_id, customer_name, customer_email, customer_phone,
      brief, payload, amount_cents, currency, status, download_token
    ) values (
      ${id}, ${s.id}, ${input.userId || null},
      ${clean(input.customerName, 80)},
      ${clean(input.customerEmail, 120).toLowerCase()},
      ${clean(input.customerPhone || "", 30)},
      ${clean(input.brief || "", 4e3)},
      ${JSON.stringify(input.payload || {})}::jsonb,
      ${s.priceCents}, ${s.currency},
      ${s.priceCents > 0 ? "pending_payment" : "paid"},
      ${token}
    )
  `;
	return mapOrder((await sql`select o.*, s.title as service_title from service_orders o join premium_services s on s.id = o.service_id where o.id = ${id}`)[0]);
}
async function markServiceOrderPaid(input) {
	await (await getSql())`
    update service_orders set
      status = 'paid',
      payment_method = ${clean(input.paymentMethod, 40)},
      payment_ref = ${clean(input.paymentRef, 120)},
      paid_at = now(),
      updated_at = now()
    where id = ${input.orderId} and status in ('draft', 'pending_payment')
  `;
	try {
		const { onServiceOrderPaid } = await import("./tax-DrMjgsiP.js").then((n) => n.a);
		await onServiceOrderPaid(input.orderId);
	} catch (e) {
		console.error("[services] tax invoice after pay", e);
	}
}
async function getOrderByToken(token) {
	if (!token || token.length < 16) return null;
	const rows = await (await getSql())`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    where o.download_token = ${token}
    limit 1
  `;
	return rows[0] ? mapOrder(rows[0]) : null;
}
async function listOrders(limit = 80) {
	return (await (await getSql())`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    order by o.created_at desc
    limit ${Math.min(200, limit)}
  `).map(mapOrder);
}
async function updateOrderStatus(id, status, adminNote) {
	const sql = await getSql();
	const st = [
		"pending_payment",
		"paid",
		"in_progress",
		"delivered",
		"cancelled",
		"refunded"
	].includes(status) ? status : "in_progress";
	await sql`
    update service_orders set
      status = ${st},
      admin_note = coalesce(nullif(${clean(adminNote || "", 500)}, ''), admin_note),
      delivered_at = case when ${st} = 'delivered' then now() else delivered_at end,
      updated_at = now()
    where id = ${id}
  `;
}
function renderCvHtml(cv, opts) {
	return renderPremiumCvHtml(cv, {
		locked: opts?.locked,
		templateId: opts?.templateId || cv.templateId || "executive"
	});
}
async function requireAdmin(userId) {
	const rows = await (await getSql())`select role from profiles where user_id = ${userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
}
var listServicesFn_createServerFn_handler = createServerRpc({
	id: "ca42b92a65299c112078ab6c44dd85be8015a26b30d228b687d66f2036e49320",
	name: "listServicesFn",
	filename: "src/lib/news/services.ts"
}, (opts) => listServicesFn.__executeServer(opts));
var listServicesFn = createServerFn({ method: "GET" }).handler(listServicesFn_createServerFn_handler, async () => {
	try {
		return await listActiveServices();
	} catch (err) {
		console.error("[listServicesFn]", err);
		return [];
	}
});
var listAllServicesFn_createServerFn_handler = createServerRpc({
	id: "09a9651d7eba2f936c050fb4e960dc34f737a6bffb2cf87ba401b721934f67c1",
	name: "listAllServicesFn",
	filename: "src/lib/news/services.ts"
}, (opts) => listAllServicesFn.__executeServer(opts));
var listAllServicesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAllServicesFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context.userId);
	return listAllServices();
});
var getServiceFn_createServerFn_handler = createServerRpc({
	id: "3af56288e1eae58f0510bb0e55e2b321e37bc5fdbd56b4f3b3ce931bdd676dc5",
	name: "getServiceFn",
	filename: "src/lib/news/services.ts"
}, (opts) => getServiceFn.__executeServer(opts));
var getServiceFn = createServerFn({ method: "GET" }).validator((input) => input).handler(getServiceFn_createServerFn_handler, async ({ data }) => {
	try {
		return await getServiceBySlug(data.slug);
	} catch (err) {
		console.error("[getServiceFn]", err);
		return null;
	}
});
var saveServiceFn_createServerFn_handler = createServerRpc({
	id: "4869eb2a5bc88e1e0ea2734da75919fe57a5f7fba3f32fe9ca0f5ad270fc54a9",
	name: "saveServiceFn",
	filename: "src/lib/news/services.ts"
}, (opts) => saveServiceFn.__executeServer(opts));
var saveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveServiceFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	return { id: await saveService(data) };
});
var createOrderFn_createServerFn_handler = createServerRpc({
	id: "cb0c7a3deccec847b1b1f53ae12947133e4ba3fdb11ce151df4f42a4d4c62924",
	name: "createOrderFn",
	filename: "src/lib/news/services.ts"
}, (opts) => createOrderFn.__executeServer(opts));
var createOrderFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createOrderFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	return createServiceOrder({
		...data,
		userId
	});
});
var markOrderPaidFn_createServerFn_handler = createServerRpc({
	id: "9f5794258f2740f7161ff03356f342e9dccaa8b8a4233db3b356b339da3b88c0",
	name: "markOrderPaidFn",
	filename: "src/lib/news/services.ts"
}, (opts) => markOrderPaidFn.__executeServer(opts));
var markOrderPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(markOrderPaidFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	await markServiceOrderPaid(data);
	return { ok: true };
});
var listOrdersFn_createServerFn_handler = createServerRpc({
	id: "4df0a8cdb39552a50375368c6d02e831ffe8b96f3a465350026183c55e13832d",
	name: "listOrdersFn",
	filename: "src/lib/news/services.ts"
}, (opts) => listOrdersFn.__executeServer(opts));
var listOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listOrdersFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context.userId);
	return listOrders();
});
var updateOrderStatusFn_createServerFn_handler = createServerRpc({
	id: "0cd996a2de4982dde227fee35d644eb5bdc66ef07943ca64818d88087cc830ab",
	name: "updateOrderStatusFn",
	filename: "src/lib/news/services.ts"
}, (opts) => updateOrderStatusFn.__executeServer(opts));
var updateOrderStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(updateOrderStatusFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	await updateOrderStatus(data.id, data.status, data.adminNote);
	return { ok: true };
});
var getOrderByTokenFn_createServerFn_handler = createServerRpc({
	id: "93dbbd3644a7e7678933aa18c56b280c94cab3877a097a1a820cdd6763fd69ab",
	name: "getOrderByTokenFn",
	filename: "src/lib/news/services.ts"
}, (opts) => getOrderByTokenFn.__executeServer(opts));
var getOrderByTokenFn = createServerFn({ method: "GET" }).validator((input) => input).handler(getOrderByTokenFn_createServerFn_handler, async ({ data }) => {
	const order = await getOrderByToken(data.token);
	if (!order) return null;
	const unlocked = [
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status);
	return {
		...order,
		unlocked,
		payload: unlocked || order.serviceId ? order.payload : {}
	};
});
var previewCvHtmlFn_createServerFn_handler = createServerRpc({
	id: "3de0d27b856cc752cd2307b548d02e339fb559be235f36f7cad7fc54ed4430cb",
	name: "previewCvHtmlFn",
	filename: "src/lib/news/services.ts"
}, (opts) => previewCvHtmlFn.__executeServer(opts));
var previewCvHtmlFn = createServerFn({ method: "POST" }).validator((input) => input).handler(previewCvHtmlFn_createServerFn_handler, async ({ data }) => {
	const settings = await getServicePaymentSettings();
	return { html: renderCvHtml(data.payload, {
		locked: data.locked !== false,
		sectionOrder: settings.cvSectionOrder
	}) };
});
var downloadCvHtmlFn_createServerFn_handler = createServerRpc({
	id: "1fc110cc7eed6633cfc5f8eb9d25029fbbce19e34ca7162e5f477cbb0bc4a25f",
	name: "downloadCvHtmlFn",
	filename: "src/lib/news/services.ts"
}, (opts) => downloadCvHtmlFn.__executeServer(opts));
var downloadCvHtmlFn = createServerFn({ method: "POST" }).validator((input) => input).handler(downloadCvHtmlFn_createServerFn_handler, async ({ data }) => {
	const order = await getOrderByToken(data.token);
	if (!order) throw new Error("Order not found.");
	if (![
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status)) throw new Error("Payment required before download.");
	const cv = order.payload;
	return {
		html: renderCvHtml(cv, {
			locked: false,
			sectionOrder: (await getServicePaymentSettings()).cvSectionOrder
		}),
		filename: `${(cv.fullName || "CV").replace(/[^\w]+/g, "_")}_CV.html`
	};
});
async function initiateServiceStkPayment(orderId, phone) {
	const sql = await getSql();
	const rows = await sql`
    select o.*, s.title as service_title from service_orders o
    join premium_services s on s.id = o.service_id
    where o.id = ${orderId}
  `;
	if (!rows[0]) throw new Error("Order not found.");
	const order = mapOrder(rows[0]);
	if ([
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status)) throw new Error("Order is already paid.");
	const amountKes = Math.max(1, Math.round(order.amountCents / 100));
	const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa-BuLd_VQQ.js").then((n) => n.n);
	const cfg = await getMpesaConfigFromSettings();
	if (!cfg.enabled) throw new Error("M-Pesa is not enabled. LedgerlinePress can mark payment manually or enable M-Pesa.");
	const callbackUrl = `${(typeof process !== "undefined" && process.env.BETTER_AUTH_URL || "").replace(/\/$/, "")}/api/mpesa/stk-callback`;
	const result = await stkPush(cfg, phone, amountKes, orderId.slice(0, 12), `Service ${order.serviceTitle || orderId}`.slice(0, 13), callbackUrl);
	await sql`
    update service_orders set
      payment_method = 'mpesa',
      payment_ref = ${result.checkoutRequestId},
      status = 'pending_payment',
      updated_at = now()
    where id = ${orderId}
  `;
	return { checkoutRequestId: result.checkoutRequestId };
}
async function getServicePaymentSettings() {
	const r = (await (await getSql())`
    select services_auto_confirm, services_auto_download, cv_section_order
    from site_settings where id = 1
  `)[0] || {};
	let order = [...DEFAULT_CV_SECTIONS];
	try {
		const parsed = JSON.parse(String(r.cv_section_order || "[]"));
		if (Array.isArray(parsed) && parsed.length) order = parsed.map(String);
	} catch {}
	return {
		autoConfirm: r.services_auto_confirm === void 0 || r.services_auto_confirm === null ? true : flag(r.services_auto_confirm),
		autoDownload: r.services_auto_download === void 0 || r.services_auto_download === null ? true : flag(r.services_auto_download),
		cvSectionOrder: order
	};
}
var initiateServicePaymentFn_createServerFn_handler = createServerRpc({
	id: "02a20d144c91e825cedb03acc2871b87ea7ae58a462de70a49a5c5520dc9aa1e",
	name: "initiateServicePaymentFn",
	filename: "src/lib/news/services.ts"
}, (opts) => initiateServicePaymentFn.__executeServer(opts));
var initiateServicePaymentFn = createServerFn({ method: "POST" }).validator((input) => input).handler(initiateServicePaymentFn_createServerFn_handler, async ({ data }) => initiateServiceStkPayment(data.orderId, data.phone));
var serviceOrderStatusFn_createServerFn_handler = createServerRpc({
	id: "5917ba1f53c7339c022ba5c3bb4f5addde5f8ad508f38bf50ee81ace684d1214",
	name: "serviceOrderStatusFn",
	filename: "src/lib/news/services.ts"
}, (opts) => serviceOrderStatusFn.__executeServer(opts));
var serviceOrderStatusFn = createServerFn({ method: "GET" }).validator((input) => input).handler(serviceOrderStatusFn_createServerFn_handler, async ({ data }) => {
	const order = await getOrderByToken(data.token);
	if (!order) return null;
	const settings = await getServicePaymentSettings();
	const unlocked = [
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status);
	return {
		id: order.id,
		status: order.status,
		unlocked,
		autoDownload: settings.autoDownload,
		amountCents: order.amountCents,
		currency: order.currency
	};
});
var servicePaymentSettingsFn_createServerFn_handler = createServerRpc({
	id: "8e7dbb566b47a63ddb1bc5db39d45adf5b73dd283349f3751fdab0b1a6327767",
	name: "servicePaymentSettingsFn",
	filename: "src/lib/news/services.ts"
}, (opts) => servicePaymentSettingsFn.__executeServer(opts));
var servicePaymentSettingsFn = createServerFn({ method: "GET" }).handler(servicePaymentSettingsFn_createServerFn_handler, async () => getServicePaymentSettings());
//#endregion
export { createOrderFn_createServerFn_handler, downloadCvHtmlFn_createServerFn_handler, getOrderByTokenFn_createServerFn_handler, getServiceFn_createServerFn_handler, initiateServicePaymentFn_createServerFn_handler, listAllServicesFn_createServerFn_handler, listOrdersFn_createServerFn_handler, listServicesFn_createServerFn_handler, markOrderPaidFn_createServerFn_handler, previewCvHtmlFn_createServerFn_handler, saveServiceFn_createServerFn_handler, serviceOrderStatusFn_createServerFn_handler, servicePaymentSettingsFn_createServerFn_handler, updateOrderStatusFn_createServerFn_handler };

//# sourceMappingURL=services-BEBeiXDi.js.map
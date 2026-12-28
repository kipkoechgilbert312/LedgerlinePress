/**
 * Premium paid services: CV builder, revamp, cover letters, etc.
 * Admin manages catalogue; customers preview free and pay to unlock delivery/download.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { renderPremiumCvHtml } from "./cv-templates";

/** Random hex string from Web Crypto, which exists on both server and browser. */
function randomHex(size: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(size)), (b) => b.toString(16).padStart(2, "0")).join("");
}

const esc = (s: string) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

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
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

export type PremiumService = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  serviceType: string;
  priceCents: number;
  currency: string;
  active: boolean;
  featured: boolean;
  sortOrder: number;
  deliveryNote: string;
  highlights: string[];
  discountPercent: number;
  discountLabel: string;
  discountEndsAt: string | null;
  /** Price the customer pays now (admin price minus an active discount). */
  effectivePriceCents: number;
  /** Admin-managed sales copy for the service page. */
  salesHeadline: string;
  salesPoints: string[];
  guarantee: string;
  turnaroundText: string;
  paymentNote: string;
  faq: { q: string; a: string }[];
  ctaLabel: string;
  /** Whether customers may attach a file (CV) to this order. */
  allowAttachments: boolean;
};


async function ensureCvOrderColumns() {
  const sql = await getSql();
  try {
    await (sql as any).unsafe?.(`alter table service_orders add column if not exists downloaded_at timestamptz`);
    await (sql as any).unsafe?.(`alter table service_orders add column if not exists download_count int not null default 0`);
  } catch { /* */ }
}

export type ServiceOrder = {
  id: string;
  serviceId: string;
  serviceTitle?: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  brief: string;
  payload: CvPayload | Record<string, any>;
  amountCents: number;
  currency: string;
  status: string;
  paymentMethod: string;
  paymentRef: string;
  downloadToken: string;
  adminNote: string;
  createdAt: string;
  paidAt: string | null;
  deliveredAt: string | null;
  downloadedAt: string | null;
  downloadCount: number;
};

/** Structured CV data — layout matches executive ICT-style template (name, contact, dense summary, skills profile, scoped roles + achievements). */
export type CvExperience = {
  title: string;
  company: string;
  location: string;
  start: string;
  end: string;
  /** e.g. "Team of 6 | 400+ daily transactions | 95% delivery-success target" */
  scope: string;
  /** Subsections: { heading: "CARGO HANDLING...", bullets: ["**Lead** text...", ...] } */
  sections: { heading: string; bullets: string[] }[];
  tools: string;
  achievements: string[];
};

export type CvPayload = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  /** Dense professional summary paragraph */
  summary: string;
  /** Pipe-separated skills line under summary */
  skillsProfile: string;
  experience: CvExperience[];
  education: {
    degree: string;
    school: string;
    year: string;
    detail: string;
  }[];
  /** Personal attributes bullets */
  personalSkills: string[];
  /** Areas of expertise (pipe or list) */
  areasOfExpertise: string;
  skills: string[];
  languages: string[];
  certifications: string[];
  refereeList: { name: string; title: string; organisation: string; phone: string; email: string }[];
  referees: string;
  /** Typography overrides for this CV */
  themeFont?: string;
  themeHeadingFont?: string;
  nameSizePt?: number;
  sectionSizePt?: number;
  bodySizePt?: number;
  lineHeight?: number;
  sectionSpacingPx?: number;
  /** Premium layout: executive | sales | hr_classic | modern_clean */
  templateId?: string;
  /** Optional tagline under header (sales template) */
  tagline?: string;
};

export const DEFAULT_CV_SECTIONS = [
  "header",
  "summary",
  "skillsProfile",
  "experience",
  "competence",
  "education",
  "languages",
  "certifications",
  "referees",
] as const;

export type CvSectionKey = (typeof DEFAULT_CV_SECTIONS)[number];


function mapService(r: Record<string, any>): PremiumService {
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
    deliveryNote: text(r.delivery_note),
    highlights: text(r.highlights)
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 12),
    discountPercent: Math.min(90, Math.max(0, num(r.discount_percent))),
    discountLabel: text(r.discount_label),
    discountEndsAt: r.discount_ends_at ? new Date(r.discount_ends_at).toISOString() : null,
    effectivePriceCents: effectivePrice(num(r.price_cents), num(r.discount_percent), r.discount_ends_at),
    salesHeadline: text(r.sales_headline),
    salesPoints: text(r.sales_points).split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12),
    guarantee: text(r.guarantee),
    turnaroundText: text(r.turnaround_text),
    paymentNote: text(r.payment_note),
    faq: parseFaq(text(r.faq)),
    ctaLabel: text(r.cta_label),
    allowAttachments: r.allow_attachments !== false,
  };
}

/** "Q: ... / A: ..." blocks separated by blank lines. */
export function parseFaq(raw: string): { q: string; a: string }[] {
  return raw
    .split(/\n\s*\n/)
    .map((block) => {
      const q = (block.match(/^\s*Q:\s*(.+)$/m) || [])[1] || "";
      const a = (block.match(/^\s*A:\s*([\s\S]+)$/m) || [])[1] || "";
      return { q: q.trim(), a: a.trim() };
    })
    .filter((x) => x.q && x.a)
    .slice(0, 12);
}

/** Admin price minus an active discount (no end date, or an end date still in the future). */
export function effectivePrice(priceCents: number, discountPercent: number, endsAt: unknown): number {
  const pct = Math.min(90, Math.max(0, Math.round(Number(discountPercent) || 0)));
  if (!pct || priceCents <= 0) return Math.max(0, priceCents);
  if (endsAt) {
    const t = new Date(endsAt as any).getTime();
    if (Number.isFinite(t) && t <= Date.now()) return Math.max(0, priceCents);
  }
  return Math.max(0, Math.round((priceCents * (100 - pct)) / 100));
}

function mapOrder(r: Record<string, any>): ServiceOrder {
  let payload: Record<string, any> = {};
  try {
    payload = typeof r.payload === "string" ? JSON.parse(r.payload) : (r.payload as any) || {};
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
    deliveredAt: r.delivered_at ? text(r.delivered_at) : null,
    downloadedAt: r.downloaded_at ? text(r.downloaded_at) : null,
    downloadCount: typeof r.download_count === 'number' ? r.download_count : Number(r.download_count || 0),
  };
}

export async function listActiveServices(): Promise<PremiumService[]> {
  try {
    const sql = await getSql();
    const rows = await sql`
      select * from premium_services where active = true order by sort_order, title
    `;
    return rows.map(mapService);
  } catch (err) {
    console.error("[listActiveServices]", err);
    return [];
  }
}

export async function listAllServices(): Promise<PremiumService[]> {
  const sql = await getSql();
  const rows = await sql`select * from premium_services order by sort_order, title`;
  return rows.map(mapService);
}

export async function getServiceBySlug(slug: string): Promise<PremiumService | null> {
  const sql = await getSql();
  let rows = await sql`select * from premium_services where slug = ${slug} limit 1`;
  // Ensure CV builder service exists so admin can set download price from day one
  if (!rows[0] && slug === "cv-builder") {
    await sql`
      insert into premium_services (id, slug, title, summary, category, service_type, price_cents, currency, active, sort_order)
      values (${"svc-cv-builder"}, ${"cv-builder"}, ${"Professional CV builder"}, ${"Review your CV free, pay to download."},
        ${"career"}, ${"cv_builder"}, ${50000}, ${"KES"}, ${true}, ${10})
      on conflict do nothing
    `;
    rows = await sql`select * from premium_services where slug = ${slug} limit 1`;
  }
  return rows[0] ? mapService(rows[0]) : null;
}

export async function saveService(input: Partial<PremiumService> & { id?: string; title: string }): Promise<string> {
  const sql = await getSql();
  const id = input.id || `svc-${randomHex(6)}`;
  const slug =
    clean(input.slug || input.title, 80)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || id;
  const existing = await sql`select id from premium_services where id = ${id}`;
  if (existing[0]) {
    await sql`
      update premium_services set
        slug = ${slug},
        title = ${clean(input.title, 120)},
        summary = ${clean(input.summary || "", 300)},
        body = ${text(input.body).slice(0, 5000)},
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
  } else {
    await sql`
      insert into premium_services (
        id, slug, title, summary, body, category, service_type, price_cents, currency,
        active, featured, sort_order, delivery_note
      ) values (
        ${id}, ${slug}, ${clean(input.title, 120)}, ${clean(input.summary || "", 300)},
        ${text(input.body).slice(0, 5000)}, ${input.category || "career"},
        ${input.serviceType || "order"}, ${Math.max(0, Math.round(input.priceCents || 0))},
        ${input.currency || "KES"}, ${input.active !== false}, ${Boolean(input.featured)},
        ${Math.round(input.sortOrder || 0)}, ${clean(input.deliveryNote || "", 200)}
      )
    `;
  }
  await sql`
    update premium_services set
      highlights = ${(input as any).highlights ? String((input as any).highlights).slice(0, 2000) : ""},
      sales_headline = ${clean((input as any).salesHeadline || "", 200)},
      sales_points = ${String((input as any).salesPoints || "").slice(0, 3000)},
      guarantee = ${clean((input as any).guarantee || "", 400)},
      turnaround_text = ${clean((input as any).turnaroundText || "", 200)},
      payment_note = ${clean((input as any).paymentNote || "", 300)},
      faq = ${String((input as any).faq || "").slice(0, 6000)},
      cta_label = ${clean((input as any).ctaLabel || "", 60)},
      allow_attachments = ${(input as any).allowAttachments !== false},
      discount_percent = ${Math.min(90, Math.max(0, Math.round(Number((input as any).discountPercent) || 0)))},
      discount_label = ${clean((input as any).discountLabel || "", 80)},
      discount_ends_at = ${(input as any).discountEndsAt ? new Date((input as any).discountEndsAt) : null}
    where id = ${id}
  `;
  return id;
}

export async function createServiceOrder(input: {
  serviceId: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  brief?: string;
  payload?: Record<string, any>;
}): Promise<ServiceOrder> {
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
      ${clean(input.brief || "", 4000)},
      ${JSON.stringify(input.payload || {})}::jsonb,
      ${s.effectivePriceCents}, ${s.currency},
      ${s.effectivePriceCents > 0 ? "pending_payment" : "paid"},
      ${token}
    )
  `;
  const rows = await sql`select o.*, s.title as service_title from service_orders o join premium_services s on s.id = o.service_id where o.id = ${id}`;
  return mapOrder(rows[0]);
}


/** Email paid CV to customer + mark delivery. Uses site SMTP (same as auth mail). */
export async function deliverCvAfterPayment(orderId: string): Promise<{ emailed: boolean; reason?: string }> {
  await ensureCvOrderColumns();
  const order = await getOrderById(orderId);
  if (!order) return { emailed: false, reason: "Order not found" };
  if (!["paid", "in_progress", "delivered"].includes(order.status)) {
    return { emailed: false, reason: "Not paid" };
  }
  const cv = order.payload as CvPayload;
  const html = renderCvHtml(cv, {
    locked: false,
    templateId: (cv as any)?.templateId,
  });
  const to = String(order.customerEmail || "").trim().toLowerCase();
  if (!to || !to.includes("@")) {
    return { emailed: false, reason: "No customer email on order" };
  }
  const name = String(cv.fullName || order.customerName || "CV").replace(/[^\w\- ]+/g, "_").slice(0, 60);
  const filename = `${name || "CV"}_CV.html`;
  let emailed = false;
  try {
    const { sendAuthEmail } = await import("@/lib/auth/send-auth-email");
    // Prefer attachment if nodemailer path supports it via extended send
    emailed = await sendCvEmail({
      to,
      subject: `Your LedgerlinePress CV — ${cv.fullName || order.customerName || "ready"}`,
      customerName: order.customerName || cv.fullName || "there",
      htmlCv: html,
      filename,
    });
  } catch (e) {
    console.error("[cv-deliver] email failed", e);
    return { emailed: false, reason: e instanceof Error ? e.message : "Email failed" };
  }
  const sql = await getSql();
  await sql`
    update service_orders set
      status = case when status in ('paid', 'in_progress') then 'delivered' else status end,
      delivered_at = coalesce(delivered_at, now()),
      updated_at = now(),
      admin_note = case
        when ${emailed} then left(coalesce(admin_note,'') || ' | CV emailed to customer', 500)
        else admin_note
      end
    where id = ${orderId}
  `.catch(() => null);
  return { emailed, reason: emailed ? undefined : "SMTP not configured or send failed" };
}

async function sendCvEmail(opts: {
  to: string;
  subject: string;
  customerName: string;
  htmlCv: string;
  filename: string;
}): Promise<boolean> {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql`
    select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  const host = String(r.smtp_host || "");
  const fromEmail = String(r.smtp_from_email || "");
  const bodyText =
    `Hi ${opts.customerName},\n\n` +
    `Your professional CV is ready. Open the attached HTML file on your phone or computer, then use Print → Save as PDF if you need a PDF.\n\n` +
    `You can also return to the CV builder and download again anytime with your order link.\n\n` +
    `— LedgerlinePress`;
  const bodyHtml =
    `<p>Hi ${opts.customerName.replace(/</g, "")},</p>` +
    `<p>Your professional CV is ready. The full document is attached as <strong>${opts.filename}</strong>.</p>` +
    `<p>On your phone: open the attachment in a browser, then use <em>Share / Print → Save as PDF</em> if needed.</p>` +
    `<p>— LedgerlinePress</p>`;
  if (!host || !fromEmail) {
    console.warn("[cv-email] SMTP not configured; CV not emailed to", opts.to);
    console.info("[cv-email] subject", opts.subject);
    return false;
  }
  const nodemailer = await import("nodemailer").catch(() => null);
  if (!nodemailer) {
    console.error("[cv-email] nodemailer missing");
    return false;
  }
  const port = Number(r.smtp_port) || 587;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: r.smtp_secure === true || r.smtp_secure === "t" || r.smtp_secure === "true",
    auth: r.smtp_user ? { user: String(r.smtp_user), pass: String(r.smtp_password || "") } : undefined,
  });
  await transport.sendMail({
    from: `"${String(r.smtp_from_name || "LedgerlinePress")}" <${fromEmail}>`,
    to: opts.to,
    subject: opts.subject,
    text: bodyText,
    html: bodyHtml,
    attachments: [
      {
        filename: opts.filename,
        content: opts.htmlCv,
        contentType: "text/html; charset=utf-8",
      },
    ],
  });
  return true;
}


export async function markServiceOrderPaid(input: {
  orderId: string;
  paymentMethod: string;
  paymentRef: string;
}): Promise<void> {
  const sql = await getSql();
  await sql`
    update service_orders set
      status = 'paid',
      payment_method = ${clean(input.paymentMethod, 40)},
      payment_ref = ${clean(input.paymentRef, 120)},
      paid_at = now(),
      updated_at = now()
    where id = ${input.orderId} and status in ('draft', 'pending_payment')
  `;
  // Issue KRA tax invoice + email receipt + optional eTIMS
  try {
    const { onServiceOrderPaid } = await import("./tax");
    await onServiceOrderPaid(input.orderId);
  } catch (e) {
    console.error("[services] tax invoice after pay", e);
  }
  // Auto-email professional CV to customer
  try {
    const result = await deliverCvAfterPayment(input.orderId);
    if (!result.emailed) console.warn("[services] CV email:", result.reason);
  } catch (e) {
    console.error("[services] CV deliver after pay", e);
  }
}

export async function getOrderByToken(token: string): Promise<ServiceOrder | null> {
  if (!token || token.length < 16) return null;
  const sql = await getSql();
  const rows = await sql`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    where o.download_token = ${token}
    limit 1
  `;
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function getOrderById(id: string): Promise<ServiceOrder | null> {
  const sql = await getSql();
  const rows = await sql`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    where o.id = ${id}
    limit 1
  `;
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function listOrders(limit = 80): Promise<ServiceOrder[]> {
  await ensureCvOrderColumns();
  const sql = await getSql();
  const rows = await sql`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    order by o.created_at desc
    limit ${Math.min(200, limit)}
  `;
  return rows.map(mapOrder);
}

export async function updateOrderStatus(id: string, status: string, adminNote?: string): Promise<void> {
  const sql = await getSql();
  const st = ["pending_payment", "paid", "in_progress", "delivered", "cancelled", "refunded"].includes(status)
    ? status
    : "in_progress";
  await sql`
    update service_orders set
      status = ${st},
      admin_note = coalesce(nullif(${clean(adminNote || "", 500)}, ''), admin_note),
      delivered_at = case when ${st} = 'delivered' then now() else delivered_at end,
      updated_at = now()
    where id = ${id}
  `;
}

/** Professional CV HTML — multi-template premium layouts. No watermark when unlocked. Print-ready A4. */
export function renderCvHtml(cv: CvPayload, opts?: { locked?: boolean; sectionOrder?: string[]; templateId?: string }): string {
  // Always use premium template engine (executive / sales / hr / modern)
  return renderPremiumCvHtml(cv as any, {
    locked: opts?.locked,
    templateId: opts?.templateId || cv.templateId || "executive",
  });
  /* legacy single-layout renderer kept below for reference — unreachable
  const esc = (s: string) =>
    text(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /** Allow limited **bold** markers in bullet/summary text */
  const rich = (s: string) =>
    esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const exp = (cv.experience || [])
    .map((e) => {
      const sections = (e.sections || [])
        .filter((sec) => sec.heading || (sec.bullets || []).some(Boolean))
        .map(
          (sec) => `
      ${sec.heading ? `<p class="subhead">${esc(sec.heading)}</p>` : ""}
      <ul>${(sec.bullets || []).filter(Boolean).map((b) => `<li>${rich(b)}</li>`).join("")}</ul>`,
        )
        .join("");
      // Fallback: if no sections but old-style bullets exist on object
      const legacyBullets = (e as any).bullets as string[] | undefined;
      const legacy =
        !sections && legacyBullets?.length
          ? `<ul>${legacyBullets.filter(Boolean).map((b) => `<li>${rich(b)}</li>`).join("")}</ul>`
          : "";
      const achievements = (e.achievements || []).filter(Boolean);
      return `
    <div class="job">
      <div class="job-head">
        <div>
          <span class="job-title">${esc(e.title)}</span>
          ${e.company ? ` <span class="sep">|</span> <span class="company-inline">${esc(e.company)}</span>` : ""}
          ${e.location ? ` <span class="sep">|</span> <span class="loc">${esc(e.location)}</span>` : ""}
        </div>
        <span class="dates">${esc(e.start)}${e.end ? " – " + esc(e.end) : ""}</span>
      </div>
      ${e.scope ? `<p class="scope"><strong>Scope:</strong> ${esc(e.scope)}</p>` : ""}
      ${sections || legacy}
      ${e.tools ? `<p class="tools"><strong>Tools &amp; Systems:</strong> ${esc(e.tools)}</p>` : ""}
      ${
        achievements.length
          ? `<p class="subhead">SELECT ACHIEVEMENTS</p><ul>${achievements.map((a) => `<li>${rich(a)}</li>`).join("")}</ul>`
          : ""
      }
    </div>`;
    })
    .join("");

  const edu = (cv.education || [])
    .map(
      (e) => `
    <div class="edu">
      <div class="job-head">
        <div>
          <span class="job-title">${esc(e.degree)}</span>
          ${e.school ? ` <span class="sep">|</span> <span class="company-inline">${esc(e.school)}</span>` : ""}
        </div>
        <span class="dates">${esc(e.year)}</span>
      </div>
      ${e.detail ? `<p class="detail">${esc(e.detail)}</p>` : ""}
    </div>`,
    )
    .join("");

  const personal = (cv.personalSkills || []).filter(Boolean);
  const skillsLine = (cv.skills || []).filter(Boolean).map(esc).join(" · ");
  const langs = (cv.languages || []).filter(Boolean).map(esc).join(" · ");
  const certs = (cv.certifications || []).filter(Boolean).map(esc).join(" · ");

  const customOrder: string[] = opts?.sectionOrder ?? [];
  const sectionOrder: string[] = customOrder.length ? [...customOrder] : [...DEFAULT_CV_SECTIONS];
  const show = (key: string) => sectionOrder.includes(key);

  const lockBanner = opts?.locked
    ? `<div class="lock-banner">Preview only — pay to download the clean CV with no watermark.</div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(cv.fullName || "CV")} — Curriculum Vitae</title>
<style>
  @page { size: A4; margin: 12mm 14mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "${esc(cv.themeFont || "Calibri")}", "Segoe UI", Arial, sans-serif;
    color: #111;
    line-height: ${Number(cv.lineHeight) > 0 ? Number(cv.lineHeight) : 1.38};
    font-size: ${Number(cv.bodySizePt) > 0 ? Number(cv.bodySizePt) : 10}pt;
    margin: 0;
    background: #fff;
  }
  .page { max-width: 210mm; margin: 0 auto; padding: 10mm 12mm; }
  .lock-banner {
    background: #8B1A2B; color: #fff; text-align: center;
    padding: 7px 10px; font-size: 9pt; margin: -10mm -12mm 10px -12mm;
  }
  /* Header — name centred-strong left style matching executive CVs */
  .name {
    font-family: "${esc(cv.themeHeadingFont || cv.themeFont || "Calibri")}", "Segoe UI", Arial, sans-serif;
    font-size: ${Number(cv.nameSizePt) > 0 ? Number(cv.nameSizePt) : 16}pt; font-weight: 700; letter-spacing: 0.04em;
    text-transform: uppercase; margin: 0 0 4px; text-align: center;
  }
  .contact-line {
    text-align: center; font-size: 9.5pt; color: #222; margin: 0 0 8px;
  }
  .contact-line span + span::before { content: "  |  "; color: #666; }
  .headline {
    text-align: center; font-size: 10pt; font-weight: 700; margin: 0 0 10px;
    color: #111;
  }
  .summary {
    text-align: justify; margin: 0 0 10px; font-size: 9.5pt;
  }
  .skills-profile {
    font-size: 9pt; margin: 0 0 12px; padding: 6px 0;
    border-top: 1px solid #222; border-bottom: 1px solid #222;
  }
  .skills-profile strong { margin-right: 4px; }
  h2 {
    font-family: "${esc(cv.themeHeadingFont || cv.themeFont || "Calibri")}", "Segoe UI", Arial, sans-serif;
    font-size: ${Number(cv.sectionSizePt) > 0 ? Number(cv.sectionSizePt) : 10.5}pt; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.06em; margin: ${Number(cv.sectionSpacingPx) > 0 ? Number(cv.sectionSpacingPx) : 14}px 0 6px;
    border-bottom: 1.5px solid #111; padding-bottom: 2px;
  }
  .job, .edu { margin-bottom: ${Number(cv.sectionSpacingPx) > 0 ? Math.max(6, Number(cv.sectionSpacingPx) - 3) : 11}px; }
  .job-head {
    display: flex; justify-content: space-between; align-items: baseline;
    gap: 10px; margin-bottom: 2px;
  }
  .job-title { font-weight: 700; text-transform: uppercase; font-size: 10pt; }
  .company-inline, .loc { font-weight: 600; font-size: 9.5pt; }
  .sep { color: #666; }
  .dates { font-size: 9pt; font-weight: 600; white-space: nowrap; }
  .scope { font-size: 9pt; margin: 2px 0 4px; color: #222; }
  .subhead {
    font-size: 9pt; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.03em; margin: 6px 0 2px; color: #111;
  }
  ul { margin: 2px 0 4px 16px; padding: 0; }
  li { margin-bottom: 2.5px; text-align: justify; }
  .tools { font-size: 9pt; margin: 4px 0 2px; }
  .detail { margin: 2px 0 0; font-size: 9pt; color: #333; }
  .two-col { display: block; }
  @media print {
    .lock-banner { display: none !important; }
    .page { padding: 0; }
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
<div class="page">
  ${lockBanner}
  <p class="name">${esc(cv.fullName || "YOUR NAME")}</p>
  <p class="contact-line">
    ${[cv.location, cv.phone, cv.email, cv.linkedin, cv.website].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("")}
  </p>
  ${cv.headline ? `<p class="headline">${esc(cv.headline)}</p>` : ""}
  ${show("summary") && cv.summary ? `<p class="summary">${rich(cv.summary)}</p>` : ""}
  ${
    cv.skillsProfile
      ? `<p class="skills-profile"><strong>Skills Profile:</strong> ${esc(cv.skillsProfile)}</p>`
      : skillsLine
        ? `<p class="skills-profile"><strong>Skills Profile:</strong> ${skillsLine}</p>`
        : ""
  }
  ${show("experience") && exp ? `<h2>Professional Experience</h2>${exp}` : ""}
  ${
    personal.length || cv.areasOfExpertise
      ? `<h2>Skills and Competence</h2>
      ${personal.length ? `<p class="subhead">PERSONAL SKILLS AND ATTRIBUTES</p><ul>${personal.map((p) => `<li>${rich(p)}</li>`).join("")}</ul>` : ""}
      ${cv.areasOfExpertise ? `<p class="subhead">AREAS OF EXPERTISE</p><p>${esc(cv.areasOfExpertise)}</p>` : ""}`
      : ""
  }
  ${edu ? `<h2>Education</h2>${edu}` : ""}
  ${langs ? `<p class="tools"><strong>Languages:</strong> ${langs}</p>` : ""}
  ${certs ? `<p class="tools"><strong>Certifications:</strong> ${certs}</p>` : ""}
  ${(() => {
    const list = (cv.refereeList || []).filter((r) => r.name);
    if (list.length) {
      return `<h2>Referees</h2>` + list.map((r) => `
        <div class="edu">
          <div class="job-head">
            <div><span class="job-title">${esc(r.name)}</span>
            ${r.title ? ` <span class="sep">|</span> <span class="company-inline">${esc(r.title)}</span>` : ""}
            ${r.organisation ? ` <span class="sep">|</span> <span class="loc">${esc(r.organisation)}</span>` : ""}</div>
          </div>
          <p class="detail">${[r.phone, r.email].filter(Boolean).map(esc).join(" · ")}</p>
        </div>`).join("");
    }
    return `<h2>Referees</h2><p class="detail">${esc(cv.referees || "Available upon request.")}</p>`;
  })()}
</div>
</body>
</html>`;
}



// ---------- Server functions ----------

async function requireAdmin(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
}

export const listServicesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await listActiveServices();
  } catch (err) {
    console.error("[listServicesFn]", err);
    return [];
  }
});

export const listAllServicesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return listAllServices();
  });

export const getServiceFn = createServerFn({ method: "GET" })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    try {
      return await getServiceBySlug(data.slug);
    } catch (err) {
      console.error("[getServiceFn]", err);
      return null;
    }
  });

export const saveServiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Partial<PremiumService> & { title: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    const id = await saveService(data);
    return { id };
  });

export const createOrderFn = createServerFn({ method: "POST" })
  .validator((input: {
    serviceId: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    brief?: string;
    payload?: Record<string, any>;
  }) => input)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId as string | undefined;
    return createServiceOrder({ ...data, userId });
  });

export const markOrderPaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { orderId: string; paymentMethod: string; paymentRef: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await markServiceOrderPaid(data);
    return { ok: true };
  });

export const listOrdersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return listOrders();
  });

export const updateOrderStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; status: string; adminNote?: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await updateOrderStatus(data.id, data.status, data.adminNote);
    return { ok: true };
  });

export const getOrderByTokenFn = createServerFn({ method: "GET" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }) => {
    const order = await getOrderByToken(data.token);
    if (!order) return null;
    // Only return full unlock if paid/delivered
    const unlocked = ["paid", "in_progress", "delivered"].includes(order.status);
    return {
      ...order,
      // Never expose token reuse carelessly
      unlocked,
      payload: unlocked || order.serviceId ? order.payload : {},
    };
  });

export const previewCvHtmlFn = createServerFn({ method: "POST" })
  .validator((input: { payload: CvPayload; locked?: boolean }) => input)
  .handler(async ({ data }) => {
    const settings = await getServicePaymentSettings();
    return { html: renderCvHtml(data.payload, { locked: data.locked !== false, sectionOrder: settings.cvSectionOrder }) };
  });

export const downloadCvHtmlFn = createServerFn({ method: "POST" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }) => {
    await ensureCvOrderColumns();
    const order = await getOrderByToken(data.token);
    if (!order) throw new Error("Order not found.");
    if (!["paid", "in_progress", "delivered"].includes(order.status)) {
      throw new Error("Payment required before download. Complete payment or wait for desk confirmation.");
    }
    const cv = order.payload as CvPayload;
    const settings = await getServicePaymentSettings();
    const sql = await getSql();
    await sql`
      update service_orders set
        download_count = coalesce(download_count, 0) + 1,
        downloaded_at = coalesce(downloaded_at, now()),
        status = case when status = 'paid' then 'delivered' else status end,
        delivered_at = coalesce(delivered_at, now()),
        updated_at = now()
      where id = ${order.id}
    `.catch(() => null);
    return {
      html: renderCvHtml(cv, {
        locked: false,
        sectionOrder: settings.cvSectionOrder,
        templateId: (cv as any).templateId,
      }),
      filename: `${(cv.fullName || "CV").replace(/[^\w]+/g, "_")}_CV.html`,
    };
  });


/** Start M-Pesa STK for a service order; stores checkout id on payment_ref for callback match. */
export async function initiateServiceStkPayment(orderId: string, phone: string): Promise<{ checkoutRequestId: string }> {
  const sql = await getSql();
  const rows = await sql`
    select o.*, s.title as service_title from service_orders o
    join premium_services s on s.id = o.service_id
    where o.id = ${orderId}
  `;
  if (!rows[0]) throw new Error("Order not found.");
  const order = mapOrder(rows[0]);
  if (["paid", "in_progress", "delivered"].includes(order.status)) {
    throw new Error("Order is already paid.");
  }
  const amountKes = Math.max(1, Math.round(order.amountCents / 100));
  // Dynamic import to avoid circular deps
  const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
  const cfg = await getMpesaConfigFromSettings();
  if (!cfg.enabled) throw new Error("M-Pesa is not enabled. LedgerlinePress can mark payment manually or enable M-Pesa.");
  const origin = (typeof process !== "undefined" && process.env.BETTER_AUTH_URL) || "";
  const callbackUrl = `${origin.replace(/\/$/, "")}/api/mpesa/stk-callback`;
  const result = await stkPush(
    cfg,
    phone,
    amountKes,
    orderId.slice(0, 12),
    `Service ${order.serviceTitle || orderId}`.slice(0, 13),
    callbackUrl,
  );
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

export async function getServicePaymentSettings(): Promise<{
  autoConfirm: boolean;
  autoDownload: boolean;
  cvSectionOrder: string[];
}> {
  const sql = await getSql();
  const rows = await sql`
    select services_auto_confirm, services_auto_download, cv_section_order
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let order: string[] = [...DEFAULT_CV_SECTIONS];
  try {
    const parsed = JSON.parse(String(r.cv_section_order || "[]"));
    if (Array.isArray(parsed) && parsed.length) order = parsed.map(String);
  } catch { /* default */ }
  const autoConfirm = r.services_auto_confirm === undefined || r.services_auto_confirm === null
    ? true
    : flag(r.services_auto_confirm);
  const autoDownload = r.services_auto_download === undefined || r.services_auto_download === null
    ? true
    : flag(r.services_auto_download);
  return { autoConfirm, autoDownload, cvSectionOrder: order };
}

export const initiateServicePaymentFn = createServerFn({ method: "POST" })
  .validator((input: { orderId: string; phone: string }) => input)
  .handler(async ({ data }) => initiateServiceStkPayment(data.orderId, data.phone));

export const serviceOrderStatusFn = createServerFn({ method: "GET" })
  .validator((input: { token: string }) => input)
  .handler(async ({ data }) => {
    const order = await getOrderByToken(data.token);
    if (!order) return null;
    const settings = await getServicePaymentSettings();
    const unlocked = ["paid", "in_progress", "delivered"].includes(order.status);
    return {
      id: order.id,
      status: order.status,
      unlocked,
      autoDownload: settings.autoDownload,
      amountCents: order.amountCents,
      currency: order.currency,
    };
  });

export const servicePaymentSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => getServicePaymentSettings());


/** CV builder orders for admin desk — filter by lifecycle. */
export async function listCvBuilderOrders(filter: "all" | "created" | "pending_payment" | "paid" | "downloaded" = "all") {
  await ensureCvOrderColumns();
  const sql = await getSql();
  const rows = await sql`
    select o.*, s.title as service_title, s.service_type
    from service_orders o
    join premium_services s on s.id = o.service_id
    where s.service_type = 'cv_builder'
       or lower(s.title) like '%cv%'
       or lower(s.title) like '%resume%'
    order by o.created_at desc
    limit 200
  `;
  let list = rows.map(mapOrder);
  if (filter === "pending_payment") list = list.filter((o) => o.status === "pending_payment");
  else if (filter === "paid") list = list.filter((o) => ["paid", "in_progress", "delivered"].includes(o.status));
  else if (filter === "downloaded") list = list.filter((o) => Boolean(o.downloadedAt) || (o.downloadCount || 0) > 0);
  else if (filter === "created") list = list; // all created
  return list;
}

export const listCvBuilderOrdersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input?: { filter?: string }) => input || {})
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(String(me[0]?.role || ""))) throw new Error("Staff only");
    const f = (data?.filter || "all") as any;
    return listCvBuilderOrders(f);
  });


export const deliverCvOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { orderId: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    const role = String(me[0]?.role || "");
    // Staff can always re-send; customers only their own — simplified: staff only from desk
    if (!["admin", "super_admin", "editor"].includes(role)) {
      // allow if order email matches? skip — staff resend
      throw new Error("Staff only");
    }
    return deliverCvAfterPayment(data.orderId);
  });

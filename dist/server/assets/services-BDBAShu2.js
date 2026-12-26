import { a as __toESM, r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { n as renderPremiumCvHtml } from "./cv-templates-CBoofr4D.js";
//#region src/lib/news/services.ts
/**
* Premium paid services: CV builder, revamp, cover letters, etc.
* Admin manages catalogue; customers preview free and pay to unlock delivery/download.
*/
var services_exports = /* @__PURE__ */ __exportAll({
	createOrderFn: () => createOrderFn,
	createServiceOrder: () => createServiceOrder,
	deliverCvAfterPayment: () => deliverCvAfterPayment,
	deliverCvOrderFn: () => deliverCvOrderFn,
	downloadCvHtmlFn: () => downloadCvHtmlFn,
	effectivePrice: () => effectivePrice,
	getOrderById: () => getOrderById,
	getOrderByToken: () => getOrderByToken,
	getServiceFn: () => getServiceFn,
	initiateServicePaymentFn: () => initiateServicePaymentFn,
	listAllServicesFn: () => listAllServicesFn,
	listCvBuilderOrdersFn: () => listCvBuilderOrdersFn,
	listOrdersFn: () => listOrdersFn,
	listServicesFn: () => listServicesFn,
	markOrderPaidFn: () => markOrderPaidFn,
	markServiceOrderPaid: () => markServiceOrderPaid,
	parseFaq: () => parseFaq,
	previewCvHtmlFn: () => previewCvHtmlFn,
	renderCvHtml: () => renderCvHtml,
	saveServiceFn: () => saveServiceFn,
	serviceOrderStatusFn: () => serviceOrderStatusFn,
	updateOrderStatusFn: () => updateOrderStatusFn
});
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
async function ensureCvOrderColumns() {
	const sql = await getSql();
	try {
		await sql.unsafe?.(`alter table service_orders add column if not exists downloaded_at timestamptz`);
		await sql.unsafe?.(`alter table service_orders add column if not exists download_count int not null default 0`);
	} catch {}
}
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
		deliveryNote: text(r.delivery_note),
		highlights: text(r.highlights).split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12),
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
		allowAttachments: r.allow_attachments !== false
	};
}
/** "Q: ... / A: ..." blocks separated by blank lines. */
function parseFaq(raw) {
	return raw.split(/\n\s*\n/).map((block) => {
		const q = (block.match(/^\s*Q:\s*(.+)$/m) || [])[1] || "";
		const a = (block.match(/^\s*A:\s*([\s\S]+)$/m) || [])[1] || "";
		return {
			q: q.trim(),
			a: a.trim()
		};
	}).filter((x) => x.q && x.a).slice(0, 12);
}
/** Admin price minus an active discount (no end date, or an end date still in the future). */
function effectivePrice(priceCents, discountPercent, endsAt) {
	const pct = Math.min(90, Math.max(0, Math.round(Number(discountPercent) || 0)));
	if (!pct || priceCents <= 0) return Math.max(0, priceCents);
	if (endsAt) {
		const t = new Date(endsAt).getTime();
		if (Number.isFinite(t) && t <= Date.now()) return Math.max(0, priceCents);
	}
	return Math.max(0, Math.round(priceCents * (100 - pct) / 100));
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
		deliveredAt: r.delivered_at ? text(r.delivered_at) : null,
		downloadedAt: r.downloaded_at ? text(r.downloaded_at) : null,
		downloadCount: typeof r.download_count === "number" ? r.download_count : Number(r.download_count || 0)
	};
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
      ${s.effectivePriceCents}, ${s.currency},
      ${s.effectivePriceCents > 0 ? "pending_payment" : "paid"},
      ${token}
    )
  `;
	return mapOrder((await sql`select o.*, s.title as service_title from service_orders o join premium_services s on s.id = o.service_id where o.id = ${id}`)[0]);
}
/** Email paid CV to customer + mark delivery. Uses site SMTP (same as auth mail). */
async function deliverCvAfterPayment(orderId) {
	await ensureCvOrderColumns();
	const order = await getOrderById(orderId);
	if (!order) return {
		emailed: false,
		reason: "Order not found"
	};
	if (![
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status)) return {
		emailed: false,
		reason: "Not paid"
	};
	const cv = order.payload;
	const html = renderCvHtml(cv, {
		locked: false,
		templateId: cv?.templateId
	});
	const to = String(order.customerEmail || "").trim().toLowerCase();
	if (!to || !to.includes("@")) return {
		emailed: false,
		reason: "No customer email on order"
	};
	const filename = `${String(cv.fullName || order.customerName || "CV").replace(/[^\w\- ]+/g, "_").slice(0, 60) || "CV"}_CV.html`;
	let emailed = false;
	try {
		const { sendAuthEmail } = await import("./send-auth-email-Cy2qvpT9.js").then((n) => n.n);
		emailed = await sendCvEmail({
			to,
			subject: `Your LedgerlinePress CV — ${cv.fullName || order.customerName || "ready"}`,
			customerName: order.customerName || cv.fullName || "there",
			htmlCv: html,
			filename
		});
	} catch (e) {
		console.error("[cv-deliver] email failed", e);
		return {
			emailed: false,
			reason: e instanceof Error ? e.message : "Email failed"
		};
	}
	await (await getSql())`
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
	return {
		emailed,
		reason: emailed ? void 0 : "SMTP not configured or send failed"
	};
}
async function sendCvEmail(opts) {
	const { getSql } = await import("./db-RUbJNqVS.js").then((n) => n.t);
	const r = (await (await getSql())`
    select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
    from site_settings where id = 1
  `)[0] || {};
	const host = String(r.smtp_host || "");
	const fromEmail = String(r.smtp_from_email || "");
	const bodyText = `Hi ${opts.customerName},\n\nYour professional CV is ready. Open the attached HTML file on your phone or computer, then use Print → Save as PDF if you need a PDF.\n\nYou can also return to the CV builder and download again anytime with your order link.\n\n— LedgerlinePress`;
	const bodyHtml = `<p>Hi ${opts.customerName.replace(/</g, "")},</p><p>Your professional CV is ready. The full document is attached as <strong>${opts.filename}</strong>.</p><p>On your phone: open the attachment in a browser, then use <em>Share / Print → Save as PDF</em> if needed.</p><p>— LedgerlinePress</p>`;
	if (!host || !fromEmail) {
		console.warn("[cv-email] SMTP not configured; CV not emailed to", opts.to);
		console.info("[cv-email] subject", opts.subject);
		return false;
	}
	const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)).catch(() => null);
	if (!nodemailer) {
		console.error("[cv-email] nodemailer missing");
		return false;
	}
	const port = Number(r.smtp_port) || 587;
	await nodemailer.createTransport({
		host,
		port,
		secure: r.smtp_secure === true || r.smtp_secure === "t" || r.smtp_secure === "true",
		auth: r.smtp_user ? {
			user: String(r.smtp_user),
			pass: String(r.smtp_password || "")
		} : void 0
	}).sendMail({
		from: `"${String(r.smtp_from_name || "LedgerlinePress")}" <${fromEmail}>`,
		to: opts.to,
		subject: opts.subject,
		text: bodyText,
		html: bodyHtml,
		attachments: [{
			filename: opts.filename,
			content: opts.htmlCv,
			contentType: "text/html; charset=utf-8"
		}]
	});
	return true;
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
		const { onServiceOrderPaid } = await import("./tax-D5g9tEC5.js").then((n) => n.a);
		await onServiceOrderPaid(input.orderId);
	} catch (e) {
		console.error("[services] tax invoice after pay", e);
	}
	try {
		const result = await deliverCvAfterPayment(input.orderId);
		if (!result.emailed) console.warn("[services] CV email:", result.reason);
	} catch (e) {
		console.error("[services] CV deliver after pay", e);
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
async function getOrderById(id) {
	const rows = await (await getSql())`
    select o.*, s.title as service_title
    from service_orders o
    join premium_services s on s.id = o.service_id
    where o.id = ${id}
    limit 1
  `;
	return rows[0] ? mapOrder(rows[0]) : null;
}
/** Professional CV HTML — multi-template premium layouts. No watermark when unlocked. Print-ready A4. */
function renderCvHtml(cv, opts) {
	return renderPremiumCvHtml(cv, {
		locked: opts?.locked,
		templateId: opts?.templateId || cv.templateId || "executive"
	});
}
var listServicesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("ca42b92a65299c112078ab6c44dd85be8015a26b30d228b687d66f2036e49320"));
var listAllServicesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("09a9651d7eba2f936c050fb4e960dc34f737a6bffb2cf87ba401b721934f67c1"));
var getServiceFn = createServerFn({ method: "GET" }).validator((input) => input).handler(createSsrRpc("3af56288e1eae58f0510bb0e55e2b321e37bc5fdbd56b4f3b3ce931bdd676dc5"));
var saveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("4869eb2a5bc88e1e0ea2734da75919fe57a5f7fba3f32fe9ca0f5ad270fc54a9"));
var createOrderFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("cb0c7a3deccec847b1b1f53ae12947133e4ba3fdb11ce151df4f42a4d4c62924"));
var markOrderPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("9f5794258f2740f7161ff03356f342e9dccaa8b8a4233db3b356b339da3b88c0"));
var listOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4df0a8cdb39552a50375368c6d02e831ffe8b96f3a465350026183c55e13832d"));
var updateOrderStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("0cd996a2de4982dde227fee35d644eb5bdc66ef07943ca64818d88087cc830ab"));
createServerFn({ method: "GET" }).validator((input) => input).handler(createSsrRpc("93dbbd3644a7e7678933aa18c56b280c94cab3877a097a1a820cdd6763fd69ab"));
var previewCvHtmlFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("3de0d27b856cc752cd2307b548d02e339fb559be235f36f7cad7fc54ed4430cb"));
var downloadCvHtmlFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("1fc110cc7eed6633cfc5f8eb9d25029fbbce19e34ca7162e5f477cbb0bc4a25f"));
var initiateServicePaymentFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("02a20d144c91e825cedb03acc2871b87ea7ae58a462de70a49a5c5520dc9aa1e"));
var serviceOrderStatusFn = createServerFn({ method: "GET" }).validator((input) => input).handler(createSsrRpc("5917ba1f53c7339c022ba5c3bb4f5addde5f8ad508f38bf50ee81ace684d1214"));
createServerFn({ method: "GET" }).handler(createSsrRpc("8e7dbb566b47a63ddb1bc5db39d45adf5b73dd283349f3751fdab0b1a6327767"));
var listCvBuilderOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => input || {}).handler(createSsrRpc("0540b7999b9d96e518c60bfa186c517664c1816bfda8c4cf97af91c63f92b85b"));
var deliverCvOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("b109840dab02c2e1a9acc745893b0462d13d9169802f49b71d652b7c619d55cd"));
//#endregion
export { serviceOrderStatusFn as _, getOrderById as a, initiateServicePaymentFn as c, listOrdersFn as d, listServicesFn as f, saveServiceFn as g, previewCvHtmlFn as h, downloadCvHtmlFn as i, listAllServicesFn as l, markServiceOrderPaid as m, createServiceOrder as n, getOrderByToken as o, markOrderPaidFn as p, deliverCvOrderFn as r, getServiceFn as s, createOrderFn as t, listCvBuilderOrdersFn as u, services_exports as v, updateOrderStatusFn as y };

//# sourceMappingURL=services-BDBAShu2.js.map
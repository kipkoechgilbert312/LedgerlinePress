import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { n as renderPremiumCvHtml } from "./cv-templates-CBoofr4D.js";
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
async function ensureCvOrderColumns() {
	const sql = await getSql();
	try {
		await sql.unsafe?.(`alter table service_orders add column if not exists downloaded_at timestamptz`);
		await sql.unsafe?.(`alter table service_orders add column if not exists download_count int not null default 0`);
	} catch {}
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
		await sql`
      insert into premium_services (id, slug, title, summary, category, service_type, price_cents, currency, active, sort_order)
      values (${"svc-cv-builder"}, ${"cv-builder"}, ${"Professional CV builder"}, ${"Review your CV free, pay to download."},
        ${"career"}, ${"cv_builder"}, ${5e4}, ${"KES"}, ${true}, ${10})
      on conflict do nothing
    `;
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
	await sql`
    update premium_services set
      highlights = ${input.highlights ? String(input.highlights).slice(0, 2e3) : ""},
      sales_headline = ${clean(input.salesHeadline || "", 200)},
      sales_points = ${String(input.salesPoints || "").slice(0, 3e3)},
      guarantee = ${clean(input.guarantee || "", 400)},
      turnaround_text = ${clean(input.turnaroundText || "", 200)},
      payment_note = ${clean(input.paymentNote || "", 300)},
      faq = ${String(input.faq || "").slice(0, 6e3)},
      cta_label = ${clean(input.ctaLabel || "", 60)},
      allow_attachments = ${input.allowAttachments !== false},
      discount_percent = ${Math.min(90, Math.max(0, Math.round(Number(input.discountPercent) || 0)))},
      discount_label = ${clean(input.discountLabel || "", 80)},
      discount_ends_at = ${input.discountEndsAt ? new Date(input.discountEndsAt) : null}
    where id = ${id}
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
      ${s.effectivePriceCents}, ${s.currency},
      ${s.effectivePriceCents > 0 ? "pending_payment" : "paid"},
      ${token}
    )
  `;
	return mapOrder((await sql`select o.*, s.title as service_title from service_orders o join premium_services s on s.id = o.service_id where o.id = ${id}`)[0]);
}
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
	const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default)).catch(() => null);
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
async function listOrders(limit = 80) {
	await ensureCvOrderColumns();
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
	await ensureCvOrderColumns();
	const order = await getOrderByToken(data.token);
	if (!order) throw new Error("Order not found.");
	if (![
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status)) throw new Error("Payment required before download. Complete payment or wait for desk confirmation.");
	const cv = order.payload;
	const settings = await getServicePaymentSettings();
	await (await getSql())`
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
			templateId: cv.templateId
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
	const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa-EUMYuaSq.js").then((n) => n.n);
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
async function listCvBuilderOrders(filter = "all") {
	await ensureCvOrderColumns();
	let list = (await (await getSql())`
    select o.*, s.title as service_title, s.service_type
    from service_orders o
    join premium_services s on s.id = o.service_id
    where s.service_type = 'cv_builder'
       or lower(s.title) like '%cv%'
       or lower(s.title) like '%resume%'
    order by o.created_at desc
    limit 200
  `).map(mapOrder);
	if (filter === "pending_payment") list = list.filter((o) => o.status === "pending_payment");
	else if (filter === "paid") list = list.filter((o) => [
		"paid",
		"in_progress",
		"delivered"
	].includes(o.status));
	else if (filter === "downloaded") list = list.filter((o) => Boolean(o.downloadedAt) || (o.downloadCount || 0) > 0);
	else if (filter === "created") list = list;
	return list;
}
var listCvBuilderOrdersFn_createServerFn_handler = createServerRpc({
	id: "0540b7999b9d96e518c60bfa186c517664c1816bfda8c4cf97af91c63f92b85b",
	name: "listCvBuilderOrdersFn",
	filename: "src/lib/news/services.ts"
}, (opts) => listCvBuilderOrdersFn.__executeServer(opts));
var listCvBuilderOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => input || {}).handler(listCvBuilderOrdersFn_createServerFn_handler, async ({ context, data }) => {
	const me = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(String(me[0]?.role || ""))) throw new Error("Staff only");
	return listCvBuilderOrders(data?.filter || "all");
});
var deliverCvOrderFn_createServerFn_handler = createServerRpc({
	id: "b109840dab02c2e1a9acc745893b0462d13d9169802f49b71d652b7c619d55cd",
	name: "deliverCvOrderFn",
	filename: "src/lib/news/services.ts"
}, (opts) => deliverCvOrderFn.__executeServer(opts));
var deliverCvOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(deliverCvOrderFn_createServerFn_handler, async ({ context, data }) => {
	const me = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	const role = String(me[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
	return deliverCvAfterPayment(data.orderId);
});
//#endregion
export { createOrderFn_createServerFn_handler, deliverCvOrderFn_createServerFn_handler, downloadCvHtmlFn_createServerFn_handler, getOrderByTokenFn_createServerFn_handler, getServiceFn_createServerFn_handler, initiateServicePaymentFn_createServerFn_handler, listAllServicesFn_createServerFn_handler, listCvBuilderOrdersFn_createServerFn_handler, listOrdersFn_createServerFn_handler, listServicesFn_createServerFn_handler, markOrderPaidFn_createServerFn_handler, previewCvHtmlFn_createServerFn_handler, saveServiceFn_createServerFn_handler, serviceOrderStatusFn_createServerFn_handler, servicePaymentSettingsFn_createServerFn_handler, updateOrderStatusFn_createServerFn_handler };

//# sourceMappingURL=services-WHANUjCl.js.map
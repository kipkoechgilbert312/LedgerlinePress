import { a as getSql } from "./db-dGiGG_k4.js";
import { t as ensureRuntimeSchema } from "./runtime-schema.server-U-bLm3GH.js";
import { n as createServiceOrder } from "./services-BGZ-Jtx3.js";
var MIME_BY_EXT = {
	pdf: "application/pdf",
	doc: "application/msword",
	docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};
var B64 = /^[A-Za-z0-9+/]*={0,2}$/;
/** Strict base64 decode. Rejects anything that is not base64, and oversize input. */
function decodeUpload(dataBase64) {
	const raw = String(dataBase64 || "").replace(/^data:[^,]*,/, "").replace(/\s+/g, "");
	if (!raw || raw.length % 4 !== 0 || !B64.test(raw)) throw new Error("The file could not be read. Please attach it again.");
	if (Math.floor(raw.length * 3 / 4) - (raw.endsWith("==") ? 2 : raw.endsWith("=") ? 1 : 0) > 4194304) throw new Error("Your CV must be 4 MB or smaller.");
	const bin = atob(raw);
	const bytes = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	if (bytes.length === 0) throw new Error("The file is empty.");
	if (bytes.length > 4194304) throw new Error("Your CV must be 4 MB or smaller.");
	return bytes;
}
function latin1(bytes, max = bytes.length) {
	let out = "";
	const end = Math.min(bytes.length, max);
	const CHUNK = 32768;
	for (let i = 0; i < end; i += CHUNK) out += String.fromCharCode(...bytes.subarray(i, Math.min(end, i + CHUNK)));
	return out;
}
/** Same text as UTF-16LE (how Word stores names inside .doc files). */
function utf16le(s) {
	return s.split("").join("\0") + "\0";
}
function startsWith(bytes, sig) {
	return sig.every((b, i) => bytes[i] === b);
}
/** Detects the real type of the bytes and refuses anything unsafe. */
function inspectCvBytes(bytes, declaredMime) {
	if (latin1(bytes, 1024).includes("%PDF-")) {
		const body = latin1(bytes);
		if ([
			"/JavaScript",
			"/JS ",
			"/JS(",
			"/JS<",
			"/Launch",
			"/EmbeddedFile",
			"/RichMedia"
		].some((p) => body.includes(p))) throw new Error("This PDF contains active content, which we cannot accept. Save a clean copy and attach it again.");
		return finish("pdf", declaredMime);
	}
	if (startsWith(bytes, [
		80,
		75,
		3,
		4
	])) {
		const body = latin1(bytes);
		if (!body.includes("word/document.xml") || !body.includes("[Content_Types].xml")) throw new Error("This file is not a valid Word document.");
		if (body.includes("vbaProject.bin") || body.includes("oleObject") || body.includes("activeX")) throw new Error("This Word file contains macros or embedded objects, which we cannot accept. Remove them and attach it again.");
		return finish("docx", declaredMime);
	}
	if (startsWith(bytes, [
		208,
		207,
		17,
		224,
		161,
		177,
		26,
		225
	])) {
		const body = latin1(bytes);
		if ([
			"_VBA_PROJECT",
			"VBA",
			"Macros"
		].some((n) => body.includes(n) || body.includes(utf16le(n)))) throw new Error("This Word file contains macros, which we cannot accept. Save it without macros and attach it again.");
		return finish("doc", declaredMime);
	}
	throw new Error("Attach your CV as a PDF or Word document.");
}
function finish(ext, declaredMime) {
	if (declaredMime && declaredMime !== MIME_BY_EXT[ext] && declaredMime !== "application/octet-stream") throw new Error("The file type does not match its contents. Attach a PDF or Word document.");
	return {
		ext,
		mime: MIME_BY_EXT[ext]
	};
}
/** Safe, short display name: no paths, no control characters, no odd symbols. */
function safeFilename(name, ext) {
	return `${String(name || "cv").split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, "").replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9 _-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "cv"}.${ext}`;
}
//#endregion
//#region src/lib/news/revamp-orders.server.ts
/**
* Premium service orders, with an optional CV attachment for services that accept one.
* Security:
* - Every field is validated and length-limited before it reaches the database.
* - All SQL is parameterised (no string-built queries).
* - Uploads are checked by content (magic bytes), refused if they contain macros or active
*   content, and stored under a safe generated name.
* - Attachments are only visible to staff once the order is paid.
* - Customers can read an order's status only with the email that placed it.
* - Orders per email are rate-limited to slow down abuse.
*/
var PAID = [
	"paid",
	"in_progress",
	"delivered"
];
var ORDERS_PER_EMAIL_PER_HOUR = 5;
var EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[A-Za-z]{2,24}$/;
var PHONE_RE = /^\+?[0-9 ()-]{7,20}$/;
function cleanText(v, max) {
	return String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}
function cleanEmail(v) {
	const e = cleanText(v, 190).toLowerCase();
	if (!EMAIL_RE.test(e)) throw new Error("Enter a valid email address.");
	return e;
}
function cleanPhone(v) {
	const p = cleanText(v, 20);
	if (!p) return "";
	if (!PHONE_RE.test(p)) throw new Error("Enter a valid phone number.");
	return p;
}
async function serviceForOrder(serviceId) {
	await ensureRuntimeSchema();
	const r = (await (await getSql())`
    select * from premium_services where id = ${cleanText(serviceId, 80)} and active = true limit 1
  `)[0];
	if (!r) throw new Error("This service is not available.");
	return {
		id: String(r.id),
		serviceType: String(r.service_type),
		allowAttachments: r.allow_attachments !== false
	};
}
/** Places the order and, where the service accepts one, stores the checked CV with it. */
async function placeOrderWithCv(input) {
	const name = cleanText(input.customerName, 120);
	if (name.length < 2) throw new Error("Enter your full name.");
	const email = cleanEmail(input.customerEmail);
	const phone = cleanPhone(input.customerPhone);
	const brief = cleanText(input.brief, 1500);
	await ensureRuntimeSchema();
	const svc = await serviceForOrder(input.serviceId);
	const hasFile = Boolean(input.cvFile && input.cvFile.dataBase64);
	if (hasFile && !svc.allowAttachments) throw new Error("This service does not accept attachments.");
	if (!hasFile && svc.allowAttachments && svc.serviceType === "cv_revamp") throw new Error("Attach your current CV so our editor can start as soon as payment is confirmed.");
	const sql = await getSql();
	const recent = await sql`
    select count(*)::int as c from service_orders
    where lower(customer_email) = ${email} and created_at > now() - interval '1 hour'
  `;
	if (Number(recent[0]?.c || 0) >= ORDERS_PER_EMAIL_PER_HOUR) throw new Error("Too many orders from this email in the last hour. Please try again later.");
	let file = null;
	if (hasFile) {
		const bytes = decodeUpload(input.cvFile.dataBase64);
		const type = inspectCvBytes(bytes, cleanText(input.cvFile.mime, 100));
		file = {
			ext: type.ext,
			mime: type.mime,
			data: String(input.cvFile.dataBase64).replace(/^data:[^,]*,/, "").replace(/\s+/g, ""),
			size: bytes.length,
			name: safeFilename(input.cvFile.filename, type.ext)
		};
	}
	const order = await createServiceOrder({
		serviceId: svc.id,
		customerName: name,
		customerEmail: email,
		customerPhone: phone,
		brief
	});
	if (file) await sql`
      insert into service_order_files (id, order_id, filename, mime, size_bytes, data_base64)
      values (${crypto.randomUUID()}, ${order.id}, ${file.name}, ${file.mime}, ${file.size}, ${file.data})
    `;
	return {
		id: String(order.id),
		status: String(order.status),
		amountCents: Number(order.amountCents) || 0,
		currency: String(order.currency || "KES"),
		cvAttached: Boolean(file)
	};
}
async function revampOrderStatus(orderId, email) {
	const sql = await getSql();
	const r = (await sql`
    select o.id, o.status, o.amount_cents, o.currency, o.customer_email,
           s.title as service_title, s.service_type
    from service_orders o join premium_services s on s.id = o.service_id
    where o.id = ${cleanText(orderId, 80)} limit 1
  `)[0];
	if (!r || String(r.customer_email).toLowerCase() !== cleanText(email, 190).toLowerCase()) return null;
	const files = await sql`select count(*)::int as c from service_order_files where order_id = ${r.id}`;
	return {
		id: String(r.id),
		status: String(r.status),
		amountCents: Number(r.amount_cents) || 0,
		currency: String(r.currency || "KES"),
		serviceTitle: String(r.service_title || ""),
		serviceType: String(r.service_type || ""),
		unlocked: PAID.includes(String(r.status)),
		cvSubmitted: Number(files[0]?.c || 0) > 0
	};
}
/** Upload a CV after payment, for customers who did not attach one with the order. */
async function submitRevampCv(input) {
	await ensureRuntimeSchema();
	const sql = await getSql();
	const r = (await sql`
    select o.id, o.status, o.customer_email, s.allow_attachments
    from service_orders o join premium_services s on s.id = o.service_id
    where o.id = ${cleanText(input.orderId, 80)} limit 1
  `)[0];
	if (!r || String(r.customer_email).toLowerCase() !== cleanEmail(input.email)) throw new Error("Order not found for this email.");
	if (r.allow_attachments === false) throw new Error("This order does not accept attachments.");
	if (!PAID.includes(String(r.status))) throw new Error("Complete payment for this order first.");
	const bytes = decodeUpload(input.dataBase64);
	const type = inspectCvBytes(bytes, cleanText(input.mime, 100));
	const fileId = crypto.randomUUID();
	await sql`
    insert into service_order_files (id, order_id, filename, mime, size_bytes, data_base64)
    values (${fileId}, ${r.id}, ${safeFilename(input.filename, type.ext)}, ${type.mime}, ${bytes.length},
            ${String(input.dataBase64).replace(/^data:[^,]*,/, "").replace(/\s+/g, "")})
  `;
	return {
		ok: true,
		fileId,
		filename: safeFilename(input.filename, type.ext)
	};
}
/** Staff: orders with customer email. Attachments are listed only for paid orders. */
async function listRevampOrders() {
	const sql = await getSql();
	const orders = await sql`
    select o.id, o.customer_name, o.customer_email, o.customer_phone, o.amount_cents, o.currency,
           o.status, o.brief, o.created_at, o.paid_at, s.title as service_title, s.service_type
    from service_orders o join premium_services s on s.id = o.service_id
    where o.id in (select order_id from service_order_files)
    order by o.created_at desc limit 200
  `;
	if (!orders.length) return [];
	const files = await sql`
    select id, order_id, filename, mime, size_bytes, created_at
    from service_order_files where order_id = any(${orders.map((o) => String(o.id))}::text[]) order by created_at desc
  `;
	return orders.map((o) => {
		const paid = PAID.includes(String(o.status));
		const all = files.filter((f) => String(f.order_id) === String(o.id));
		return {
			id: String(o.id),
			customerName: String(o.customer_name || ""),
			customerEmail: String(o.customer_email || ""),
			customerPhone: String(o.customer_phone || ""),
			amountCents: Number(o.amount_cents) || 0,
			currency: String(o.currency || "KES"),
			status: String(o.status),
			paid,
			brief: String(o.brief || ""),
			createdAt: o.created_at ? new Date(o.created_at).toISOString() : "",
			paidAt: o.paid_at ? new Date(o.paid_at).toISOString() : "",
			serviceTitle: String(o.service_title || ""),
			files: paid ? all.map((f) => ({
				id: String(f.id),
				filename: String(f.filename),
				mime: String(f.mime),
				sizeBytes: Number(f.size_bytes) || 0,
				createdAt: f.created_at ? new Date(f.created_at).toISOString() : ""
			})) : [],
			pendingFileCount: paid ? 0 : all.length
		};
	});
}
/** Staff: one attachment, only for paid orders. */
async function getRevampFile(fileId) {
	const r = (await (await getSql())`
    select f.filename, f.mime, f.data_base64, o.status
    from service_order_files f join service_orders o on o.id = f.order_id
    where f.id = ${cleanText(fileId, 80)} limit 1
  `)[0];
	if (!r) return null;
	if (!PAID.includes(String(r.status))) throw new Error("Payment is required before this CV can be opened.");
	return {
		filename: String(r.filename),
		mime: String(r.mime),
		dataBase64: String(r.data_base64)
	};
}
//#endregion
export { getRevampFile, listRevampOrders, placeOrderWithCv, revampOrderStatus, submitRevampCv };

//# sourceMappingURL=revamp-orders.server-BenrCKnp.js.map
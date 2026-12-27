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
import { getSql } from "@/lib/db";
import { createServiceOrder } from "./services";
import { decodeUpload, inspectCvBytes, safeFilename } from "./upload-guard.server";
import { ensureRuntimeSchema } from "./runtime-schema.server";

const PAID = ["paid", "in_progress", "delivered"];
const ORDERS_PER_EMAIL_PER_HOUR = 5;
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[A-Za-z]{2,24}$/;
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/;

export function cleanText(v: unknown, max: number) {
  return String(v ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

export function cleanEmail(v: unknown) {
  const e = cleanText(v, 190).toLowerCase();
  if (!EMAIL_RE.test(e)) throw new Error("Enter a valid email address.");
  return e;
}

function cleanPhone(v: unknown) {
  const p = cleanText(v, 20);
  if (!p) return "";
  if (!PHONE_RE.test(p)) throw new Error("Enter a valid phone number.");
  return p;
}

async function serviceForOrder(serviceId: string) {
  await ensureRuntimeSchema();
  const sql = await getSql();
  const rows = await sql`
    select * from premium_services where id = ${cleanText(serviceId, 80)} and active = true limit 1
  `;
  const r: any = rows[0];
  if (!r) throw new Error("This service is not available.");
  return { id: String(r.id), serviceType: String(r.service_type), allowAttachments: r.allow_attachments !== false };
}

/** Places the order and, where the service accepts one, stores the checked CV with it. */
export async function placeOrderWithCv(input: {
  serviceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  brief?: string;
  cvFile?: { filename: string; mime: string; dataBase64: string } | null;
}) {
  const name = cleanText(input.customerName, 120);
  if (name.length < 2) throw new Error("Enter your full name.");
  const email = cleanEmail(input.customerEmail);
  const phone = cleanPhone(input.customerPhone);
  const brief = cleanText(input.brief, 1500);
  await ensureRuntimeSchema();
  const svc = await serviceForOrder(input.serviceId);

  const hasFile = Boolean(input.cvFile && input.cvFile.dataBase64);
  if (hasFile && !svc.allowAttachments) throw new Error("This service does not accept attachments.");
  if (!hasFile && svc.allowAttachments && svc.serviceType === "cv_revamp") {
    throw new Error("Attach your current CV so our editor can start as soon as payment is confirmed.");
  }

  // Rate limit: slows down automated ordering from one email address.
  const sql = await getSql();
  const recent = await sql`
    select count(*)::int as c from service_orders
    where lower(customer_email) = ${email} and created_at > now() - interval '1 hour'
  `;
  if (Number(recent[0]?.c || 0) >= ORDERS_PER_EMAIL_PER_HOUR) {
    throw new Error("Too many orders from this email in the last hour. Please try again later.");
  }

  // Check the file before anything is saved.
  let file: { ext: string; mime: string; data: string; size: number; name: string } | null = null;
  if (hasFile) {
    const bytes = decodeUpload(input.cvFile!.dataBase64);
    const type = inspectCvBytes(bytes, cleanText(input.cvFile!.mime, 100));
    file = {
      ext: type.ext,
      mime: type.mime,
      data: String(input.cvFile!.dataBase64).replace(/^data:[^,]*,/, "").replace(/\s+/g, ""),
      size: bytes.length,
      name: safeFilename(input.cvFile!.filename, type.ext),
    };
  }

  const order = await createServiceOrder({
    serviceId: svc.id,
    customerName: name,
    customerEmail: email,
    customerPhone: phone,
    brief,
  });
  if (file) {
    await sql`
      insert into service_order_files (id, order_id, filename, mime, size_bytes, data_base64)
      values (${crypto.randomUUID()}, ${order.id}, ${file.name}, ${file.mime}, ${file.size}, ${file.data})
    `;
  }
  return {
    id: String(order.id),
    status: String(order.status),
    amountCents: Number(order.amountCents) || 0,
    currency: String(order.currency || "KES"),
    cvAttached: Boolean(file),
  };
}

export async function revampOrderStatus(orderId: string, email: string) {
  const sql = await getSql();
  const id = cleanText(orderId, 80);
  const rows = await sql`
    select o.id, o.status, o.amount_cents, o.currency, o.customer_email,
           s.title as service_title, s.service_type
    from service_orders o join premium_services s on s.id = o.service_id
    where o.id = ${id} limit 1
  `;
  const r = rows[0];
  // Same answer for "not found" and "wrong email": never reveal other orders.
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
    cvSubmitted: Number(files[0]?.c || 0) > 0,
  };
}

/** Upload a CV after payment, for customers who did not attach one with the order. */
export async function submitRevampCv(input: { orderId: string; email: string; filename: string; mime: string; dataBase64: string }) {
  await ensureRuntimeSchema();
  const sql = await getSql();
  const id = cleanText(input.orderId, 80);
  const rows = await sql`
    select o.id, o.status, o.customer_email, s.allow_attachments
    from service_orders o join premium_services s on s.id = o.service_id
    where o.id = ${id} limit 1
  `;
  const r = rows[0];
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
  return { ok: true, fileId, filename: safeFilename(input.filename, type.ext) };
}

/** Staff: orders with customer email. Attachments are listed only for paid orders. */
export async function listRevampOrders() {
  const sql = await getSql();
  const orders = await sql`
    select o.id, o.customer_name, o.customer_email, o.customer_phone, o.amount_cents, o.currency,
           o.status, o.brief, o.created_at, o.paid_at, s.title as service_title, s.service_type
    from service_orders o join premium_services s on s.id = o.service_id
    where o.id in (select order_id from service_order_files)
    order by o.created_at desc limit 200
  `;
  if (!orders.length) return [];
  const ids = orders.map((o: any) => String(o.id));
  const files = await sql`
    select id, order_id, filename, mime, size_bytes, created_at
    from service_order_files where order_id = any(${ids}::text[]) order by created_at desc
  `;
  return orders.map((o: any) => {
    const paid = PAID.includes(String(o.status));
    const all = files.filter((f: any) => String(f.order_id) === String(o.id));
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
      files: paid
        ? all.map((f: any) => ({
            id: String(f.id),
            filename: String(f.filename),
            mime: String(f.mime),
            sizeBytes: Number(f.size_bytes) || 0,
            createdAt: f.created_at ? new Date(f.created_at).toISOString() : "",
          }))
        : [],
      pendingFileCount: paid ? 0 : all.length,
    };
  });
}

/** Staff: one attachment, only for paid orders. */
export async function getRevampFile(fileId: string) {
  const sql = await getSql();
  const rows = await sql`
    select f.filename, f.mime, f.data_base64, o.status
    from service_order_files f join service_orders o on o.id = f.order_id
    where f.id = ${cleanText(fileId, 80)} limit 1
  `;
  const r = rows[0];
  if (!r) return null;
  if (!PAID.includes(String(r.status))) throw new Error("Payment is required before this CV can be opened.");
  return { filename: String(r.filename), mime: String(r.mime), dataBase64: String(r.data_base64) };
}

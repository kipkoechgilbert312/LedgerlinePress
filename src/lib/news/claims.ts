/** Failed payment claims — user attaches screenshot + message, admin verifies by transaction code */
import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }

export async function submitClaim(input: {
  userId?: string; email: string; phone: string; amountCents: number;
  method: string; transactionCode: string; screenshotUrl: string; message: string;
}): Promise<string> {
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into payment_claims (id, user_id, email, phone, amount_cents, method, transaction_code, screenshot_url, message, status)
    values (${id}, ${input.userId || null}, ${input.email.slice(0,120)}, ${input.phone.slice(0,30)},
      ${Math.max(0, input.amountCents)}, ${input.method.slice(0,20)}, ${input.transactionCode.slice(0,40)},
      ${input.screenshotUrl.slice(0,500)}, ${input.message.slice(0,1000)}, 'pending')
  `;
  return id;
}

export async function listClaims(status?: string) {
  const sql = await getSql();
  const rows = status
    ? await sql`select * from payment_claims where status = ${status} order by created_at desc limit 100`
    : await sql`select * from payment_claims order by created_at desc limit 100`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    email: text(r.email),
    phone: text(r.phone),
    amountCents: num(r.amount_cents),
    method: text(r.method),
    transactionCode: text(r.transaction_code),
    screenshotUrl: text(r.screenshot_url),
    message: text(r.message),
    status: text(r.status),
    adminNote: text(r.admin_note),
    createdAt: String(r.created_at),
  }));
}

export async function searchClaimByCode(code: string) {
  const sql = await getSql();
  const rows = await sql`select * from payment_claims where transaction_code ilike ${"%" + code + "%"} order by created_at desc limit 20`;
  return rows;
}

export async function resolveClaim(id: string, status: "verified" | "rejected" | "funded", adminNote: string) {
  const sql = await getSql();
  await sql`update payment_claims set status = ${status}, admin_note = ${adminNote.slice(0,500)} where id = ${id}`;
  // When admin verifies/funds a bank (or other) claim, credit the matching float account
  if (status === "verified" || status === "funded") {
    try {
      const rows = await sql`select * from payment_claims where id = ${id}`;
      const r = rows[0];
      if (!r) return;
      const amountCents = Number(r.amount_cents) || 0;
      if (amountCents <= 0) return;
      const method = String(r.method || "").toLowerCase();
      let accountId = "float-bank";
      if (method.includes("paypal")) accountId = "float-paypal";
      else if (method.includes("till")) accountId = "float-mpesa-till";
      else if (method.includes("paybill") || method.includes("mpesa")) accountId = "float-mpesa-paybill";
      else if (method.includes("bank")) accountId = "float-bank";
      const { creditInboundDeposit } = await import("./float");
      const ref = String(r.transaction_code || id).slice(0, 120);
      await creditInboundDeposit({
        source: method.includes("paypal") ? "paypal" : method.includes("mpesa") || method.includes("till") || method.includes("paybill") ? "mpesa_c2b" : "bank_claim",
        externalRef: `claim:${ref}`,
        accountId,
        amountCents,
        currency: "KES",
        payer: String(r.email || r.phone || ""),
        detail: `Claim ${status}: ${adminNote || method}`.slice(0, 500),
        actorId: "claim-resolve",
      });
    } catch (e) {
      console.error("[resolveClaim] float credit", e);
    }
  }
}

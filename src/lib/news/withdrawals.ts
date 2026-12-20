import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }
function flag(v: unknown) { return v === true || v === "t" || v === "true" || v === 1; }

export async function listWithdrawalMethods(enabledOnly = false) {
  const sql = await getSql();
  const rows = enabledOnly
    ? await sql`select * from withdrawal_methods where enabled = true order by sort_order, name`
    : await sql`select * from withdrawal_methods order by sort_order, name`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    name: text(r.name),
    code: text(r.code),
    minCents: num(r.min_cents),
    instructions: text(r.instructions),
    fieldsJson: text(r.fields_json),
    enabled: flag(r.enabled),
    sortOrder: num(r.sort_order),
  }));
}

export async function upsertWithdrawalMethod(input: {
  id?: string; name: string; code: string; minCents: number;
  instructions: string; fieldsJson: string; enabled: boolean; sortOrder: number;
}) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  await sql`
    insert into withdrawal_methods (id, name, code, min_cents, instructions, fields_json, enabled, sort_order)
    values (
      ${id}, ${input.name.slice(0, 80)}, ${input.code.toLowerCase().slice(0, 30)},
      ${Math.max(0, input.minCents)}, ${input.instructions.slice(0, 500)},
      ${input.fieldsJson.slice(0, 1000)}, ${input.enabled}, ${input.sortOrder}
    )
    on conflict (code) do update set
      name = excluded.name, min_cents = excluded.min_cents, instructions = excluded.instructions,
      fields_json = excluded.fields_json, enabled = excluded.enabled, sort_order = excluded.sort_order
  `;
  return id;
}

export async function setPayoutStatus(adminId: string, payoutId: string, status: string, note: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || String(me[0].role) !== "admin") throw new Error("Admins only.");
  const allowed = ["pending", "approved", "complete", "cancelled", "paid"];
  if (!allowed.includes(status)) throw new Error("Invalid status.");
  await sql`update payouts set status = ${status}, admin_note = ${note.slice(0, 500)} where id = ${payoutId}`;
  return `Payout marked ${status}.`;
}

export async function setUserEarningsDisabled(adminId: string, userId: string, disabled: boolean) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) throw new Error("Admins only.");
  await sql`update profiles set earnings_disabled = ${disabled} where user_id = ${userId}`;
  return disabled ? "Earnings disabled for user." : "Earnings re-enabled.";
}

import { getSql } from "@/lib/db";

/** Random 32-byte secret, hex encoded. Shown to the admin once; only its hash is stored. */
export function newCronSecret(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(value: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Compares two strings in the same time whatever their content. */
export function constantTimeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** Where the secret comes from: the admin-generated value (hash in the database), else the server environment. */
export async function cronSecretSource(): Promise<"admin" | "env" | "none"> {
  const sql = await getSql();
  const [st] = await sql`select secret_hash from cron_state where id = 1`;
  if (String(st?.secret_hash || "")) return "admin";
  return process.env.CRON_SECRET || process.env.NEWSLETTER_CRON_SECRET ? "env" : "none";
}

/** True when the request carries the current cron secret. */
export async function cronRequestAllowed(request: Request): Promise<boolean> {
  const bearer = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const given = request.headers.get("x-cron-secret") || bearer;
  if (!given) return false;
  const sql = await getSql();
  const [st] = await sql`select secret_hash from cron_state where id = 1`;
  const stored = String(st?.secret_hash || "");
  if (stored) return constantTimeEqual(await sha256Hex(given), stored);
  const env = String(process.env.CRON_SECRET || process.env.NEWSLETTER_CRON_SECRET || "");
  return !!env && constantTimeEqual(given, env);
}

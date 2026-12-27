/**
 * Per-account-type registration switches (readers, authors, employers, …).
 * Keys are the service keys used for each pathway (see service-identity.ts).
 */
import { getDb } from "@/lib/db";
import { ensureRuntimeSchema } from "./runtime-schema.server";

export const REGISTRATION_GATES: { key: string; label: string }[] = [
  { key: "reader", label: "Readers / subscribers" },
  { key: "author", label: "Authors & writers" },
  { key: "employer", label: "Employers" },
  { key: "reporter", label: "Community reporters" },
  { key: "hope", label: "Hope Stories contributors" },
  { key: "heartbridge", label: "HeartBridge" },
  { key: "soko", label: "SokoHub sellers" },
  { key: "business", label: "BizConnect businesses" },
  { key: "seeker", label: "Career seekers" },
  { key: "openfeed", label: "Open Feed" },
  { key: "wealth", label: "Savings & wealth" },
  { key: "advertiser", label: "Advertisers" },
  { key: "community", label: "Community members" },
  { key: "entertainment", label: "Entertainment creators" },
  { key: "events", label: "Event organizers" },
];

export function isKnownGateKey(key: string) {
  return REGISTRATION_GATES.some((g) => g.key === key);
}

async function rows(sql: string, params: any[] = []): Promise<any[]> {
  const db = await getDb();
  const r: any = await db.query(sql, params);
  return Array.isArray(r) ? r : (r?.rows ?? []);
}

/** Map of key -> enabled. Missing rows count as open so a DB problem never locks everyone out. */
export async function getRegistrationGates(): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  for (const g of REGISTRATION_GATES) out[g.key] = true;
  try {
    await ensureRuntimeSchema();
    const r = await rows(`select key, enabled from registration_gates`);
    for (const x of r) out[String(x.key)] = x.enabled !== false;
  } catch {
    /* table missing: keep everything open */
  }
  return out;
}

export async function isRegistrationOpen(key: string): Promise<boolean> {
  if (!key || key === "admin" || !isKnownGateKey(key)) return true;
  const all = await getRegistrationGates();
  return all[key] !== false;
}

export async function setRegistrationGate(key: string, enabled: boolean) {
  if (!isKnownGateKey(key)) throw new Error("Unknown registration type.");
  await ensureRuntimeSchema();
  await rows(
    `insert into registration_gates (key, enabled, updated_at) values ($1, $2, now())
     on conflict (key) do update set enabled = excluded.enabled, updated_at = now()`,
    [key, enabled],
  );
  return { ok: true, key, enabled };
}

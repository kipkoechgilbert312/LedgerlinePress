/**
 * System health, maintenance mode, and safe troubleshooting for Ledgerline admin.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function flag(v: unknown) { return v === true || v === "t" || v === "true" || v === 1; }

export type SystemHealth = {
  ok: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  systemVersion: string;
  nodeVersion: string;
  checks: { name: string; status: "ok" | "warn" | "fail"; detail: string }[];
  stats: { articles: number; authors: number; pending: number; visitsToday: number; claimsPending: number };
};

export async function getSystemHealth(): Promise<SystemHealth> {
  const checks: SystemHealth["checks"] = [];
  let maintenanceMode = false;
  let maintenanceMessage = "";
  let systemVersion = "1.0.0";
  const nodeVersion = typeof process !== "undefined" && process.version ? process.version : "unknown";
  const stats = { articles: 0, authors: 0, pending: 0, visitsToday: 0, claimsPending: 0 };

  // Runtime check (always available)
  const major = Number(String(nodeVersion).replace(/^v/, "").split(".")[0] || 0);
  if (major >= 22) {
    checks.push({ name: "Node.js", status: "ok", detail: `${nodeVersion} (preferred 22+)` });
  } else if (major >= 20) {
    checks.push({ name: "Node.js", status: "warn", detail: `${nodeVersion} — Node 22 preferred` });
  } else {
    checks.push({ name: "Node.js", status: "fail", detail: `${nodeVersion} — use Node 20 or 22` });
  }

  try {
    const sql = await getSql();
    // DB ping
    await sql`select 1 as ok`;
    checks.push({ name: "Database", status: "ok", detail: "Connected" });

    const settings = await sql`select maintenance_mode, maintenance_message, system_version from site_settings where id = 1`;
    if (settings[0]) {
      maintenanceMode = flag(settings[0].maintenance_mode);
      maintenanceMessage = text(settings[0].maintenance_message);
      systemVersion = text(settings[0].system_version) || "1.0.0";
      checks.push({ name: "Site settings", status: "ok", detail: `v${systemVersion}` });
    } else {
      checks.push({ name: "Site settings", status: "fail", detail: "Missing row id=1" });
    }

    const arts = await sql`select count(*)::int as n from articles`;
    const authors = await sql`select count(*)::int as n from profiles where role in ('author','editor','admin')`;
    const pending = await sql`select count(*)::int as n from articles where status = 'pending'`;
    stats.articles = Number(arts[0]?.n ?? 0);
    stats.authors = Number(authors[0]?.n ?? 0);
    stats.pending = Number(pending[0]?.n ?? 0);
    checks.push({ name: "Articles", status: "ok", detail: `${stats.articles} total, ${stats.pending} pending` });
    checks.push({ name: "Writers", status: "ok", detail: `${stats.authors} active roles` });

    try {
      const visits = await sql`select count(*)::int as n from site_visits where created_at::date = current_date`;
      stats.visitsToday = Number(visits[0]?.n ?? 0);
      checks.push({ name: "Analytics", status: "ok", detail: `${stats.visitsToday} visits today` });
    } catch {
      checks.push({ name: "Analytics", status: "warn", detail: "site_visits table not ready — run migrations" });
    }

    try {
      const claims = await sql`select count(*)::int as n from payment_claims where status = 'pending'`;
      stats.claimsPending = Number(claims[0]?.n ?? 0);
      checks.push({ name: "Payment claims", status: stats.claimsPending > 20 ? "warn" : "ok", detail: `${stats.claimsPending} pending` });
    } catch {
      checks.push({ name: "Payment claims", status: "warn", detail: "Table not ready" });
    }

    // Auth tables
    try {
      await sql`select 1 from "user" limit 1`;
      checks.push({ name: "Auth", status: "ok", detail: "User table reachable" });
    } catch {
      checks.push({ name: "Auth", status: "warn", detail: "Auth schema check skipped or missing" });
    }
  } catch (e) {
    checks.push({ name: "Database", status: "fail", detail: e instanceof Error ? e.message : "Unreachable" });
  }

  const ok = checks.every((c) => c.status !== "fail");
  return { ok, maintenanceMode, maintenanceMessage, systemVersion, nodeVersion, checks, stats };
}

export async function setMaintenance(enabled: boolean, message?: string): Promise<string> {
  const sql = await getSql();
  if (message != null && message.trim()) {
    await sql`
      update site_settings set maintenance_mode = ${enabled}, maintenance_message = ${message.slice(0, 500)}, updated_at = now()
      where id = 1
    `;
  } else {
    await sql`update site_settings set maintenance_mode = ${enabled}, updated_at = now() where id = 1`;
  }
  return enabled ? "Website is now in maintenance mode. Only admins can use the desk." : "Website is live again.";
}

/** Safe “update” — bumps version stamp and re-checks health. Does not delete data. */
export async function runSafeUpdate(versionNote?: string): Promise<{ message: string; health: SystemHealth }> {
  const sql = await getSql();
  const next = (versionNote || "").trim() || `1.0.${Date.now().toString(36)}`;
  await sql`update site_settings set system_version = ${next.slice(0, 40)}, updated_at = now() where id = 1`;
  // Touch readiness — no destructive ops
  const health = await getSystemHealth();
  return {
    message: `System stamp updated to ${next}. Data, stories, and users were not changed.`,
    health,
  };
}

export async function isMaintenanceMode(): Promise<{ on: boolean; message: string }> {
  try {
    const sql = await getSql();
    const rows = await sql`select maintenance_mode, maintenance_message from site_settings where id = 1`;
    if (!rows[0]) return { on: false, message: "" };
    return {
      on: flag(rows[0].maintenance_mode),
      message: text(rows[0].maintenance_message) || "The newsroom is briefly offline for maintenance.",
    };
  } catch {
    return { on: false, message: "" };
  }
}

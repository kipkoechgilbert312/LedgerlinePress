/**
 * Health check for operators. Reports whether the database answers and which migrations are applied.
 * Returns counts and the latest migration name only. No data, no secrets.
 */
import { createFileRoute } from "@tanstack/react-router";

async function run() {
  try {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql.query("select 1");
    const m = await sql.query(`select count(*)::int as n, max(name) as latest from _migrations`);
    const row: any = m[0] || {};
    return new Response(JSON.stringify({ ok: true, database: "reachable", migrationsApplied: Number(row.n) || 0, latestMigration: row.latest || null }), {
      status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ ok: false, database: "error", error: String(e?.message || e).slice(0, 200) }), {
      status: 503, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}

export const Route = createFileRoute("/api/health")({
  server: { handlers: { GET: async () => run() } },
});

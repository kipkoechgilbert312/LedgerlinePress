/**
 * Admin dashboard migration runner.
 * Lists migrations/*.sql, shows applied vs pending (_migrations table),
 * applies pending (or a single file) from the Desk — same logic as scripts/migrate.mjs.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { getDb, getSql } from "@/lib/db";

function uid(ctx: any) {
  return ctx?.user?.id || ctx?.session?.userId || null;
}

function isAdmin(ctx: any) {
  const r = ctx?.user?.role;
  return r === "admin" || r === "super_admin";
}

function migrationsDir() {
  // Project root migrations/ (works in Node server context)
  return join(process.cwd(), "migrations");
}

function isMigrationFile(name: string) {
  return name.endsWith(".sql") && !name.includes("/");
}

function pendingList(files: string[], applied: string[]) {
  const done = new Set(applied);
  return files
    .filter(isMigrationFile)
    .sort((a, b) => a.localeCompare(b))
    .filter((name) => !done.has(name));
}

async function ensureMigrationsTable() {
  const db = await getDb();
  await db.query(
    `CREATE TABLE IF NOT EXISTS _migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
  );
  await db.query(
    `CREATE TABLE IF NOT EXISTS admin_migration_runs (
      id text primary key,
      filename text not null,
      status text not null default 'ok',
      detail text not null default '',
      run_by text not null default '',
      created_at timestamptz not null default now()
    )`,
  ).catch(() => null);
}

async function listAppliedNames(): Promise<string[]> {
  await ensureMigrationsTable();
  const db = await getDb();
  const r = await db.query(`SELECT name FROM _migrations ORDER BY name`);
  const rows = (r?.rows ?? r ?? []) as Array<{ name: string }>;
  return rows.map((row) => row.name);
}

async function listDiskFiles(): Promise<string[]> {
  try {
    const entries = await readdir(migrationsDir());
    return entries.filter(isMigrationFile).sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

async function logRun(
  filename: string,
  status: string,
  detail: string,
  runBy: string,
) {
  const db = await getDb();
  await db
    .query(
      `INSERT INTO admin_migration_runs (id, filename, status, detail, run_by)
       VALUES ($1,$2,$3,$4,$5)`,
      [crypto.randomUUID(), filename, status, detail.slice(0, 2000), runBy],
    )
    .catch(() => null);
}

/**
 * Apply one migration file by basename. Returns ok or throws.
 */
async function applyOne(name: string, runBy: string): Promise<{ name: string; ok: boolean; error?: string }> {
  if (!isMigrationFile(name) || name.includes("..") || name.includes("/") || name.includes("\\")) {
    throw new Error("Invalid migration name");
  }
  const applied = await listAppliedNames();
  if (applied.includes(name)) {
    return { name, ok: true, error: "already applied" };
  }
  const full = join(migrationsDir(), name);
  let text: string;
  try {
    text = await readFile(full, "utf8");
  } catch {
    throw new Error(`Migration file not found: ${name}`);
  }

  const db = await getDb();
  // Prefer a client with explicit transaction when available
  const pool = (db as any).pool || (db as any)._pool;
  if (pool?.connect) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(text);
      await client.query("INSERT INTO _migrations (name) VALUES ($1)", [name]);
      await client.query("COMMIT");
      await logRun(name, "ok", "Applied from admin dashboard", runBy);
      return { name, ok: true };
    } catch (err: any) {
      try {
        await client.query("ROLLBACK");
      } catch {
        /* */
      }
      const msg = String(err?.message || err);
      await logRun(name, "error", msg, runBy);
      return { name, ok: false, error: msg };
    } finally {
      client.release();
    }
  }

  // Fallback: getSql / query without dedicated client (PGLite or thin wrapper)
  try {
    const sql = await getSql();
    // Run as one batch when possible
    if (typeof (sql as any).query === "function") {
      await (sql as any).query(text);
    } else {
      // Split on semicolons carefully is hard; try full text
      await (sql as any)`${text}`.catch(async () => {
        const db2 = await getDb();
        await db2.query(text);
      });
    }
    await db.query("INSERT INTO _migrations (name) VALUES ($1) ON CONFLICT DO NOTHING", [name]);
    await logRun(name, "ok", "Applied from admin dashboard (fallback)", runBy);
    return { name, ok: true };
  } catch (err: any) {
    const msg = String(err?.message || err);
    await logRun(name, "error", msg, runBy);
    return { name, ok: false, error: msg };
  }
}

// ─── Server functions ────────────────────────────────────────────────────────

export const adminListMigrationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const files = await listDiskFiles();
    const applied = await listAppliedNames();
    const pending = pendingList(files, applied);
    const db = await getDb();
    const runs = (
      await db
        .query(
          `SELECT id, filename, status, detail, run_by, created_at
           FROM admin_migration_runs ORDER BY created_at DESC LIMIT 40`,
        )
        .catch(() => ({ rows: [] }))
    )?.rows ?? [];

    return {
      files: files.map((name) => ({
        name,
        applied: applied.includes(name),
        pending: pending.includes(name),
      })),
      applied,
      pending,
      pendingCount: pending.length,
      totalCount: files.length,
      runs,
      message:
        pending.length === 0
          ? "Database is up to date. All migration files are applied."
          : `${pending.length} migration(s) pending. You can run them from this panel.`,
    };
  });

export const adminRunPendingMigrationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d?: { stopOnError?: boolean }) => d || {})
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const runBy = uid(context) || "admin";
    const files = await listDiskFiles();
    const applied = await listAppliedNames();
    const pending = pendingList(files, applied);
    if (pending.length === 0) {
      return { ok: true, applied: [], failed: [], message: "Nothing pending." };
    }

    const results: Array<{ name: string; ok: boolean; error?: string }> = [];
    for (const name of pending) {
      const r = await applyOne(name, runBy);
      results.push(r);
      if (!r.ok && data.stopOnError !== false) {
        break;
      }
    }
    const okNames = results.filter((r) => r.ok && r.error !== "already applied").map((r) => r.name);
    const failed = results.filter((r) => !r.ok);
    return {
      ok: failed.length === 0,
      applied: okNames,
      failed,
      message:
        failed.length === 0
          ? `Applied ${okNames.length} migration(s) successfully.`
          : `Applied ${okNames.length}; failed on ${failed[0]?.name}: ${failed[0]?.error}`,
    };
  });

export const adminRunOneMigrationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { name: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const runBy = uid(context) || "admin";
    const r = await applyOne(data.name, runBy);
    if (!r.ok) throw new Error(r.error || "Migration failed");
    return {
      ok: true,
      name: r.name,
      message:
        r.error === "already applied"
          ? `${r.name} was already applied.`
          : `Applied ${r.name}.`,
    };
  });

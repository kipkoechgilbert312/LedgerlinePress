/**
 * System-wide error capture + locate source file for admin editor.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { existsSync } from "node:fs";
import { join, normalize } from "node:path";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

const PROJECT = process.cwd();

/** Extract first app source path from a stack string */
export function locateSourceFromStack(stack: string, message = ""): { file: string; line: number | null } {
  const text = `${stack}\n${message}`;
  const patterns = [
    // webpack/vite: /src/foo.tsx:12:34 or src/foo.tsx:12
    /((?:src|migrations|public)\/[^\s:?)'"]+\.(?:tsx?|jsx?|css|sql|md|json))(?::(\d+))?/gi,
    // file:///.../src/...
    /file:\/\/\/[^\s]*?\/((?:src|migrations|public)\/[^\s:]+):(\d+)/gi,
    // (src/...)
    /\(((?:src|migrations|public)\/[^)]+\.(?:tsx?|jsx?))(?::(\d+))?\)/gi,
  ];
  for (const re of patterns) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      let file = m[1].replace(/\\/g, "/");
      // strip query strings from vite urls
      file = file.split("?")[0];
      if (file.startsWith("/")) file = file.replace(/^\/+/, "");
      const idx = file.indexOf("src/");
      const idx2 = file.indexOf("migrations/");
      const idx3 = file.indexOf("public/");
      if (idx >= 0) file = file.slice(idx);
      else if (idx2 >= 0) file = file.slice(idx2);
      else if (idx3 >= 0) file = file.slice(idx3);
      const abs = join(PROJECT, file);
      if (existsSync(abs) || file.startsWith("src/") || file.startsWith("migrations/")) {
        return { file, line: m[2] ? parseInt(m[2], 10) : null };
      }
    }
  }
  return { file: "", line: null };
}

export const reportSystemErrorFn = createServerFn({ method: "POST" })
  .validator((d: {
    level?: string;
    source?: string;
    message: string;
    stack?: string;
    path?: string;
    env?: string;
    meta?: Record<string, any>;
  }) => d)
  .handler(async ({ data, context }) => {
    const stack = data.stack || "";
    let located = locateSourceFromStack(stack, data.message);
    const src = data.source || "unknown";
    if (!located.file && isSqlErrorMessage(data.message || "", stack)) {
      located = locateSqlMigrationFile(data.message || "", stack);
    }
    const id = crypto.randomUUID();
    try {
      await q(
        `insert into site_error_logs
         (id, level, source, message, stack, path, user_id, meta_json, suspected_file, suspected_line, env)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          id,
          data.level || "error",
          data.source || "unknown",
          String(data.message || "").slice(0, 4000),
          stack.slice(0, 8000),
          data.path || "",
          (context as any)?.user?.id || "",
          JSON.stringify(data.meta || {}),
          located.file,
          located.line,
          data.env || "client",
        ],
      );
    } catch {
      // fallback without new columns
      await q(
        `insert into site_error_logs (id, level, source, message, stack, path, user_id)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [
          id,
          data.level || "error",
          data.source || "unknown",
          String(data.message || "").slice(0, 4000),
          stack.slice(0, 8000),
          data.path || "",
          (context as any)?.user?.id || "",
        ],
      ).catch(() => null);
    }
    return { ok: true, id, suspectedFile: located.file, suspectedLine: located.line };
  });

export const adminGetErrorWithCodeFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(`select * from site_error_logs where id = $1`, [data.id]);
    if (!row) throw new Error("Error not found");
    let file = row.suspected_file || "";
    let line = row.suspected_line;
    if (!file) {
      const loc = locateSourceFromStack(row.stack || "", row.message || "");
      file = loc.file;
      line = loc.line;
    }
    let code = "";
    if (file) {
      try {
        const { readFileSync } = await import("node:fs");
        const { resolve, normalize, relative } = await import("node:path");
        const abs = resolve(PROJECT, normalize(file));
        const rel = relative(PROJECT, abs);
        if (!rel.startsWith("..") && existsSync(abs)) {
          code = readFileSync(abs, "utf8");
        }
      } catch {
        code = "";
      }
    }
    return {
      error: row,
      suspectedFile: file,
      suspectedLine: line,
      code,
      hasCode: !!code,
    };
  });

/** Wrap server logic to auto-report failures */
export async function withErrorReport<T>(
  source: string,
  fn: () => Promise<T>,
  path = "",
): Promise<T> {
  try {
    return await fn();
  } catch (e: any) {
    const message = String(e?.message || e);
    const stack = String(e?.stack || "");
    try {
      await reportSystemErrorFn({
        data: {
          level: "error",
          source,
          message,
          stack,
          path,
          env: "server",
        },
      });
    } catch {
      /* */
    }
    throw e;
  }
}

// ─── SQL error detection & migration file locator ───────────────────────────

const SQL_HINTS =
  /relation ["']?(\w+)["']? does not exist|column ["']?(\w+)["']? (?:of relation|does not exist)|duplicate key|violates (?:not-null|foreign key|check|unique) constraint|syntax error at|permission denied for|undefined table|undefined column|42P01|42703|23505|23503|23502|42601|28P01|pg_|postgres|SQLSTATE|failed query|query failed/i;

export function isSqlErrorMessage(message: string, stack = ""): boolean {
  return SQL_HINTS.test(`${message}\n${stack}`);
}

/** Find migration .sql files that mention a table/column from the error text */
export function locateSqlMigrationFile(message: string, stack = ""): { file: string; line: number | null } {
  const text = `${message}\n${stack}`;
  const names = new Set<string>();
  const re =
    /relation ["']?([a-z_][a-z0-9_]*)["']?|column ["']?([a-z_][a-z0-9_]*)["']?|constraint ["']?([a-z_][a-z0-9_]*)["']?|table ["']?([a-z_][a-z0-9_]*)["']?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    for (let i = 1; i <= 4; i++) if (m[i]) names.add(m[i].toLowerCase());
  }
  // Also catch bare identifiers in common PG messages
  const bare = text.match(/\b([a-z_][a-z0-9_]{2,})\b/g) || [];
  for (const b of bare) {
    if (
      /^(users|profiles|stories|site_settings|migrations|room_|social_|football_|prediction_|course_|house_ads|feature_)/i.test(
        b,
      )
    ) {
      names.add(b.toLowerCase());
    }
  }

  try {
    const { readdirSync, readFileSync } = require("node:fs") as typeof import("node:fs");
    const migDir = join(PROJECT, "migrations");
    if (!existsSync(migDir)) return { file: "", line: null };
    const files = readdirSync(migDir)
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .reverse(); // newest first
    let best = { file: "", line: null as number | null, score: 0 };
    for (const f of files) {
      const rel = `migrations/${f}`;
      const content = readFileSync(join(migDir, f), "utf8");
      let score = 0;
      let lineHit: number | null = null;
      const lines = content.split("\n");
      for (const name of names) {
        if (content.toLowerCase().includes(name)) {
          score += 2;
          if (lineHit == null) {
            const idx = lines.findIndex((l) => l.toLowerCase().includes(name));
            if (idx >= 0) lineHit = idx + 1;
          }
        }
      }
      if (score > best.score) {
        best = { file: rel, line: lineHit, score };
      }
    }
    if (best.score > 0) return { file: best.file, line: best.line };
  } catch {
    /* */
  }
  return { file: "", line: null };
}

export const reportSqlErrorFn = createServerFn({ method: "POST" })
  .validator((d: {
    message: string;
    stack?: string;
    sql?: string;
    path?: string;
    source?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const message = data.message || "SQL error";
    const stack = data.stack || "";
    const fromStack = locateSourceFromStack(stack, message);
    const fromMig = locateSqlMigrationFile(message, `${stack}\n${data.sql || ""}`);
    const file = fromStack.file || fromMig.file;
    const line = fromStack.line ?? fromMig.line;
    const id = crypto.randomUUID();
    const meta = {
      kind: "sql",
      sqlPreview: (data.sql || "").slice(0, 1500),
      locatedMigration: fromMig.file,
    };
    try {
      await q(
        `insert into site_error_logs
         (id, level, source, message, stack, path, user_id, meta_json, suspected_file, suspected_line, env)
         values ($1,'error',$2,$3,$4,$5,$6,$7,$8,$9,'server')`,
        [
          id,
          data.source || "sql",
          message.slice(0, 4000),
          `${stack}\n--- SQL ---\n${(data.sql || "").slice(0, 2000)}`.slice(0, 8000),
          data.path || "",
          (context as any)?.user?.id || "",
          JSON.stringify(meta),
          file,
          line,
        ],
      );
    } catch {
      await q(
        `insert into site_error_logs (id, level, source, message, stack, path)
         values ($1,'error',$2,$3,$4,$5)`,
        [id, data.source || "sql", message.slice(0, 4000), stack.slice(0, 8000), data.path || ""],
      ).catch(() => null);
    }
    return {
      ok: true,
      id,
      suspectedFile: file,
      suspectedLine: line,
      isSql: true,
    };
  });

/** Run SQL and auto-report failures to the error log with migration mapping */
export async function runSqlWithErrorReport<T = any>(
  sqlText: string,
  params: any[] = [],
  source = "sql-query",
): Promise<T[]> {
  try {
    return await q<T>(sqlText, params);
  } catch (e: any) {
    const message = String(e?.message || e);
    const stack = String(e?.stack || "");
    try {
      await reportSqlErrorFn({
        data: { message, stack, sql: sqlText, source },
      });
    } catch {
      /* */
    }
    throw e;
  }
}

export const adminListSqlErrorsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const rows = await q(
      `select * from site_error_logs
       where resolved = false
         and (
           source ilike '%sql%'
           or message ~* 'relation|column|SQLSTATE|postgres|syntax error|duplicate key|constraint'
           or coalesce(meta_json,'') ilike '%sql%'
         )
       order by created_at desc
       limit 100`,
    ).catch(() => []);
    return { errors: rows };
  });

export const adminPreviewMigrationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => {
    if (!data.path.startsWith("migrations/") || !data.path.endsWith(".sql")) {
      throw new Error("Only migrations/*.sql allowed.");
    }
    const { readFileSync } = await import("node:fs");
    const { resolve, relative, normalize } = await import("node:path");
    const abs = resolve(PROJECT, normalize(data.path));
    if (relative(PROJECT, abs).startsWith("..")) throw new Error("Path not allowed");
    if (!existsSync(abs)) throw new Error("File missing");
    return { path: data.path, content: readFileSync(abs, "utf8") };
  });

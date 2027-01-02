import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { ensureJobs, runJobNow, runDueJobs } from "@/lib/cron/cron-runner";
import { cronSecretSource, newCronSecret, sha256Hex } from "@/lib/cron/cron-secret";

async function adminSql(context: unknown) {
  const userId = String((context as any)?.userId || (context as any)?.session?.userId || "");
  if (!userId) throw new Error("Sign in required");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return { sql, userId };
}

/** Job list, scheduler heartbeat and whether the manual secret is set. The secret itself is never returned. */
export const adminCronStateFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await adminSql(context);
    await ensureJobs();
    const [state] = await sql`select last_tick_at, last_tick_source, public_url, secret_rotated_at from cron_state where id = 1`;
    const jobs = await sql`select key, label, description, enabled, interval_minutes, next_run_at, last_run_at,
      last_status, last_error, last_result, run_count from scheduled_jobs order by key`;
    return {
      lastTickAt: state?.last_tick_at ? new Date(state.last_tick_at).toISOString() : null,
      lastTickSource: String(state?.last_tick_source || ""),
      publicUrl: String(state?.public_url || ""),
      secretSource: await cronSecretSource(),
      secretRotatedAt: state?.secret_rotated_at ? new Date(state.secret_rotated_at).toISOString() : null,
      jobs,
      tickPath: "/api/cron/tick",
      now: new Date().toISOString(),
    };
  });

/** Enable or disable a job, and change how often it runs (1 to 1440 minutes). */
export const adminUpdateCronJobFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { key: string; enabled: boolean; intervalMinutes: number }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const minutes = Math.round(Number(data.intervalMinutes));
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) throw new Error("Interval must be 1 to 1440 minutes.");
    const rows = await sql`update scheduled_jobs set enabled = ${!!data.enabled}, interval_minutes = ${minutes},
      next_run_at = now(), updated_at = now() where key = ${String(data.key)} returning key`;
    if (!rows.length) throw new Error("Unknown job.");
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${String(data.key)}, ${userId},
      ${`scheduled job ${data.enabled ? "enabled" : "disabled"}, every ${minutes} min`})`;
    return { ok: true };
  });

/** Runs a job immediately, outside its schedule. */
export const adminRunCronJobFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { key: string }) => d)
  .handler(async ({ context, data }) => {
    await adminSql(context);
    return await runJobNow(String(data.key));
  });

/** Saves the public site address used in the generated command. Origin only: https://yoursite.com */
export const adminSetCronPublicUrlFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { publicUrl: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const url = String(data.publicUrl || "").trim().replace(/\/$/, "");
    if (!/^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(url)) throw new Error("Enter the site address only, for example https://yoursite.com");
    await sql`update cron_state set public_url = ${url} where id = 1`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('cron', ${userId}, ${`cron public URL set to ${url}`})`;
    return { ok: true };
  });

/**
 * Generates a new cron secret. It is returned once; only its hash is stored.
 * Any scheduler using the previous secret stops working until it is updated.
 */
export const adminRotateCronSecretFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, userId } = await adminSql(context);
    const secret = newCronSecret();
    await sql`update cron_state set secret_hash = ${await sha256Hex(secret)}, secret_rotated_at = now() where id = 1`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('cron', ${userId}, 'cron secret rotated')`;
    return { secret };
  });

/** Runs the scheduler now from the admin desk (no secret needed: the admin is already signed in). */
export const adminRunSchedulerNowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await adminSql(context);
    return await runDueJobs("admin");
  });

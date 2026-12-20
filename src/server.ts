/**
 * Custom Cloudflare Worker entrypoint for TanStack Start.
 * Adds scheduled() cron handler that bridges to /api/cron/maturity.
 * Docs: https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/#custom-entrypoints
 */
import handler from "@tanstack/react-start/server-entry";

export interface Env {
  CRON_SECRET?: string;
  MATURITY_CRON_SECRET?: string;
  SITE_URL?: string;
  BETTER_AUTH_URL?: string;
  CRON_ORIGIN?: string;
}

function resolveOrigin(env: Env): string {
  const raw = (env.CRON_ORIGIN || env.SITE_URL || env.BETTER_AUTH_URL || "").trim();
  if (!raw) return "";
  return raw.replace(/\/$/, "");
}

function correlationId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `cron-${Date.now()}`;
  }
}

/**
 * Cloudflare Cron Trigger → HTTP maturity bridge.
 * POSTs to the Worker's own /api/cron/maturity with CRON_SECRET.
 * Uses ctx.waitUntil so the scheduled task is not abandoned.
 * Never logs the secret.
 */
async function runMaturityCron(
  controller: ScheduledController,
  env: Env,
  ctx: ExecutionContext,
): Promise<void> {
  const started = Date.now();
  const corr = correlationId();
  const secret = (env.CRON_SECRET || env.MATURITY_CRON_SECRET || "").trim();
  const origin = resolveOrigin(env);

  const log = (msg: string, extra?: Record<string, unknown>) => {
    console.log(
      JSON.stringify({
        job: "cron/maturity",
        corr,
        cron: controller.cron,
        scheduledTime: new Date(controller.scheduledTime).toISOString(),
        msg,
        elapsedMs: Date.now() - started,
        ...extra,
      }),
    );
  };

  if (!secret) {
    log("abort", { reason: "CRON_SECRET_unset" });
    return;
  }
  if (!origin) {
    log("abort", { reason: "SITE_URL_or_CRON_ORIGIN_unset" });
    return;
  }

  const url = `${origin}/api/cron/maturity`;

  const task = (async () => {
    try {
      const ac = new AbortController();
      const timeoutMs = 25_000;
      const t = setTimeout(() => ac.abort(), timeoutMs);
      let res: Response;
      try {
        res = await fetch(url, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-cron-secret": secret,
            "x-correlation-id": corr,
            "user-agent": "ledgerlinepress-cf-cron/1.0",
          },
          signal: ac.signal,
        });
      } finally {
        clearTimeout(t);
      }

      const status = res.status;
      const ok = status >= 200 && status < 300;
      let bodyPreview = "";
      try {
        bodyPreview = (await res.text()).slice(0, 200);
      } catch {
        /* ignore */
      }

      log(ok ? "success" : "failure", {
        httpStatus: status,
        ok,
        bodyPreview: ok ? undefined : bodyPreview,
      });
    } catch (e: unknown) {
      const errMsg =
        e instanceof Error
          ? e.name === "AbortError"
            ? "timeout"
            : e.message.slice(0, 200)
          : String(e).slice(0, 200);
      log("error", { error: errMsg });
    }
  })();

  ctx.waitUntil(task);
  await task;
}

export default {
  fetch: handler.fetch.bind(handler),

  async scheduled(
    controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    // Match configured expression "0 3 * * *" (03:00 UTC = 06:00 EAT).
    if (controller.cron === "0 3 * * *" || !controller.cron) {
      await runMaturityCron(controller, env, ctx);
    } else {
      console.log(
        JSON.stringify({
          job: "cron/unknown",
          cron: controller.cron,
          msg: "ignored_unmatched_cron",
        }),
      );
    }
  },
} satisfies ExportedHandler<Env>;

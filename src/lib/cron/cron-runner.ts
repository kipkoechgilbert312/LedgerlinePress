import { getSql } from "@/lib/db";

/**
 * Scheduled jobs. Add a job here and it appears in the admin Scheduled jobs panel.
 * Each handler must be safe to run again if it is called twice.
 */
export type CronJob = {
  key: string;
  label: string;
  description: string;
  intervalMinutes: number;
  run: () => Promise<unknown>;
};

export const JOBS: CronJob[] = [
  {
    key: "newsletter_email_queue",
    label: "Send newsletter email queue",
    description: "Sends queued newsletter emails and retries failed sends.",
    intervalMinutes: 5,
    run: async () => (await import("@/lib/news/newsletter-email.server")).processEmailQueue(100),
  },
  {
    key: "expire_ad_campaigns",
    label: "Expire finished ad campaigns",
    description: "Marks campaigns past their end date as expired so their placements free up.",
    intervalMinutes: 60,
    run: async () => ({
      expired: await (await import("@/lib/news/self-serve-ads.server")).expireEndedAdCampaigns(),
    }),
  },
];

const MAX_PER_TICK = 5;

/** Makes sure every registered job has a row (keeps admin labels up to date). */
export async function ensureJobs() {
  const sql = await getSql();
  for (const j of JOBS) {
    await sql`insert into scheduled_jobs (key, label, description, interval_minutes)
      values (${j.key}, ${j.label}, ${j.description}, ${j.intervalMinutes})
      on conflict (key) do update set label = excluded.label, description = excluded.description`;
  }
}

/** Runs one job now and records the outcome. */
export async function runJobNow(key: string) {
  const job = JOBS.find((j) => j.key === key);
  if (!job) throw new Error(`Unknown job: ${key}`);
  const sql = await getSql();
  try {
    const result = await job.run();
    const summary = JSON.stringify(result ?? {}).slice(0, 500);
    await sql`update scheduled_jobs set last_run_at = now(), last_status = 'ok', last_error = '',
      last_result = ${summary}, run_count = run_count + 1, updated_at = now() where key = ${key}`;
    return { key, status: "ok", result };
  } catch (e) {
    const message = String((e as Error)?.message || e).slice(0, 300);
    await sql`update scheduled_jobs set last_run_at = now(), last_status = 'error', last_error = ${message},
      run_count = run_count + 1, updated_at = now() where key = ${key}`;
    return { key, status: "error", error: message };
  }
}

/**
 * Called by the Cron Trigger every minute, and by POST /api/cron/tick.
 * Claims only jobs that are enabled and due, so overlapping ticks never run the same job twice.
 */
export async function runDueJobs(source = "unknown") {
  await ensureJobs();
  const sql = await getSql();
  await sql`insert into cron_state (id, last_tick_at, last_tick_source) values (1, now(), ${source})
    on conflict (id) do update set last_tick_at = now(), last_tick_source = excluded.last_tick_source`;

  const claimed = (await sql`
    update scheduled_jobs
    set next_run_at = now() + (interval_minutes * interval '1 minute')
    where key in (
      select key from scheduled_jobs
      where enabled and next_run_at <= now()
      order by next_run_at
      limit ${MAX_PER_TICK}
      for update skip locked
    )
    returning key`) as any[];

  const ran = [];
  for (const row of claimed) ran.push(await runJobNow(String(row.key)));
  return { ran };
}

/**
 * Saved jobs: the signed-in reader's own bookmarks of published job listings. Every
 * query is scoped to the caller's user id.
 */
import { getSql } from "@/lib/db";
import { isJobId, MAX_SAVED_JOBS } from "./job-saves.ts";

export async function setJobSaved(userId: string, jobId: unknown, saved: boolean): Promise<{ saved: boolean }> {
  if (!userId) throw new Error("Sign in to save jobs.");
  if (!isJobId(jobId)) throw new Error("That job cannot be saved.");
  const sql = await getSql();
  if (!saved) {
    await sql`delete from job_saves where user_id = ${userId} and job_id = ${jobId}`;
    return { saved: false };
  }
  const published = await sql`select id from jobs where id = ${jobId} and status = 'published'`;
  if (!published.length) throw new Error("That job is no longer available.");
  const count = await sql`select count(*)::int as n from job_saves where user_id = ${userId}`;
  if ((Number(count[0]?.n) || 0) >= MAX_SAVED_JOBS) throw new Error("You have saved the maximum number of jobs. Remove some to save more.");
  await sql`
    insert into job_saves (user_id, job_id) values (${userId}, ${jobId})
    on conflict (user_id, job_id) do nothing
  `;
  return { saved: true };
}

export async function loadSavedJobs(userId: string): Promise<{ ids: string[]; count: number; recent: { id: string; title: string; slug: string }[] }> {
  if (!userId) return { ids: [], count: 0, recent: [] };
  const sql = await getSql();
  const rows = await sql`
    select js.job_id as id, j.title, j.slug
    from job_saves js join jobs j on j.id = js.job_id
    where js.user_id = ${userId} and j.status = 'published'
    order by js.created_at desc
    limit ${MAX_SAVED_JOBS}
  `;
  const list = rows.map((r: Record<string, unknown>) => ({ id: String(r.id), title: String(r.title || ""), slug: String(r.slug || "") }));
  return { ids: list.map((x) => x.id), count: list.length, recent: list.slice(0, 3) };
}

import { a as getSql } from "./db-dGiGG_k4.js";
//#region src/lib/news/job-saves.ts
/** Validation for saved jobs. Pure. */
var JOB_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_\-]{0,79}$/;
function isJobId(v) {
	return typeof v === "string" && JOB_ID_RE.test(v);
}
//#endregion
//#region src/lib/news/job-saves.server.ts
/**
* Saved jobs: the signed-in reader's own bookmarks of published job listings. Every
* query is scoped to the caller's user id.
*/
async function setJobSaved(userId, jobId, saved) {
	if (!userId) throw new Error("Sign in to save jobs.");
	if (!isJobId(jobId)) throw new Error("That job cannot be saved.");
	const sql = await getSql();
	if (!saved) {
		await sql`delete from job_saves where user_id = ${userId} and job_id = ${jobId}`;
		return { saved: false };
	}
	if (!(await sql`select id from jobs where id = ${jobId} and status = 'published'`).length) throw new Error("That job is no longer available.");
	const count = await sql`select count(*)::int as n from job_saves where user_id = ${userId}`;
	if ((Number(count[0]?.n) || 0) >= 300) throw new Error("You have saved the maximum number of jobs. Remove some to save more.");
	await sql`
    insert into job_saves (user_id, job_id) values (${userId}, ${jobId})
    on conflict (user_id, job_id) do nothing
  `;
	return { saved: true };
}
async function loadSavedJobs(userId) {
	if (!userId) return {
		ids: [],
		count: 0,
		recent: []
	};
	const list = (await (await getSql())`
    select js.job_id as id, j.title, j.slug
    from job_saves js join jobs j on j.id = js.job_id
    where js.user_id = ${userId} and j.status = 'published'
    order by js.created_at desc
    limit ${300}
  `).map((r) => ({
		id: String(r.id),
		title: String(r.title || ""),
		slug: String(r.slug || "")
	}));
	return {
		ids: list.map((x) => x.id),
		count: list.length,
		recent: list.slice(0, 3)
	};
}
//#endregion
export { loadSavedJobs, setJobSaved };

//# sourceMappingURL=job-saves.server-CwCb9E9U.js.map
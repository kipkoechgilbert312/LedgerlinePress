import { a as getSql } from "./db-dKBOLXm0.js";
import { n as tenantIdForRead, r as tenantIdForWrite } from "./scope.server-DIgXTTUm.js";
//#region src/lib/news/jobs.ts
/**
* Jobs board: companies, postings, seekers, applications, interviews.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function slugify(s) {
	return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || crypto.randomUUID().slice(0, 8);
}
async function listJobCategories() {
	const sql = await getSql();
	try {
		return (await sql`select * from job_categories order by sort_order, name`).map((r) => ({
			id: text(r.id),
			slug: text(r.slug),
			name: text(r.name),
			description: text(r.description)
		}));
	} catch {
		return [];
	}
}
async function listJobCities() {
	const sql = await getSql();
	try {
		return (await sql`select * from job_cities order by name`).map((r) => ({
			id: text(r.id),
			slug: text(r.slug),
			name: text(r.name),
			country: text(r.country)
		}));
	} catch {
		return [];
	}
}
/** Mark past-expiry published jobs as expired (idempotent). */
async function expirePublishedJobs() {
	const sql = await getSql();
	try {
		await sql`
      update jobs set status = 'expired', updated_at = now()
      where status = 'published'
        and expires_at is not null
        and expires_at < now()
    `;
	} catch {}
}
async function searchJobs(filters) {
	const tid = (filters.tenantId || tenantIdForRead()).replace(/'/g, "");
	const sql = await getSql();
	const limit = Math.min(filters.limit || 40, 100);
	try {
		await expirePublishedJobs();
		let rows;
		try {
			rows = await sql`
        select j.*,
          coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
          coalesce(p.company_logo, '') as company_logo,
          coalesce(p.company_website, '') as company_website,
          coalesce(c.name, '') as category_name,
          coalesce(ci.name, '') as city_name
        from jobs j
        join profiles p on p.user_id = j.company_id
        left join job_categories c on c.id = j.category_id
        left join job_cities ci on ci.id = j.city_id
        where j.status = 'published'
          and j.tenant_id = ${tid}
          and (j.expires_at is null or j.expires_at > now())
          and (j.deadline is null or j.deadline::date >= current_date)
        order by
          coalesce(j.is_boosted, false) desc,
          coalesce(j.is_urgent, false) desc,
          j.is_premium desc,
          j.published_at desc nulls last
        limit ${limit}
      `;
		} catch {
			rows = await sql`
        select j.*,
          coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
          coalesce(p.company_logo, '') as company_logo,
          coalesce(p.company_website, '') as company_website,
          coalesce(c.name, '') as category_name,
          coalesce(ci.name, '') as city_name
        from jobs j
        join profiles p on p.user_id = j.company_id
        left join job_categories c on c.id = j.category_id
        left join job_cities ci on ci.id = j.city_id
        where j.status = 'published'
          and (j.expires_at is null or j.expires_at > now())
          and (j.deadline is null or j.deadline::date >= current_date)
        order by
          coalesce(j.is_boosted, false) desc,
          coalesce(j.is_urgent, false) desc,
          j.is_premium desc,
          j.published_at desc nulls last
        limit ${limit}
      `;
		}
		let list = rows.map(mapJob);
		if (filters.q) {
			const q = filters.q.toLowerCase();
			list = list.filter((j) => j.title.toLowerCase().includes(q) || j.companyName.toLowerCase().includes(q) || (j.description || "").toLowerCase().includes(q));
		}
		if (filters.category) list = list.filter((j) => j.category.toLowerCase().includes(filters.category.toLowerCase()));
		if (filters.city) list = list.filter((j) => j.city.toLowerCase().includes(filters.city.toLowerCase()));
		if (filters.type) list = list.filter((j) => j.employmentType === filters.type);
		if (filters.arrangement) {
			const a = filters.arrangement.toLowerCase();
			list = list.filter((j) => {
				const hay = `${j.city || ""} ${j.description || ""} ${j.skills || ""} ${j.workplace || ""}`.toLowerCase();
				if (a === "remote") return hay.includes("remote") || j.city?.toLowerCase() === "remote";
				if (a === "hybrid") return hay.includes("hybrid");
				if (a === "onsite" || a === "on-site") return !hay.includes("remote") || hay.includes("on-site") || hay.includes("onsite");
				return true;
			});
		}
		if (filters.minSalary && Number(filters.minSalary) > 0) {
			const min = Number(filters.minSalary);
			list = list.filter((j) => (j.salaryMax || j.salaryMin || 0) >= min);
		}
		if (filters.experience) {
			const e = filters.experience.toLowerCase();
			list = list.filter((j) => `${j.requirements || ""} ${j.description || ""}`.toLowerCase().includes(e));
		}
		if (filters.premiumOnly) list = list.filter((j) => j.isPremium);
		if (filters.tenantId) {
			const tid = String(filters.tenantId);
			list = list.filter((j) => !j.tenantId || j.tenantId === tid || j.tenantId === "tenant-ledgerline");
		}
		return list;
	} catch {
		return [];
	}
}
function mapJob(r) {
	return {
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		companyName: text(r.company_name),
		companyId: text(r.company_id),
		tenantId: text(r.tenant_id) || void 0,
		companyLogo: text(r.company_logo) || void 0,
		companyWebsite: text(r.company_website) || void 0,
		category: text(r.category_name || r.category_id),
		city: text(r.city_name || r.city_id),
		employmentType: text(r.employment_type) || "full_time",
		salaryMin: num(r.salary_min),
		salaryMax: num(r.salary_max),
		currency: text(r.currency) || "KES",
		isPremium: flag(r.is_premium),
		isBoosted: flag(r.is_boosted),
		isUrgent: flag(r.is_urgent),
		skills: text(r.skills || r.tags),
		expiresAt: r.expires_at ? String(r.expires_at) : null,
		applicationDeadline: r.application_deadline ? String(r.application_deadline).slice(0, 10) : r.deadline ? String(r.deadline).slice(0, 10) : null,
		status: text(r.status),
		views: num(r.views),
		applicationCount: num(r.application_count),
		deadline: r.deadline ? String(r.deadline).slice(0, 10) : null,
		publishedAt: r.published_at ? String(r.published_at) : null,
		description: text(r.description),
		requirements: text(r.requirements),
		seoTitle: text(r.seo_title),
		seoDescription: text(r.seo_description),
		applyEmail: text(r.apply_email),
		applyUrl: text(r.apply_url),
		applyMode: text(r.apply_mode) || "internal"
	};
}
async function getJobBySlug(slug) {
	const sql = await getSql();
	await expirePublishedJobs().catch(() => null);
	const rows = await sql`
    select j.*,
      coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
      coalesce(p.company_logo, '') as company_logo,
      coalesce(p.company_website, '') as company_website,
      coalesce(c.name, '') as category_name,
      coalesce(ci.name, '') as city_name
    from jobs j
    join profiles p on p.user_id = j.company_id
    left join job_categories c on c.id = j.category_id
    left join job_cities ci on ci.id = j.city_id
    where j.slug = ${slug}
      and j.status = 'published'
      and (j.expires_at is null or j.expires_at > now())
    limit 1
  `;
	if (!rows[0]) return null;
	await sql`update jobs set views = views + 1 where slug = ${slug}`;
	return mapJob(rows[0]);
}
async function defaultExpiresAt(deadline) {
	const rows = await (await getSql())`select job_default_expiry_days from site_settings where id = 1`;
	const days = Number(rows[0]?.job_default_expiry_days) || 30;
	if (deadline) return (/* @__PURE__ */ new Date(deadline + "T23:59:59Z")).toISOString();
	return new Date(Date.now() + days * 864e5).toISOString();
}
async function saveJob(userId, input) {
	const sql = await getSql();
	const me = await sql`select role, job_role, company_name from profiles where user_id = ${userId}`;
	if (!me[0]) throw new Error("Profile required.");
	const role = text(me[0].role);
	const jobRole = text(me[0].job_role);
	if (!(role === "admin" || role === "super_admin" || role === "editor") && !(jobRole === "employer" || role === "employer")) {
		let allowAuthors = false;
		try {
			allowAuthors = flag((await sql`select authors_can_post_jobs from site_settings where id = 1`)[0]?.authors_can_post_jobs);
		} catch {
			allowAuthors = false;
		}
		if (!allowAuthors) throw new Error("Authors cannot post jobs. Use an employer account, or ask LedgerlinePress to enable authors_can_post_jobs.");
		await sql`update profiles set job_role = 'employer' where user_id = ${userId} and (job_role = '' or job_role is null)`;
	}
	const title = input.title.trim().slice(0, 160);
	if (title.length < 4) throw new Error("Job title too short.");
	const id = input.id || crypto.randomUUID();
	const slug = slugify(title) + "-" + id.slice(0, 6);
	const status = input.status || "draft";
	const appDeadline = (input.deadline || "").slice(0, 10) || null;
	let expiresAt = null;
	if (input.expiresAt) {
		const raw = String(input.expiresAt).trim();
		expiresAt = raw.length <= 10 ? (/* @__PURE__ */ new Date(raw + "T23:59:59Z")).toISOString() : new Date(raw).toISOString();
	} else if (appDeadline) expiresAt = (/* @__PURE__ */ new Date(appDeadline + "T23:59:59Z")).toISOString();
	else try {
		expiresAt = await defaultExpiresAt(null);
	} catch {
		expiresAt = new Date(Date.now() + 2592e6).toISOString();
	}
	const isUrgent = Boolean(input.isUrgent);
	const isBoosted = Boolean(input.isBoosted) || Boolean(input.isPremium);
	const skills = String(input.skills || "").slice(0, 500);
	const existing = input.id ? await sql`select id, company_id, slug from jobs where id = ${input.id}` : [];
	if (existing[0] && text(existing[0].company_id) !== userId && role !== "admin" && role !== "super_admin") throw new Error("Not your job posting.");
	if (existing[0]) {
		await sql`
      update jobs set
        title = ${title},
        description = ${input.description.slice(0, 2e4)},
        requirements = ${(input.requirements || "").slice(0, 1e4)},
        category_id = ${input.categoryId || null},
        city_id = ${input.cityId || null},
        employment_type = ${(input.employmentType || "full_time").slice(0, 30)},
        salary_min = ${Math.max(0, input.salaryMin || 0)},
        salary_max = ${Math.max(0, input.salaryMax || 0)},
        currency = ${(input.currency || "KES").slice(0, 8)},
        status = ${status},
        seo_title = ${(input.seoTitle || "").slice(0, 160)},
        seo_description = ${(input.seoDescription || "").slice(0, 300)},
        deadline = ${appDeadline},
        application_deadline = ${appDeadline},
        expires_at = ${expiresAt},
        is_urgent = ${isUrgent},
        is_boosted = ${isBoosted},
        is_premium = ${Boolean(input.isPremium) || isBoosted},
        skills = ${skills},
        apply_email = ${(input.applyEmail || "").slice(0, 120)},
        apply_url = ${(input.applyUrl || "").slice(0, 500)},
        apply_mode = ${(input.applyMode || "internal").slice(0, 20)},
        published_at = case when ${status} = 'published' then coalesce(published_at, now()) else published_at end,
        updated_at = now()
      where id = ${input.id}
    `;
		return {
			id: input.id,
			slug: text(existing[0].slug),
			message: "Job updated."
		};
	}
	await sql`
    insert into jobs (
      id, company_id, title, slug, description, requirements, category_id, city_id,
      employment_type, salary_min, salary_max, currency, is_premium, is_urgent, is_boosted, status,
      seo_title, seo_description, deadline, application_deadline, expires_at, skills,
      apply_email, apply_url, apply_mode, published_at, tenant_id
    ) values (
      ${id}, ${userId}, ${title}, ${slug}, ${input.description.slice(0, 2e4)},
      ${(input.requirements || "").slice(0, 1e4)}, ${input.categoryId || null}, ${input.cityId || null},
      ${(input.employmentType || "full_time").slice(0, 30)},
      ${Math.max(0, input.salaryMin || 0)}, ${Math.max(0, input.salaryMax || 0)},
      ${(input.currency || "KES").slice(0, 8)}, ${Boolean(input.isPremium) || isBoosted}, ${isUrgent}, ${isBoosted}, ${status},
      ${(input.seoTitle || "").slice(0, 160)}, ${(input.seoDescription || "").slice(0, 300)},
      ${appDeadline},
      ${appDeadline},
      ${expiresAt},
      ${skills},
      ${(input.applyEmail || "").slice(0, 120)},
      ${(input.applyUrl || "").slice(0, 500)},
      ${(input.applyMode || "internal").slice(0, 20)},
      ${status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null},
      ${tenantIdForWrite()}
    )
  `;
	try {
		const exp = await defaultExpiresAt(input.deadline || null);
		if (exp) await sql`update jobs set expires_at = ${exp} where id = ${id}`;
	} catch {}
	try {
		if (input.isPremium) {
			const mon = await getJobsBoardMonetization();
			await sql`update jobs set premium_until = ${new Date(Date.now() + mon.premiumDays * 864e5).toISOString()}, is_premium = true where id = ${id}`;
		}
	} catch {}
	return {
		id,
		slug,
		message: status === "published" ? "Job published." : "Job saved as draft."
	};
}
async function listMyJobs(userId) {
	return (await (await getSql())`
    select j.*,
      coalesce(nullif(p.company_name, ''), p.display_name) as company_name,
      coalesce(c.name, '') as category_name,
      coalesce(ci.name, '') as city_name
    from jobs j
    join profiles p on p.user_id = j.company_id
    left join job_categories c on c.id = j.category_id
    left join job_cities ci on ci.id = j.city_id
    where j.company_id = ${userId}
    order by j.updated_at desc
    limit 100
  `).map(mapJob);
}
async function listAllJobsAdmin() {
	return (await (await getSql())`
    select j.*,
      coalesce(nullif(p.company_name, ''), p.display_name) as company_name,
      coalesce(c.name, '') as category_name,
      coalesce(ci.name, '') as city_name
    from jobs j
    join profiles p on p.user_id = j.company_id
    left join job_categories c on c.id = j.category_id
    left join job_cities ci on ci.id = j.city_id
    order by j.updated_at desc
    limit 200
  `).map(mapJob);
}
async function applyToJob(seekerId, input) {
	const sql = await getSql();
	const job = await sql`select id, status, company_id from jobs where id = ${input.jobId}`;
	if (!job[0] || text(job[0].status) !== "published") throw new Error("Job is not open for applications.");
	if (text(job[0].company_id) === seekerId) throw new Error("You cannot apply to your own job.");
	await sql`update profiles set job_role = case when job_role = '' or job_role is null then 'seeker' else job_role end where user_id = ${seekerId}`;
	await sql`
    insert into job_applications (id, job_id, seeker_id, cover_letter, resume_url, resume_text, status)
    values (
      ${crypto.randomUUID()}, ${input.jobId}, ${seekerId},
      ${(input.coverLetter || "").slice(0, 5e3)},
      ${(input.resumeUrl || "").slice(0, 500)},
      ${(input.resumeText || "").slice(0, 2e4)},
      'applied'
    )
    on conflict (job_id, seeker_id) do update set
      cover_letter = excluded.cover_letter,
      resume_url = excluded.resume_url,
      resume_text = excluded.resume_text,
      updated_at = now()
  `;
	await sql`update jobs set application_count = (
    select count(*)::int from job_applications where job_id = ${input.jobId}
  ) where id = ${input.jobId}`;
	return "Application submitted.";
}
async function listApplicationsForCompany(companyId) {
	return (await (await getSql())`
    select a.*, j.title as job_title, j.slug as job_slug,
      p.display_name as seeker_name, p.handle as seeker_handle, p.phone, p.email as seeker_email,
      p.resume_url as profile_resume, p.skills, p.city as seeker_city
    from job_applications a
    join jobs j on j.id = a.job_id
    join profiles p on p.user_id = a.seeker_id
    where j.company_id = ${companyId}
    order by a.created_at desc
    limit 200
  `).map((r) => ({
		id: text(r.id),
		jobId: text(r.job_id),
		jobTitle: text(r.job_title),
		jobSlug: text(r.job_slug),
		seekerId: text(r.seeker_id),
		seekerName: text(r.seeker_name),
		seekerHandle: text(r.seeker_handle),
		coverLetter: text(r.cover_letter),
		resumeUrl: text(r.resume_url) || text(r.profile_resume),
		status: text(r.status),
		skills: text(r.skills),
		city: text(r.seeker_city),
		createdAt: String(r.created_at)
	}));
}
async function listMyApplications(seekerId) {
	return (await (await getSql())`
    select a.*, j.title as job_title, j.slug as job_slug, j.status as job_status,
      coalesce(nullif(p.company_name, ''), p.display_name) as company_name
    from job_applications a
    join jobs j on j.id = a.job_id
    join profiles p on p.user_id = j.company_id
    where a.seeker_id = ${seekerId}
    order by a.created_at desc
    limit 100
  `).map((r) => ({
		id: text(r.id),
		jobTitle: text(r.job_title),
		jobSlug: text(r.job_slug),
		companyName: text(r.company_name),
		status: text(r.status),
		createdAt: String(r.created_at)
	}));
}
async function setApplicationStatus(userId, applicationId, status, notes) {
	const sql = await getSql();
	if (![
		"applied",
		"shortlisted",
		"interview",
		"offered",
		"rejected",
		"hired"
	].includes(status)) throw new Error("Invalid status.");
	const rows = await sql`
    select a.id, j.company_id from job_applications a
    join jobs j on j.id = a.job_id where a.id = ${applicationId}
  `;
	if (!rows[0]) throw new Error("Application not found.");
	const me = await sql`select role from profiles where user_id = ${userId}`;
	if (text(rows[0].company_id) !== userId && text(me[0]?.role) !== "admin") throw new Error("Not allowed.");
	await sql`
    update job_applications set status = ${status}, notes = ${notes || ""}, updated_at = now()
    where id = ${applicationId}
  `;
	return `Application marked ${status}.`;
}
async function scheduleInterview(userId, input) {
	const sql = await getSql();
	const rows = await sql`
    select a.id, a.job_id, a.seeker_id, j.company_id
    from job_applications a join jobs j on j.id = a.job_id
    where a.id = ${input.applicationId}
  `;
	if (!rows[0]) throw new Error("Application not found.");
	if (text(rows[0].company_id) !== userId) {
		if (text((await sql`select role from profiles where user_id = ${userId}`)[0]?.role) !== "admin") throw new Error("Not allowed.");
	}
	await sql`
    insert into job_interviews (id, application_id, job_id, seeker_id, company_id, scheduled_at, location, meeting_url, notes, status)
    values (
      ${crypto.randomUUID()}, ${input.applicationId}, ${text(rows[0].job_id)}, ${text(rows[0].seeker_id)},
      ${text(rows[0].company_id)}, ${input.scheduledAt},
      ${(input.location || "").slice(0, 200)}, ${(input.meetingUrl || "").slice(0, 500)},
      ${(input.notes || "").slice(0, 1e3)}, 'scheduled'
    )
  `;
	await sql`update job_applications set status = 'interview', updated_at = now() where id = ${input.applicationId}`;
	return "Interview scheduled.";
}
async function listInterviews(userId, as) {
	const sql = await getSql();
	return (as === "admin" ? await sql`select i.*, j.title as job_title, p.display_name as seeker_name from job_interviews i join jobs j on j.id = i.job_id join profiles p on p.user_id = i.seeker_id order by i.scheduled_at desc limit 100` : as === "company" ? await sql`select i.*, j.title as job_title, p.display_name as seeker_name from job_interviews i join jobs j on j.id = i.job_id join profiles p on p.user_id = i.seeker_id where i.company_id = ${userId} order by i.scheduled_at desc limit 100` : await sql`select i.*, j.title as job_title, coalesce(nullif(c.company_name,''), c.display_name) as company_name from job_interviews i join jobs j on j.id = i.job_id join profiles c on c.user_id = i.company_id where i.seeker_id = ${userId} order by i.scheduled_at desc limit 100`).map((r) => ({
		id: text(r.id),
		jobTitle: text(r.job_title),
		seekerName: text(r.seeker_name),
		companyName: text(r.company_name),
		scheduledAt: String(r.scheduled_at),
		location: text(r.location),
		meetingUrl: text(r.meeting_url),
		status: text(r.status),
		notes: text(r.notes)
	}));
}
async function updateCompanyProfile(userId, input) {
	await (await getSql())`
    update profiles set
      company_name = ${input.companyName.slice(0, 120)},
      company_website = ${(input.companyWebsite || "").slice(0, 300)},
      company_logo = ${(input.companyLogo || "").slice(0, 500)},
      company_about = ${(input.companyAbout || "").slice(0, 5e3)},
      city = ${(input.city || "").slice(0, 80)},
      headline = ${(input.headline || "").slice(0, 160)},
      job_role = ${(input.jobRole || "employer").slice(0, 20)},
      updated_at = now()
    where user_id = ${userId}
  `;
	return "Company profile saved.";
}
async function updateSeekerProfile(userId, input) {
	await (await getSql())`
    update profiles set
      headline = ${(input.headline || "").slice(0, 160)},
      city = ${(input.city || "").slice(0, 80)},
      skills = ${(input.skills || "").slice(0, 500)},
      resume_url = ${(input.resumeUrl || "").slice(0, 500)},
      resume_text = ${(input.resumeText || "").slice(0, 2e4)},
      job_role = case when job_role = '' or job_role is null then 'seeker' else job_role end,
      updated_at = now()
    where user_id = ${userId}
  `;
	return "Profile / resume saved.";
}
async function searchResumes(adminOrEmployerId, q) {
	const sql = await getSql();
	const me = await sql`select role, job_role from profiles where user_id = ${adminOrEmployerId}`;
	if (!me[0]) throw new Error("Not allowed.");
	const role = text(me[0].role);
	const jobRole = text(me[0].job_role);
	if (role !== "admin" && jobRole !== "employer") throw new Error("Employers or admins only.");
	const term = `%${q.trim().slice(0, 60)}%`;
	return (await sql`
    select user_id, display_name, handle, headline, city, skills, resume_url, job_role
    from profiles
    where (job_role = 'seeker' or resume_text <> '' or resume_url <> '')
      and (
        display_name ilike ${term} or skills ilike ${term} or headline ilike ${term} or city ilike ${term}
      )
    order by updated_at desc
    limit 50
  `).map((r) => ({
		userId: text(r.user_id),
		name: text(r.display_name),
		handle: text(r.handle),
		headline: text(r.headline),
		city: text(r.city),
		skills: text(r.skills),
		resumeUrl: text(r.resume_url)
	}));
}
async function saveJobCategory(name, slug, opts) {
	const sql = await getSql();
	const id = text(opts?.id) || crypto.randomUUID();
	const s = slugify(slug || name);
	const sortOrder = Math.round(Number(opts?.sortOrder) || 0);
	const active = opts?.active !== false;
	try {
		await sql`
      insert into job_categories (id, slug, name, sort_order, active)
      values (${id}, ${s}, ${name.slice(0, 80)}, ${sortOrder}, ${active})
      on conflict (id) do update set
        slug = excluded.slug,
        name = excluded.name,
        sort_order = excluded.sort_order,
        active = excluded.active
    `;
	} catch {
		await sql`
      insert into job_categories (id, slug, name) values (${id}, ${s}, ${name.slice(0, 80)})
      on conflict (slug) do update set name = excluded.name
    `;
	}
	return "Category saved.";
}
async function deleteJobCategory(id) {
	await (await getSql())`delete from job_categories where id = ${text(id)}`;
	return "Category deleted.";
}
async function setJobCategoryActive(id, active) {
	const sql = await getSql();
	try {
		await sql`update job_categories set active = ${!!active} where id = ${text(id)}`;
	} catch {}
	return active ? "Category activated." : "Category deactivated.";
}
async function saveJobCity(name, country = "Kenya") {
	await (await getSql())`
    insert into job_cities (id, slug, name, country) values (${crypto.randomUUID()}, ${slugify(name)}, ${name.slice(0, 80)}, ${country.slice(0, 60)})
    on conflict (slug) do update set name = excluded.name, country = excluded.country
  `;
	return "City saved.";
}
async function getJobsBoardMonetization() {
	const r = (await (await getSql())`
    select
      jobs_ads_enabled, jobs_ads_every_n, jobs_adsense_slot, jobs_ad_html,
      job_post_fee_cents, job_premium_fee_cents, job_premium_days, job_post_requires_payment,
      ads_enabled, adsense_client, currency
    from site_settings where id = 1
  `)[0] || {};
	const f = (v) => v === true || v === "t" || v === "true" || v === 1;
	const n = (v) => {
		const x = Number(v);
		return Number.isFinite(x) ? x : 0;
	};
	const t = (v) => v == null ? "" : String(v);
	let jobsPlacement = null;
	try {
		const { getAdNetworksConfig, resolvePlacement } = await import("./ad-networks-DjdT2H0L.js").then((n) => n.n);
		jobsPlacement = resolvePlacement(await getAdNetworksConfig(), "jobs");
	} catch {
		jobsPlacement = null;
	}
	return {
		adsEnabled: f(r.jobs_ads_enabled) || jobsPlacement && jobsPlacement.kind !== "empty",
		adsEveryN: Math.max(1, n(r.jobs_ads_every_n) || 3),
		adsenseSlot: t(r.jobs_adsense_slot),
		adHtml: t(r.jobs_ad_html),
		siteAdsEnabled: f(r.ads_enabled),
		adsenseClient: t(r.adsense_client),
		jobsPlacement,
		postFeeCents: n(r.job_post_fee_cents),
		premiumFeeCents: n(r.job_premium_fee_cents),
		premiumDays: Math.max(1, n(r.job_premium_days) || 14),
		postRequiresPayment: f(r.job_post_requires_payment),
		currency: t(r.currency) || "KES"
	};
}
//#endregion
export { applyToJob, deleteJobCategory, getJobBySlug, getJobsBoardMonetization, listAllJobsAdmin, listApplicationsForCompany, listInterviews, listJobCategories, listJobCities, listMyApplications, listMyJobs, saveJob, saveJobCategory, saveJobCity, scheduleInterview, searchJobs, searchResumes, setApplicationStatus, setJobCategoryActive, updateCompanyProfile, updateSeekerProfile };

//# sourceMappingURL=jobs-DnTLOiXM.js.map
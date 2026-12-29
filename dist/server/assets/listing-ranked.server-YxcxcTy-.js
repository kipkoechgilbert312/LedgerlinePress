import { a as getSql } from "./db-CGL59xec.js";
import { n as detectLocation } from "./locations-BclvZbZU.js";
import { o as parseSkills, r as experienceMatch } from "./job-signals-DCO6Sgfq.js";
import { n as careerState } from "./career-state-udAKe1RR.js";
//#region src/lib/news/listing-rank.ts
/**
* Interest-based ranking for jobs and events on the homepage (decision 1).
*
* Rules from the brief:
*  - Never leave a band empty only because no perfect match exists: general listings
*    fill the rest.
*  - Matched recommendations are clearly distinguished from general listings (the
*    `matched` flag and reason are returned so the UI can label them).
*  - Location is used only when the reader supplied it (counties they chose).
* Pure: no database, no network. The same code ranks the live band and the admin
* diagnostics, so both always agree.
*/
var CAREER_KEYWORDS = {
	ict: [
		"ict",
		"it ",
		"software",
		"developer",
		"data",
		"technology",
		"network",
		"system"
	],
	engineering: [
		"engineer",
		"technician",
		"construction"
	],
	"finance-accounting": [
		"finance",
		"account",
		"audit",
		"payroll"
	],
	"sales-marketing": [
		"sales",
		"marketing",
		"brand",
		"business development"
	],
	"customer-service": [
		"customer",
		"call centre",
		"support",
		"front office"
	],
	healthcare: [
		"health",
		"clinical",
		"nurse",
		"medical",
		"pharmac"
	],
	education: [
		"teach",
		"education",
		"school",
		"tutor",
		"trainer"
	],
	operations: [
		"operation",
		"process",
		"logistic",
		"supply",
		"warehouse"
	]
};
var DAY = 864e5;
function ageDays(iso, now) {
	if (!iso) return null;
	const ms = Date.parse(iso);
	return Number.isFinite(ms) ? Math.max(0, (now - ms) / DAY) : null;
}
/** 0..1 popularity from raw counts on a log scale; unknown is neutral. */
function listingPopularity(views, applications) {
	const n = (views || 0) + (applications || 0) * 5;
	return n <= 0 ? .3 : Math.min(1, Math.log10(1 + n) / 4);
}
function careerMatch(job, careers) {
	const hay = `${job.title} ${job.categoryName || ""} ${job.categorySlug || ""}`.toLowerCase();
	for (const c of careers) if ((CAREER_KEYWORDS[c] || []).some((w) => hay.includes(w))) return c;
	return null;
}
function rankJobs(jobs, ctx) {
	const now = ctx.now ?? Date.now();
	const skills = new Set(ctx.skills.map((s) => s.toLowerCase()));
	const counties = new Set(ctx.counties);
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const job of jobs) {
		if (!job?.id || seen.has(job.id)) continue;
		seen.add(job.id);
		const career = careerMatch(job, ctx.careerInterests);
		const skillHits = (job.skills || []).map((s) => s.toLowerCase()).filter((s) => skills.has(s)).length;
		const locationHit = !!job.citySlug && counties.has(job.citySlug);
		const days = ageDays(job.publishedAt, now);
		const freshness = days === null ? .3 : Math.max(0, 1 - days / 30);
		const employmentHit = !!job.employmentType && (ctx.employment || []).includes(job.employmentType);
		const level = experienceMatch(`${job.title} ${job.requirements || ""}`, ctx.experience || []);
		const score = 30 * (career ? 1 : 0) + 20 * Math.min(1, skillHits / 2) + 20 * (locationHit ? 1 : 0) + 5 * (employmentHit ? 1 : 0) + 5 * (level ? 1 : 0) + 10 * freshness + 10 * listingPopularity(job.views, job.applicationCount);
		const matched = !!career || skillHits > 0 || locationHit || employmentHit || !!level;
		const reason = career ? `Matches your career interest in ${career.replace(/-/g, " ")}` : skillHits > 0 ? "Matches skills on your CV" : locationHit ? "In a location you chose" : employmentHit ? "Matches your employment type" : level ? `Matches your experience level (${level})` : null;
		out.push({
			item: job,
			score: Math.round(score * 100) / 100,
			matched,
			reason
		});
	}
	return out.sort((a, b) => Number(b.matched) - Number(a.matched) || b.score - a.score);
}
function rankEvents(events, ctx) {
	const now = ctx.now ?? Date.now();
	const counties = new Set(ctx.counties);
	const words = ctx.interestWords.map((w) => w.toLowerCase()).filter(Boolean);
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const ev of events) {
		if (!ev?.id || seen.has(ev.id)) continue;
		seen.add(ev.id);
		const start = Date.parse(ev.startsAt);
		if (!Number.isFinite(start)) continue;
		const until = start - now;
		if (ev.endsAt && Date.parse(ev.endsAt) < now) continue;
		if (!ev.endsAt && until < -864e5) continue;
		const text = `${ev.title} ${ev.text || ""} ${ev.locationText || ""}`.toLowerCase();
		const interestHit = words.some((w) => text.includes(w));
		const countyHit = !!ev.countySlug && counties.has(ev.countySlug);
		const soon = until <= 14 * DAY ? Math.max(0, 1 - Math.max(0, until) / (14 * DAY)) : 0;
		const score = 30 * (countyHit ? 1 : 0) + 25 * (interestHit ? 1 : 0) + 20 * soon + 10 * (ev.isOnline ? 1 : 0) + 15 * (typeof ev.popularity === "number" ? Math.min(1, Math.max(0, ev.popularity)) : .3);
		const matched = countyHit || interestHit;
		const reason = countyHit ? "In a county you chose" : interestHit ? "Matches your interests" : null;
		out.push({
			item: ev,
			score: Math.round(score * 100) / 100,
			matched,
			reason
		});
	}
	return out.sort((a, b) => {
		if (a.matched !== b.matched) return Number(b.matched) - Number(a.matched);
		return b.score - a.score;
	});
}
/**
* The band to show: matched listings first, then general listings, so the band is
* never empty while listings exist. `general` tells the UI which ones are general.
*/
function bandOf(ranked, limit) {
	const items = ranked.slice(0, limit);
	const matchedCount = items.filter((r) => r.matched).length;
	return {
		items,
		matchedCount,
		fallbackUsed: items.length > 0 && matchedCount < items.length
	};
}
//#endregion
//#region src/lib/news/listing-ranked.server.ts
/**
* Server-side ranked jobs and events for the homepage bands, and the private career
* facts for the Next Step card. Public listings are shared; the career facts are read
* only for the signed-in owner.
*/
async function loadJobCandidates() {
	return (await (await getSql())`
    select j.id, j.title, j.slug, j.employment_type, j.requirements, j.published_at, j.views, j.application_count,
      coalesce(c.slug, '') as category_slug, coalesce(c.name, '') as category_name,
      coalesce(ci.name, '') as city_name,
      coalesce((select string_agg(s.name, '|') from job_skill_links l join job_skills s on s.id = l.skill_id where l.job_id = j.id), '') as skills
    from jobs j
    left join job_categories c on c.id = j.category_id
    left join job_cities ci on ci.id = j.city_id
    where j.status = 'published'
    order by j.published_at desc nulls last
    limit 200
  `).map((r) => {
		const cityName = String(r.city_name || "");
		return {
			id: String(r.id),
			title: String(r.title || ""),
			slug: String(r.slug || ""),
			categorySlug: String(r.category_slug || ""),
			categoryName: String(r.category_name || ""),
			citySlug: detectLocation(cityName),
			cityName,
			employmentType: String(r.employment_type || ""),
			requirements: String(r.requirements || "").slice(0, 2e3),
			publishedAt: r.published_at ? new Date(r.published_at).toISOString() : null,
			skills: String(r.skills || "").split("|").filter(Boolean),
			views: Number(r.views) || 0,
			applicationCount: Number(r.application_count) || 0
		};
	});
}
async function loadEventCandidates() {
	return (await (await getSql())`
    select id, title, slug, starts_at, ends_at, is_online, location_name, location_address, description
    from events
    where status = 'published' and (ends_at is null or ends_at >= now() - interval '1 day')
    order by starts_at asc
    limit 200
  `).map((r) => {
		const place = `${r.location_name || ""} ${r.location_address || ""}`;
		return {
			id: String(r.id),
			title: String(r.title || ""),
			slug: String(r.slug || ""),
			startsAt: new Date(r.starts_at).toISOString(),
			endsAt: r.ends_at ? new Date(r.ends_at).toISOString() : null,
			isOnline: !!r.is_online,
			locationText: place.trim(),
			countySlug: detectLocation(place),
			text: String(r.description || "").slice(0, 400),
			popularity: null
		};
	});
}
async function rankedJobsFor(ctx, limit = 6) {
	return rankJobs(await loadJobCandidates(), {
		careerInterests: ctx.careerInterests,
		skills: ctx.skills,
		counties: ctx.counties,
		employment: ctx.employment,
		experience: ctx.experience
	}).slice(0, limit);
}
async function rankedEventsFor(ctx, limit = 6) {
	return rankEvents(await loadEventCandidates(), {
		interestWords: ctx.interestWords,
		counties: ctx.counties
	}).slice(0, limit);
}
/** Facts the Next Step card needs, for the owner only. */
async function loadCareerFacts(userId, careerInterests) {
	if (!userId) return {
		state: "anonymous",
		cvCount: 0,
		matchCount: 0,
		role: ""
	};
	const sql = await getSql();
	const profile = await sql`select role from profiles where user_id = ${userId}`;
	const role = String(profile[0]?.role || "");
	const cv = await sql`select count(*)::int as n from user_cvs where user_id = ${userId}`;
	const orders = await sql`select status from cv_upsell_orders where user_id = ${userId}`;
	const cvCount = Number(cv[0]?.n) || 0;
	const cvOrderStatuses = orders.map((o) => String(o.status || ""));
	const matches = careerInterests.length ? (await rankedJobsFor({
		careerInterests,
		skills: [],
		counties: [],
		interestWords: []
	}, 12)).filter((r) => r.matched).length : 0;
	return {
		state: careerState({
			signedIn: true,
			role,
			cvCount,
			cvOrderStatuses,
			careerInterests,
			matchCount: matches
		}),
		cvCount,
		matchCount: matches,
		role
	};
}
/** The roles a reader holds, from their own records. Owner only. */
async function loadRoles(userId) {
	if (!userId) return [];
	const sql = await getSql();
	const profile = await sql`select role from profiles where user_id = ${userId}`;
	const role = String(profile[0]?.role || "");
	const roles = ["reader"];
	if (role === "author" || role === "editor") roles.push("author");
	if (role === "community_reporter" || role === "reporter") roles.push("reporter");
	if (role === "employer") roles.push("employer");
	if ((await sql`select 1 from events where author_id = ${userId} limit 1`).length) roles.push("organiser");
	return roles;
}
/**
* The reader's own job signals: career interests, employment and experience choices,
* and skills from their CV. Owner only. Nothing here is shared or cached.
*/
async function loadMyJobSignals(userId) {
	if (!userId) return {
		careerInterests: [],
		employment: [],
		experience: [],
		skills: []
	};
	const { loadHomePrefs } = await import("./home-prefs.server-DcT32lzY.js");
	const prefs = await loadHomePrefs(userId);
	const cvs = await (await getSql())`select skills from user_cvs where user_id = ${userId} limit 5`;
	const skills = parseSkills(cvs.map((r) => String(r.skills || "")).join(","));
	return {
		careerInterests: prefs.interests.filter((i) => i.startsWith("career:")).map((i) => i.slice(7)),
		employment: prefs.jobPrefs.filter((j) => j.startsWith("employment:")).map((j) => j.slice(11)),
		experience: prefs.jobPrefs.filter((j) => j.startsWith("experience:")).map((j) => j.slice(11)),
		skills
	};
}
//#endregion
export { loadCareerFacts, loadEventCandidates, loadJobCandidates, loadMyJobSignals, loadRoles, rankEvents as n, rankJobs as r, rankedEventsFor, rankedJobsFor, bandOf as t };

//# sourceMappingURL=listing-ranked.server-YxcxcTy-.js.map
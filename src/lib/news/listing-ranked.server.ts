/**
 * Server-side ranked jobs and events for the homepage bands, and the private career
 * facts for the Next Step card. Public listings are shared; the career facts are read
 * only for the signed-in owner.
 */
import { getSql } from "@/lib/db";
import { detectLocation } from "./locations.ts";
import { rankEvents, rankJobs, type EventListing, type JobListing } from "./listing-rank.ts";
import { careerState, type CareerState } from "./career-state.ts";

import { parseSkills } from "./job-signals.ts";

export type ListingContext = {
  careerInterests: string[];
  skills: string[];
  counties: string[];
  interestWords: string[];
  employment?: string[];
  experience?: string[];
};

export async function loadJobCandidates(): Promise<JobListing[]> {
  const sql = await getSql();
  const rows = await sql`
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
  `;
  return rows.map((r: Record<string, unknown>) => {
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
      requirements: String(r.requirements || "").slice(0, 2000),
      publishedAt: r.published_at ? new Date(r.published_at as string).toISOString() : null,
      skills: String(r.skills || "").split("|").filter(Boolean),
      views: Number(r.views) || 0,
      applicationCount: Number(r.application_count) || 0,
    };
  });
}

export async function loadEventCandidates(): Promise<EventListing[]> {
  const sql = await getSql();
  const rows = await sql`
    select id, title, slug, starts_at, ends_at, is_online, location_name, location_address, description
    from events
    where status = 'published' and (ends_at is null or ends_at >= now() - interval '1 day')
    order by starts_at asc
    limit 200
  `;
  return rows.map((r: Record<string, unknown>) => {
    const place = `${r.location_name || ""} ${r.location_address || ""}`;
    return {
      id: String(r.id),
      title: String(r.title || ""),
      slug: String(r.slug || ""),
      startsAt: new Date(r.starts_at as string).toISOString(),
      endsAt: r.ends_at ? new Date(r.ends_at as string).toISOString() : null,
      isOnline: !!r.is_online,
      locationText: place.trim(),
      countySlug: detectLocation(place),
      text: String(r.description || "").slice(0, 400),
      popularity: null,
    };
  });
}

export async function rankedJobsFor(ctx: ListingContext, limit = 6) {
  const candidates = await loadJobCandidates();
  return rankJobs(candidates, { careerInterests: ctx.careerInterests, skills: ctx.skills, counties: ctx.counties, employment: ctx.employment, experience: ctx.experience }).slice(0, limit);
}

export async function rankedEventsFor(ctx: ListingContext, limit = 6) {
  const candidates = await loadEventCandidates();
  return rankEvents(candidates, { interestWords: ctx.interestWords, counties: ctx.counties }).slice(0, limit);
}

/** Facts the Next Step card needs, for the owner only. */
export async function loadCareerFacts(userId: string, careerInterests: string[], asSeeker = false): Promise<{ state: CareerState; cvCount: number; matchCount: number; role: string }> {
  if (!userId) return { state: "anonymous", cvCount: 0, matchCount: 0, role: "" };
  const sql = await getSql();
  const profile = await sql`select role from profiles where user_id = ${userId}`;
  const role = String(profile[0]?.role || "");
  const cv = await sql`select count(*)::int as n from user_cvs where user_id = ${userId}`;
  const orders = await sql`select status from cv_upsell_orders where user_id = ${userId}`;
  const cvCount = Number(cv[0]?.n) || 0;
  const cvOrderStatuses = orders.map((o: Record<string, unknown>) => String(o.status || ""));
  const matches = careerInterests.length ? (await rankedJobsFor({ careerInterests, skills: [], counties: [], interestWords: [] }, 12)).filter((r) => r.matched).length : 0;
  const state = careerState({ signedIn: true, role: asSeeker ? "" : role, cvCount, cvOrderStatuses, careerInterests, matchCount: matches });
  return { state, cvCount, matchCount: matches, role };
}

/** The roles a reader holds, from their own records. Owner only. */
export async function loadRoles(userId: string): Promise<string[]> {
  if (!userId) return [];
  const sql = await getSql();
  const profile = await sql`select role from profiles where user_id = ${userId}`;
  const role = String(profile[0]?.role || "");
  const roles = ["reader"];
  if (role === "author" || role === "editor") roles.push("author");
  if (role === "community_reporter" || role === "reporter") roles.push("reporter");
  if (role === "employer") roles.push("employer");
  const events = await sql`select 1 from events where author_id = ${userId} limit 1`;
  if (events.length) roles.push("organiser");
  return roles;
}


/**
 * The reader's own job signals: career interests, employment and experience choices,
 * and skills from their CV. Owner only. Nothing here is shared or cached.
 */
export async function loadMyJobSignals(userId: string): Promise<{ careerInterests: string[]; employment: string[]; experience: string[]; skills: string[] }> {
  if (!userId) return { careerInterests: [], employment: [], experience: [], skills: [] };
  const { loadHomePrefs } = await import("./home-prefs.server.ts");
  const prefs = await loadHomePrefs(userId);
  const sql = await getSql();
  const cvs = await sql`select skills from user_cvs where user_id = ${userId} limit 5`;
  const skills = parseSkills(cvs.map((r: Record<string, unknown>) => String(r.skills || "")).join(","));
  return {
    careerInterests: prefs.interests.filter((i) => i.startsWith("career:")).map((i) => i.slice(7)),
    employment: prefs.jobPrefs.filter((j) => j.startsWith("employment:")).map((j) => j.slice(11)),
    experience: prefs.jobPrefs.filter((j) => j.startsWith("experience:")).map((j) => j.slice(11)),
    skills,
  };
}

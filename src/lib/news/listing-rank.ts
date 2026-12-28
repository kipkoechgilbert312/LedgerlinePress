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

import { experienceMatch } from "./job-signals.ts";

export const CAREER_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  ict: ["ict", "it ", "software", "developer", "data", "technology", "network", "system"],
  engineering: ["engineer", "technician", "construction"],
  "finance-accounting": ["finance", "account", "audit", "payroll"],
  "sales-marketing": ["sales", "marketing", "brand", "business development"],
  "customer-service": ["customer", "call centre", "support", "front office"],
  healthcare: ["health", "clinical", "nurse", "medical", "pharmac"],
  education: ["teach", "education", "school", "tutor", "trainer"],
  operations: ["operation", "process", "logistic", "supply", "warehouse"],
};

export type JobListing = {
  id: string;
  title: string;
  slug: string;
  categorySlug?: string | null;
  categoryName?: string | null;
  citySlug?: string | null;
  cityName?: string | null;
  employmentType?: string | null;
  publishedAt?: string | null;
  skills?: string[];
  /** Requirements text: used to read the experience level the job asks for. */
  requirements?: string | null;
  views?: number | null;
  applicationCount?: number | null;
};

export type JobContext = {
  careerInterests: string[];
  skills: string[];
  counties: string[];
  /** Employment types the reader chose (full_time, part_time, contract, volunteer). */
  employment?: string[];
  /** Experience levels the reader chose (entry, mid, senior). */
  experience?: string[];
  now?: number;
};

export type RankedListing<T> = { item: T; score: number; matched: boolean; reason: string | null };

const DAY = 86_400_000;

function ageDays(iso: string | null | undefined, now: number): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? Math.max(0, (now - ms) / DAY) : null;
}

/** 0..1 popularity from raw counts on a log scale; unknown is neutral. */
export function listingPopularity(views?: number | null, applications?: number | null): number {
  const n = (views || 0) + (applications || 0) * 5;
  return n <= 0 ? 0.3 : Math.min(1, Math.log10(1 + n) / 4);
}

function careerMatch(job: JobListing, careers: readonly string[]): string | null {
  const hay = `${job.title} ${job.categoryName || ""} ${job.categorySlug || ""}`.toLowerCase();
  for (const c of careers) {
    const words = CAREER_KEYWORDS[c] || [];
    if (words.some((w) => hay.includes(w))) return c;
  }
  return null;
}

export function rankJobs<T extends JobListing>(jobs: readonly T[], ctx: JobContext): RankedListing<T>[] {
  const now = ctx.now ?? Date.now();
  const skills = new Set(ctx.skills.map((s) => s.toLowerCase()));
  const counties = new Set(ctx.counties);
  const out: RankedListing<T>[] = [];
  const seen = new Set<string>();
  for (const job of jobs) {
    if (!job?.id || seen.has(job.id)) continue;
    seen.add(job.id);
    const career = careerMatch(job, ctx.careerInterests);
    const jobSkills = (job.skills || []).map((s) => s.toLowerCase());
    const skillHits = jobSkills.filter((s) => skills.has(s)).length;
    const locationHit = !!job.citySlug && counties.has(job.citySlug);
    const days = ageDays(job.publishedAt, now);
    const freshness = days === null ? 0.3 : Math.max(0, 1 - days / 30);
    const employmentHit = !!job.employmentType && (ctx.employment || []).includes(job.employmentType);
    const level = experienceMatch(`${job.title} ${job.requirements || ""}`, ctx.experience || []);
    const score =
      30 * (career ? 1 : 0) +
      20 * Math.min(1, skillHits / 2) +
      20 * (locationHit ? 1 : 0) +
      5 * (employmentHit ? 1 : 0) +
      5 * (level ? 1 : 0) +
      10 * freshness +
      10 * listingPopularity(job.views, job.applicationCount);
    const matched = !!career || skillHits > 0 || locationHit || employmentHit || !!level;
    const reason = career
      ? `Matches your career interest in ${career.replace(/-/g, " ")}`
      : skillHits > 0
        ? "Matches skills on your CV"
        : locationHit
          ? "In a location you chose"
          : employmentHit
            ? "Matches your employment type"
            : level
              ? `Matches your experience level (${level})`
              : null;
    out.push({ item: job, score: Math.round(score * 100) / 100, matched, reason });
  }
  return out.sort((a, b) => Number(b.matched) - Number(a.matched) || b.score - a.score);
}

export type EventListing = {
  id: string;
  title: string;
  slug: string;
  startsAt: string;
  endsAt?: string | null;
  isOnline?: boolean;
  locationText?: string | null;
  countySlug?: string | null;
  text?: string;
  popularity?: number | null;
};

export type EventContext = {
  interestWords: string[];
  counties: string[];
  now?: number;
};

export function rankEvents<T extends EventListing>(events: readonly T[], ctx: EventContext): RankedListing<T>[] {
  const now = ctx.now ?? Date.now();
  const counties = new Set(ctx.counties);
  const words = ctx.interestWords.map((w) => w.toLowerCase()).filter(Boolean);
  const out: RankedListing<T>[] = [];
  const seen = new Set<string>();
  for (const ev of events) {
    if (!ev?.id || seen.has(ev.id)) continue;
    seen.add(ev.id);
    const start = Date.parse(ev.startsAt);
    if (!Number.isFinite(start)) continue;
    const until = start - now;
    // Events that have already finished are not offered.
    if (ev.endsAt && Date.parse(ev.endsAt) < now) continue;
    if (!ev.endsAt && until < -DAY) continue;
    const text = `${ev.title} ${ev.text || ""} ${ev.locationText || ""}`.toLowerCase();
    const interestHit = words.some((w) => text.includes(w));
    const countyHit = !!ev.countySlug && counties.has(ev.countySlug);
    const soon = until <= 14 * DAY ? Math.max(0, 1 - Math.max(0, until) / (14 * DAY)) : 0;
    const score =
      30 * (countyHit ? 1 : 0) +
      25 * (interestHit ? 1 : 0) +
      20 * soon +
      10 * (ev.isOnline ? 1 : 0) +
      15 * (typeof ev.popularity === "number" ? Math.min(1, Math.max(0, ev.popularity)) : 0.3);
    const matched = countyHit || interestHit;
    const reason = countyHit ? "In a county you chose" : interestHit ? "Matches your interests" : null;
    out.push({ item: ev, score: Math.round(score * 100) / 100, matched, reason });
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
export function bandOf<T>(ranked: readonly RankedListing<T>[], limit: number): { items: RankedListing<T>[]; matchedCount: number; fallbackUsed: boolean } {
  const items = ranked.slice(0, limit);
  const matchedCount = items.filter((r) => r.matched).length;
  return { items, matchedCount, fallbackUsed: items.length > 0 && matchedCount < items.length };
}

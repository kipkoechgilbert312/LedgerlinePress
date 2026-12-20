/**
 * CareerBridge showcase rules. Pure: no database or framework imports.
 * Every section is derived from stored job data. A section with fewer than
 * MIN_ITEMS jobs is hidden, so an empty rail is never shown.
 */

export const MIN_ITEMS = 2;
export const SECTION_LIMIT = 8;
export const MIN_VIEWS_FOR_COMPETITION = 50;
const DAY = 86_400_000;

export type ShowcaseJob = {
  id: string;
  title: string;
  slug: string;
  companyId: string;
  companyName: string;
  companyLogo: string;
  verified: boolean;
  employmentType: string;
  salaryMin: number;
  salaryMax: number;
  currency: string;
  isPremium: boolean;
  isUrgent: boolean;
  isBoosted: boolean;
  brandingFeatured: boolean;
  applicationCount: number;
  views: number;
  publishedAt: string | null;
  deadline: string | null;
  requirements: string;
  country: string;
  location: string;
};

export type CompanyRow = {
  companyId: string;
  name: string;
  logo: string;
  verified: boolean;
  openRoles: number;
  applications: number;
};

/** Section keys and the labels shown on the platform. */
export const SECTIONS = {
  trending: "Trending Opportunities",
  featured: "Featured Career Opportunities",
  just_posted: "Just Posted",
  most_applied: "Most Applied Jobs",
  high_paying: "High-Paying Jobs",
  remote: "Remote Work Opportunities",
  global: "Global Career Opportunities",
  urgent: "Urgent Hiring",
  graduate: "Graduate Opportunities",
  top_companies: "Top Hiring Companies",
  closing_soon: "Closing Soon",
  editors_picks: "Editor's Picks",
  most_competitive: "Most Competitive Jobs",
  companies_hiring: "Companies Hiring Now",
} as const;

export type SectionKey = keyof typeof SECTIONS;

export function isGraduate(job: ShowcaseJob): boolean {
  return job.employmentType === "internship" || /graduate|entry[- ]level|\bintern\b/i.test(`${job.title} ${job.requirements}`);
}

/** Applications per view. Null when there are too few views for the ratio to mean anything. */
export function competitionRatio(job: ShowcaseJob): number | null {
  if (job.views < MIN_VIEWS_FOR_COMPETITION) return null;
  return job.applicationCount / job.views;
}

/** Companies with their active vacancies and applications received. */
export function companyRows(jobs: ShowcaseJob[]): CompanyRow[] {
  const byId = new Map<string, CompanyRow>();
  for (const j of jobs) {
    if (!j.companyId) continue;
    const row =
      byId.get(j.companyId) ??
      { companyId: j.companyId, name: j.companyName || "Employer", logo: j.companyLogo, verified: j.verified, openRoles: 0, applications: 0 };
    row.openRoles += 1;
    row.applications += j.applicationCount;
    byId.set(j.companyId, row);
  }
  return [...byId.values()];
}

function byDesc<T>(pick: (x: T) => number) {
  return (a: T, b: T) => pick(b) - pick(a);
}

/** Builds every section from the current job set. `now` is injectable for tests. */
export function buildSections(jobs: ShowcaseJob[], now: number = Date.now()): Record<SectionKey, ShowcaseJob[]> {
  const t = (iso: string | null) => (iso ? Date.parse(iso) : NaN);
  const within = (iso: string | null, ms: number) => {
    const v = t(iso);
    return Number.isFinite(v) && now - v >= 0 && now - v <= ms;
  };
  const deadlineSoon = (iso: string | null) => {
    const v = t(iso);
    return Number.isFinite(v) && v >= now && v - now <= 7 * DAY;
  };
  const take = (xs: ShowcaseJob[]) => xs.slice(0, SECTION_LIMIT);

  const companies = companyRows(jobs);
  const withRatio = jobs
    .map((j) => ({ j, r: competitionRatio(j) }))
    .filter((x): x is { j: ShowcaseJob; r: number } => x.r !== null)
    .sort((a, b) => b.r - a.r)
    .map((x) => x.j);

  return {
    trending: take(jobs.filter((j) => within(j.publishedAt, 14 * DAY) && j.applicationCount > 0).sort(byDesc((j) => j.applicationCount))),
    featured: take(jobs.filter((j) => j.isPremium || j.brandingFeatured).sort((a, b) => t(b.publishedAt) - t(a.publishedAt))),
    just_posted: take(jobs.filter((j) => within(j.publishedAt, 2 * DAY)).sort((a, b) => t(b.publishedAt) - t(a.publishedAt))),
    most_applied: take(jobs.filter((j) => j.applicationCount > 0).sort(byDesc((j) => j.applicationCount))),
    high_paying: take(jobs.filter((j) => j.salaryMax > 0).sort(byDesc((j) => j.salaryMax))),
    remote: take(jobs.filter((j) => j.employmentType === "remote").sort((a, b) => t(b.publishedAt) - t(a.publishedAt))),
    global: take(jobs.filter((j) => j.country && j.country.toUpperCase() !== "KE")),
    urgent: take(jobs.filter((j) => j.isUrgent).sort((a, b) => t(b.publishedAt) - t(a.publishedAt))),
    graduate: take(jobs.filter(isGraduate)),
    top_companies: [] as ShowcaseJob[],
    closing_soon: take(jobs.filter((j) => deadlineSoon(j.deadline)).sort((a, b) => t(a.deadline) - t(b.deadline))),
    editors_picks: take(jobs.filter((j) => j.brandingFeatured)),
    most_competitive: take(withRatio),
    companies_hiring: [] as ShowcaseJob[],
  };
}

/** Sections that have enough items to show, in display order. */
export function availableSections(sections: Record<SectionKey, ShowcaseJob[]>, companies: CompanyRow[]): SectionKey[] {
  const order = Object.keys(SECTIONS) as SectionKey[];
  return order.filter((k) => {
    if (k === "top_companies") return companies.filter((c) => c.applications > 0).length >= MIN_ITEMS;
    if (k === "companies_hiring") return companies.length >= MIN_ITEMS;
    return sections[k].length >= MIN_ITEMS;
  });
}

/** Top hiring companies: ranked by applications received across their active roles. */
export function topCompanies(companies: CompanyRow[]): CompanyRow[] {
  return companies.filter((c) => c.applications > 0).sort((a, b) => b.applications - a.applications).slice(0, SECTION_LIMIT);
}

/** Companies hiring now: ranked by how many active vacancies they have. */
export function companiesHiringNow(companies: CompanyRow[]): CompanyRow[] {
  return [...companies].sort((a, b) => b.openRoles - a.openRoles || b.applications - a.applications).slice(0, SECTION_LIMIT);
}

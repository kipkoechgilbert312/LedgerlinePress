/** Server-only: loads live jobs for the CareerBridge showcase. */
import { getSql } from "@/lib/db";
import { buildSections, availableSections, companyRows, companiesHiringNow, topCompanies, type ShowcaseJob } from "./career-showcase";

const text = (v: unknown) => (v == null ? "" : String(v));
const int = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
};

export async function loadCareerShowcase(now = Date.now()) {
  let jobs: ShowcaseJob[] = [];
  try {
    const sql = await getSql();
    const rows = await sql.query(
      `select j.id, j.title, j.slug, j.company_id, j.employment_type, j.salary_min, j.salary_max, j.currency,
              j.is_premium, j.is_urgent, j.is_boosted, j.branding_featured, j.application_count, j.views,
              j.published_at, j.created_at, coalesce(j.application_deadline, j.deadline)::text as deadline,
              j.requirements, c.country, p.company_name, p.company_logo, (p.employer_verified_at is not null) as verified
       from jobs j
       join profiles p on p.user_id = j.company_id
       left join job_cities c on c.id = j.city_id
       where j.status in ('open','published','approved')
       order by coalesce(j.published_at, j.created_at) desc
       limit 300`,
    );
    jobs = (rows as any[]).map((r) => ({
      id: text(r.id),
      title: text(r.title),
      slug: text(r.slug),
      companyId: text(r.company_id),
      companyName: text(r.company_name),
      companyLogo: text(r.company_logo),
      verified: r.verified === true,
      employmentType: text(r.employment_type),
      salaryMin: int(r.salary_min),
      salaryMax: int(r.salary_max),
      currency: text(r.currency) || "KES",
      isPremium: r.is_premium === true,
      isUrgent: r.is_urgent === true,
      isBoosted: r.is_boosted === true,
      brandingFeatured: r.branding_featured === true,
      applicationCount: int(r.application_count),
      views: int(r.views),
      publishedAt: r.published_at ? new Date(r.published_at).toISOString() : r.created_at ? new Date(r.created_at).toISOString() : null,
      deadline: r.deadline ? String(r.deadline).slice(0, 10) : null,
      requirements: text(r.requirements),
      country: text(r.country),
      location: "",
    }));
  } catch (err) {
    console.error("[career-showcase] load failed", err);
  }

  const sections = buildSections(jobs, now);
  const companies = companyRows(jobs);
  sections.top_companies = [];
  sections.companies_hiring = [];
  const keys = availableSections(sections, companies);
  return {
    keys,
    sections,
    companiesHiring: companiesHiringNow(companies).map((c) => ({ ...c })),
    topCompanies: topCompanies(companies).map((c) => ({ ...c })),
  };
}

/**
 * Public verified employer directory — admin verification only (employer_verified_at).
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export const listVerifiedCompaniesFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; industry?: string; limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const limit = Math.min(100, Math.max(1, Number(data.limit) || 48));
    const q = text(data.q).trim().toLowerCase();
    const industry = text(data.industry).trim().toLowerCase();
    try {
      const rows = await sql`
        select
          p.user_id as id,
          coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as name,
          coalesce(p.company_logo, p.logo_url, p.avatar_url, '') as logo_url,
          coalesce(p.company_website, p.website_url, '') as website,
          coalesce(p.about, p.company_about, p.about_short, '') as about,
          coalesce(p.industry, p.company_industry, '') as industry,
          coalesce(p.city, p.company_city, '') as city,
          coalesce(p.country, 'Kenya') as country,
          p.employer_verified_at,
          (select count(*)::int from jobs j
            where j.company_id = p.user_id and j.status = 'published'
              and (j.expires_at is null or j.expires_at > now())) as open_jobs
        from profiles p
        where (p.role = 'employer' or p.job_role = 'employer')
          and p.employer_verified_at is not null
        order by open_jobs desc, p.employer_verified_at desc
        limit ${limit * 2}
      `;
      let list = (rows || []).map((r: any) => ({
        id: text(r.id),
        name: text(r.name),
        logoUrl: text(r.logo_url),
        website: text(r.website),
        about: text(r.about).slice(0, 400),
        industry: text(r.industry),
        city: text(r.city),
        country: text(r.country),
        verified: Boolean(r.employer_verified_at),
        openJobs: Number(r.open_jobs) || 0,
      }));
      if (q) {
        list = list.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.industry.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q) ||
            c.about.toLowerCase().includes(q),
        );
      }
      if (industry) {
        list = list.filter((c) => c.industry.toLowerCase().includes(industry));
      }
      return { companies: list.slice(0, limit) };
    } catch (e) {
      console.error("[listVerifiedCompaniesFn]", e);
      return { companies: [] };
    }
  });

export const getVerifiedCompanyFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const id = text(data.id);
    if (!id) return { company: null, jobs: [] as any[] };
    try {
      const rows = await sql`
        select
          p.user_id as id,
          coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as name,
          coalesce(p.company_logo, p.logo_url, p.avatar_url, '') as logo_url,
          coalesce(p.company_website, p.website_url, '') as website,
          coalesce(p.about, p.company_about, p.about_short, '') as about,
          coalesce(p.industry, p.company_industry, '') as industry,
          coalesce(p.city, p.company_city, '') as city,
          coalesce(p.country, 'Kenya') as country,
          coalesce(p.email, '') as email,
          coalesce(p.phone, '') as phone,
          p.employer_verified_at
        from profiles p
        where p.user_id = ${id}
          and (p.role = 'employer' or p.job_role = 'employer')
          and p.employer_verified_at is not null
        limit 1
      `;
      if (!rows[0]) return { company: null, jobs: [] as any[] };
      const r = rows[0];
      const jobs = await sql`
        select id, title, slug, employment_type, city_id, salary_min, salary_max, currency,
               published_at, deadline, is_urgent, is_premium
        from jobs
        where company_id = ${id} and status = 'published'
          and (expires_at is null or expires_at > now())
        order by published_at desc nulls last
        limit 40
      `.catch(() => []);
      return {
        company: {
          id: text(r.id),
          name: text(r.name),
          logoUrl: text(r.logo_url),
          website: text(r.website),
          about: text(r.about),
          industry: text(r.industry),
          city: text(r.city),
          country: text(r.country),
          email: text(r.email),
          phone: text(r.phone),
          verified: true,
          verifiedAt: text(r.employer_verified_at),
        },
        jobs: (jobs || []).map((j: any) => ({
          id: text(j.id),
          title: text(j.title),
          slug: text(j.slug),
          employmentType: text(j.employment_type),
          salaryMin: Number(j.salary_min) || 0,
          salaryMax: Number(j.salary_max) || 0,
          currency: text(j.currency) || "KES",
          publishedAt: text(j.published_at),
          deadline: text(j.deadline),
          isUrgent: flag(j.is_urgent),
          isPremium: flag(j.is_premium),
        })),
      };
    } catch (e) {
      console.error("[getVerifiedCompanyFn]", e);
      return { company: null, jobs: [] as any[] };
    }
  });

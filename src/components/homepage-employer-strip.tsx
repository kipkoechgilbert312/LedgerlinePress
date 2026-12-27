import { usePathways } from "@/lib/account-pathways-client";
import { T } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listHomepageEmployerContentFn } from "@/lib/news/employer-dashboard-function";
import { listPublicJobsBrandedFn } from "@/lib/news/cv-seeker-employer-earn-function";
import { JobCard, type JobCardModel } from "@/components/job-card";

function toCard(j: any): JobCardModel {
  return {
    id: String(j.id || ""),
    slug: String(j.slug || j.id || ""),
    title: String(j.title || "Role"),
    companyName: j.company_name || j.companyName || "Employer",
    companyLogo: j.company_logo || j.companyLogo || "",
    companyWebsite: j.company_website || j.companyWebsite || "",
    category: j.category || "",
    city: j.city || j.location || "",
    location: j.location || j.city || "",
    employmentType: j.employment_type || j.employmentType || "Full-time",
    experience: j.experience || "",
    salaryMin: j.salary_min != null ? Number(j.salary_min) : j.salaryMin,
    salaryMax: j.salary_max != null ? Number(j.salary_max) : j.salaryMax,
    currency: j.currency || "KES",
    skills: j.skills || j.tags || [],
    isPremium: Boolean(j.is_premium || j.isPremium),
    isBoosted: Boolean(j.is_boosted || j.isBoosted || j.boosted),
    isUrgent: Boolean(j.is_urgent || j.isUrgent || j.urgent),
    publishedOn: j.published_on || j.publishedOn || "",
    createdAt: j.created_at || j.createdAt || "",
  };
}

export function HomepageEmployerStrip() {
  const employerOpen = usePathways().list.find((p) => p.key === "employer")?.registrationOpen !== false;
  const [data, setData] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  useEffect(() => {
    void listHomepageEmployerContentFn().then(setData).catch(() => null);
    void listPublicJobsBrandedFn({ data: { limit: 6 } })
      .then((r) => setJobs(Array.isArray(r) ? r : (r as any)?.jobs || []))
      .catch(() => null);
  }, []);

  return (
    <section className="space-y-6">
      {jobs.length ? (
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300"><T k="homepageemployerstrip_careerbridge" />{" "}</p>
              <h2 className="text-sm font-semibold text-white"><T k="homepageemployerstrip_hiring_now" /></h2>
            </div>
            <Link to="/jobs" className="text-xs text-teal-200 underline hover:text-white"><T k="homepageemployerstrip_all_jobs" />{" "}</Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((j) => (
              <JobCard key={j.id} job={toCard(j)} />
            ))}
          </div>
        </div>
      ) : null}

      {data?.advice?.length ? (
        <div>
          <h2 className="text-sm font-semibold text-white"><T k="homepageemployerstrip_career_advice_from_employers" /></h2>
          <ul className="mt-2 space-y-2">
            {(data?.advice || []).map((a: any) => (
              <li
                key={a.id}
                className="flex gap-3 rounded-xl border border-white/15 bg-white/95 p-3 text-sm text-slate-900"
              >
                {a.company_logo ? (
                  <img
                    src={a.company_logo}
                    alt=""
                    className="h-9 w-9 rounded object-contain border bg-white"
                  />
                ) : null}
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.company_name}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 text-xs text-slate-300">
        <Link to="/cv/builder" className="underline hover:text-white"><T k="homepageemployerstrip_build_your_cv" />{" "}</Link>
        <Link to="/seeker/dashboard" className="underline hover:text-white"><T k="homepageemployerstrip_seeker_dashboard" />{" "}</Link>
        <Link to="/employer/dashboard" className="underline hover:text-white"><T k="homepageemployerstrip_employer_dashboard" />{" "}</Link>
        {employerOpen ? <Link to="/register/employer" className="underline hover:text-white"><T k="homepageemployerstrip_register_as_employer" />{" "}</Link> : null}
      </div>
    </section>
  );
}

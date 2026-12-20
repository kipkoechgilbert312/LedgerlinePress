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
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8FB8FF]">CareerBridge</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-white">Hiring now</h2>
            </div>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/50 hover:bg-white/5"
            >
              All jobs <span aria-hidden>→</span>
            </Link>
          </div>
          <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3 [scrollbar-width:thin]">
            {jobs.map((j) => (
              <div key={j.id} className="snap-start min-w-[280px] sm:min-w-0">
                <JobCard job={toCard(j)} />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {data?.advice?.length ? (
        <div>
          <h2 className="text-sm font-semibold text-white">Career advice from employers</h2>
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
        <Link to="/cv/builder" className="underline hover:text-white">
          Build your CV
        </Link>
        <Link to="/seeker/dashboard" className="underline hover:text-white">
          Seeker dashboard
        </Link>
        <Link to="/employer/dashboard" className="underline hover:text-white">
          Employer dashboard
        </Link>
        <Link to="/register/employer" className="underline hover:text-white">
          Register as employer
        </Link>
      </div>
    </section>
  );
}

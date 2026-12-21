/**
 * CareerBridge — premium job card (full-width friendly, mobile + desktop).
 */
import { Link } from "@tanstack/react-router";
import { formatJobSalary } from "@/lib/news/currency-detect";
import { relativeTime } from "@/lib/news/format";

export type JobCardModel = {
  id: string;
  slug: string;
  title: string;
  companyName?: string;
  companyLogo?: string;
  companyWebsite?: string;
  category?: string;
  city?: string;
  location?: string;
  employmentType?: string;
  experience?: string;
  arrangement?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  skills?: string[] | string;
  isPremium?: boolean;
  isBoosted?: boolean;
  isUrgent?: boolean;
  isFeatured?: boolean;
  publishedOn?: string;
  createdAt?: string;
  publishedAt?: string;
  applicationDeadline?: string | null;
  expiresAt?: string | null;
  views?: number;
  verified?: boolean;
  tone?: number;
};

function parseSkills(raw: string[] | string | undefined): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean).slice(0, 5);
  try {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) return j.map(String).slice(0, 5);
  } catch {
    /* */
  }
  return String(raw)
    .split(/[,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
}

export function JobCard({
  job,
  compact,
}: {
  job: JobCardModel;
  compact?: boolean;
}) {
  const skills = parseSkills(job.skills);
  const place = job.city || job.location || "Kenya";
  const type = (job.employmentType || "Full-time").replace(/_/g, " ");
  const when = job.publishedOn || job.publishedAt || job.createdAt || "";
  const salary = formatJobSalary(job.salaryMin, job.salaryMax, job.currency || "KES");
  const company = job.companyName || "Employer";
  const arrangement = (job.arrangement || "").replace(/_/g, " ");
  const closes = (job.applicationDeadline || job.expiresAt || "").toString().slice(0, 10);
  const featured = job.isPremium || job.isFeatured || job.isBoosted;

  return (
    <article
      className={
        "group relative flex h-full flex-col bg-white transition-all duration-300 " +
        (compact
          ? "min-w-[320px] max-w-[340px] shrink-0 rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_48px_-12px_rgba(15,23,42,0.14)] hover:border-slate-300"
          : "rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_48px_-12px_rgba(15,23,42,0.14)] hover:border-slate-300") +
        (featured ? " ring-1 ring-teal-500/20" : "")
      }
    >
      {featured ? (
        <div className="absolute left-0 top-6 h-8 w-1 rounded-r-full bg-teal-500" aria-hidden />
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 ring-1 ring-slate-200/80">
          {job.companyLogo ? (
            <img src={job.companyLogo} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <span className="text-xl font-semibold text-slate-400">{company.slice(0, 1).toUpperCase()}</span>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          {job.isBoosted ? (
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200/70">
              Boosted
            </span>
          ) : null}
          {job.isUrgent ? (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 ring-1 ring-amber-200/70">
              Urgent
            </span>
          ) : null}
          {job.isPremium || job.isFeatured ? (
            <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Featured
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-base font-semibold leading-snug tracking-tight text-slate-900 sm:text-[17px]">
          <Link
            to="/jobs/$slug"
            params={{ slug: job.slug }}
            className="text-inherit no-underline transition-colors hover:text-teal-700"
          >
            {job.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
          <span className="font-medium text-slate-700">{company}</span>
          {job.verified ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                <path
                  fillRule="evenodd"
                  d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0zm3.78 5.97a.75.75 0 0 0-1.06-1.06L7 8.63 5.28 6.91a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.06 0l4.25-4.25z"
                  clipRule="evenodd"
                />
              </svg>
              Verified
            </span>
          ) : null}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize text-slate-600 ring-1 ring-slate-200/80">
          {type}
        </span>
        {arrangement ? (
          <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize text-slate-600 ring-1 ring-slate-200/80">
            {arrangement}
          </span>
        ) : null}
        {job.experience ? (
          <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/80">
            {job.experience}
          </span>
        ) : null}
        {job.category ? (
          <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/80">
            {job.category}
          </span>
        ) : null}
      </div>

      {skills.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.map((s) => (
            <span key={s} className="text-xs text-slate-400">
              {s}
              <span className="mx-1.5 text-slate-200 last:hidden">·</span>
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-5 mt-6">
        <div className="min-w-0">
          <p className="text-base font-semibold tabular-nums tracking-tight text-slate-900">{salary}</p>
          <p className="mt-0.5 truncate text-xs text-slate-400">
            {place}
            {when ? ` · ${relativeTime(when) || when.slice(0, 10)}` : ""}
            {closes ? ` · closes ${closes}` : ""}
          </p>
        </div>
        <Link
          to="/jobs/$slug"
          params={{ slug: job.slug }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white no-underline transition-all hover:bg-teal-700 group-hover:bg-teal-700"
        >
          View role
          <svg className="h-3.5 w-3.5 opacity-70" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </article>
  );
}

export function JobRail({
  title,
  subtitle,
  jobs,
  countLabel,
}: {
  title: string;
  subtitle?: string;
  jobs: JobCardModel[];
  countLabel?: string;
}) {
  if (!jobs.length) return null;
  return (
    <section className="mt-14 first:mt-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {title}
            {countLabel ? (
              <span className="ml-2.5 align-middle text-sm font-medium text-teal-600">{countLabel}</span>
            ) : null}
          </h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      <div className="flex gap-5 overflow-x-auto pb-4 scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {jobs.map((j) => (
          <JobCard key={j.id || j.slug} job={j} compact />
        ))}
      </div>
    </section>
  );
}

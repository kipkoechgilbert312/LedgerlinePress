/**
 * CareerBridge job discovery card — premium, professional, responsive.
 * Clean white cards, refined badges, subtle elevation. Mobile + desktop.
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
  const type = job.employmentType || "Full-time";
  const when = job.publishedOn || job.publishedAt || job.createdAt || "";
  const salary = formatJobSalary(job.salaryMin, job.salaryMax, job.currency || "KES");
  const company = job.companyName || "Employer";
  const arrangement = job.arrangement || "";
  const hasBadges = job.isBoosted || job.isUrgent || job.isPremium || job.isFeatured;

  return (
    <article
      className={
        "group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] " +
        (compact ? " min-w-[280px] max-w-[320px] shrink-0" : "")
      }
    >
      {/* Top row: date + badges */}
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium tracking-wide text-slate-400">
          {when ? relativeTime(when) || when.slice(0, 10) : "Open"}
        </p>
        {hasBadges ? (
          <div className="flex flex-wrap justify-end gap-1.5">
            {job.isBoosted ? (
              <span className="inline-flex items-center rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200/60">
                Boosted
              </span>
            ) : null}
            {job.isUrgent ? (
              <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700 ring-1 ring-amber-200/60">
                Urgent
              </span>
            ) : null}
            {job.isPremium || job.isFeatured ? (
              <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                Featured
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Company + title */}
      <div className="mt-4 flex items-start gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-200/80">
          {job.companyLogo ? (
            <img
              src={job.companyLogo}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="text-base font-semibold text-slate-600">
              {company.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900">
            <Link
              to="/jobs/$slug"
              params={{ slug: job.slug }}
              className="text-inherit no-underline transition-colors hover:text-teal-700"
            >
              {job.title}
            </Link>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500">
            <span className="font-medium text-slate-700">{company}</span>
            {job.verified ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
                  <path d="M10.28 2.28a1 1 0 0 1 0 1.42l-5 5a1 1 0 0 1-1.42 0l-2-2a1 1 0 1 1 1.42-1.42L4.5 6.6l4.36-4.32a1 1 0 0 1 1.42 0z" />
                </svg>
                Verified
              </span>
            ) : null}
          </p>
        </div>
      </div>

      {/* Meta chips */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip>{type}</Chip>
        {arrangement ? <Chip>{arrangement}</Chip> : null}
        {job.experience ? <Chip>{job.experience}</Chip> : null}
        {job.category ? <Chip>{job.category}</Chip> : null}
      </div>

      {/* Skills */}
      {skills.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.map((s) => (
            <span
              key={s}
              className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/60"
            >
              {s}
            </span>
          ))}
        </div>
      ) : null}

      {/* Footer: salary + CTA */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tracking-tight text-slate-900">{salary}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
            <svg className="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path
                fillRule="evenodd"
                d="M8 1a5 5 0 0 0-5 5c0 3.5 5 9 5 9s5-5.5 5-9a5 5 0 0 0-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="truncate">
              {place}
              {job.applicationDeadline || job.expiresAt
                ? ` · closes ${(job.applicationDeadline || job.expiresAt || "").toString().slice(0, 10)}`
                : ""}
            </span>
          </p>
        </div>
        <Link
          to="/jobs/$slug"
          params={{ slug: job.slug }}
          className="inline-flex shrink-0 items-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white no-underline shadow-sm transition-colors group-hover:bg-teal-700"
        >
          Details
        </Link>
      </div>
    </article>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/70">
      {children}
    </span>
  );
}

/** Horizontal rail of job cards — premium section header */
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
    <section className="mt-12">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            {title}
            {countLabel ? (
              <span className="ml-2 align-middle text-sm font-medium text-teal-600">
                {countLabel}
              </span>
            ) : null}
          </h2>
          {subtitle ? <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin] [scrollbar-color:theme(colors.slate.300)_transparent]">
        {jobs.map((j) => (
          <JobCard key={j.id || j.slug} job={j} compact />
        ))}
      </div>
    </section>
  );
}

/**
 * CareerBridge job discovery card — premium, responsive, monetization-friendly.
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

const TONES = [
  "bg-[#fff6e8] border-[#f3e0c0]",
  "bg-[#eefaf3] border-[#cfe8d8]",
  "bg-[#f3eefc] border-[#ddd0f5]",
  "bg-[#eef6ff] border-[#cfe0f7]",
  "bg-[#fdeff4] border-[#f0cfdc]",
  "bg-[#f4f6fb] border-[#d9deea]",
];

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
  const tone = TONES[(job.tone ?? Math.abs(hash(job.id || job.slug))) % TONES.length];
  const arrangement = job.arrangement || "";

  return (
    <article
      className={
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md " +
        tone +
        (compact ? " min-w-[260px] max-w-[300px]" : "")
      }
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-500">
          {when ? relativeTime(when) || when.slice(0, 10) : "Open"}
        </p>
        <div className="flex flex-wrap justify-end gap-1">
          {job.isBoosted ? (
            <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Boosted
            </span>
          ) : null}
          {job.isUrgent ? (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Urgent
            </span>
          ) : null}
          {job.isPremium || job.isFeatured ? (
            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Featured
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5">
          {job.companyLogo ? (
            <img src={job.companyLogo} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <span className="text-sm font-bold text-slate-700">{company.slice(0, 1).toUpperCase()}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug text-slate-900">
            <Link
              to="/jobs/$slug"
              params={{ slug: job.slug }}
              className="text-inherit no-underline hover:text-teal-800"
            >
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
            <span className="font-medium">{company}</span>
            {job.verified ? (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-100">
                Verified
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Chip>{type}</Chip>
        {arrangement ? <Chip>{arrangement}</Chip> : null}
        {job.experience ? <Chip>{job.experience}</Chip> : null}
        {job.category ? <Chip>{job.category}</Chip> : null}
      </div>

      {skills.length ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {skills.map((s) => (
            <span key={s} className="rounded-md bg-white/70 px-2 py-0.5 text-[11px] text-slate-600 ring-1 ring-black/5">
              {s}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4">
        <div>
          <p className="text-sm font-bold text-slate-900">{salary}</p>
          <p className="text-[11px] text-slate-500">
            📍 {place}
            {job.applicationDeadline || job.expiresAt
              ? ` · closes ${(job.applicationDeadline || job.expiresAt || "").toString().slice(0, 10)}`
              : ""}
          </p>
        </div>
        <Link
          to="/jobs/$slug"
          params={{ slug: job.slug }}
          className="inline-flex items-center rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white no-underline transition group-hover:bg-teal-700"
        >
          Details
        </Link>
      </div>
    </article>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 ring-1 ring-black/5">
      {children}
    </span>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** Horizontal rail of job cards */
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
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl font-semibold text-slate-900 sm:text-2xl">
            {title}
            {countLabel ? (
              <span className="ml-2 align-middle text-sm font-semibold text-teal-700">{countLabel}</span>
            ) : null}
          </h2>
          {subtitle ? <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {jobs.map((j) => (
          <JobCard key={j.id || j.slug} job={j} compact />
        ))}
      </div>
    </section>
  );
}

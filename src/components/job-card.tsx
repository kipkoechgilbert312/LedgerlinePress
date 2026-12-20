/**
 * CareerBridge job cards. One premium style used on the homepage, the feed,
 * and the jobs page. Colours follow the LedgerlinePress palette.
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

/** Accepts API rows in camelCase or snake_case and returns the card model. */
export function toJobCardModel(j: any): JobCardModel {
  return {
    id: String(j?.id ?? j?.slug ?? ""),
    slug: String(j?.slug ?? ""),
    title: String(j?.title || "Open role"),
    companyName: j?.companyName || j?.company_name || "",
    companyLogo: j?.companyLogo || j?.company_logo || j?.logo_url || "",
    city: j?.city || "",
    location: j?.location || "",
    employmentType: String(j?.employmentType || j?.employment_type || "").replace(/_/g, " "),
    experience: j?.experience || "",
    arrangement: j?.arrangement || "",
    salaryMin: j?.salaryMin ?? j?.salary_min,
    salaryMax: j?.salaryMax ?? j?.salary_max,
    currency: j?.currency || "KES",
    skills: j?.skills,
    isPremium: Boolean(j?.isPremium || j?.is_premium || j?.premium),
    isBoosted: Boolean(j?.isBoosted || j?.is_boosted),
    isUrgent: Boolean(j?.isUrgent || j?.urgent || j?.priority === "urgent"),
    isFeatured: Boolean(j?.isFeatured || j?.is_featured),
    publishedOn: j?.publishedOn || j?.published_on || "",
    createdAt: j?.createdAt || j?.created_at || "",
    publishedAt: j?.publishedAt || j?.published_at || "",
    applicationDeadline: j?.applicationDeadline || j?.application_deadline || null,
    expiresAt: j?.expiresAt || j?.expires_at || null,
    verified: Boolean(j?.verified || j?.company_verified),
  };
}

function parseSkills(raw: string[] | string | undefined): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean).slice(0, 4);
  try {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) return j.map(String).slice(0, 4);
  } catch {
    /* plain text list */
  }
  return String(raw)
    .split(/[,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

function Pill({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "brand" }) {
  return (
    <span
      className={
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 " +
        (tone === "brand" ? "bg-[#EEF4FF] text-[#12366A] ring-[#176BFF]/15" : "bg-slate-50 text-slate-600 ring-slate-200")
      }
    >
      {children}
    </span>
  );
}

function Logo({ src, name, size = "md" }: { src?: string; name: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-10 w-10 rounded-xl" : "h-12 w-12 rounded-2xl";
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden bg-[#F5F8FC] ring-1 ring-slate-200 ${box}`}>
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span className="font-serif text-base font-semibold text-[#12366A]">{(name || "E").slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}

function Badges({ job }: { job: JobCardModel }) {
  return (
    <div className="flex flex-wrap justify-end gap-1">
      {job.isFeatured || job.isPremium ? (
        <span className="rounded-full bg-[#07152D] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Featured</span>
      ) : null}
      {job.isBoosted ? (
        <span className="rounded-full bg-[#176BFF] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Boosted</span>
      ) : null}
      {job.isUrgent ? (
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900 ring-1 ring-amber-200">Urgent</span>
      ) : null}
    </div>
  );
}

export function JobCard({ job, compact }: { job: JobCardModel; compact?: boolean }) {
  const skills = parseSkills(job.skills);
  const place = job.city || job.location || "Kenya";
  const type = job.employmentType || "Full-time";
  const when = job.publishedOn || job.publishedAt || job.createdAt || "";
  const salary = formatJobSalary(job.salaryMin, job.salaryMax, job.currency || "KES");
  const company = job.companyName || "Employer";
  const featured = Boolean(job.isFeatured || job.isPremium);
  const deadline = job.applicationDeadline || job.expiresAt;

  return (
    <article
      className={
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white p-3 sm:p-5 transition duration-200 " +
        "shadow-[0_1px_2px_rgba(7,21,45,0.05)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(18,54,106,0.28)] " +
        (featured ? "border-[#176BFF]/25" : "border-slate-200/80 hover:border-[#176BFF]/35") +
        (compact ? " w-full min-w-0" : " w-full min-w-0")
      }
    >
      {featured ? <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#07152D] via-[#12366A] to-[#176BFF]" /> : null}

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Logo src={job.companyLogo} name={company} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate text-sm font-medium text-slate-700">
              {company}
              {job.verified ? (
                <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  ✓ Verified
                </span>
              ) : null}
            </p>
            <p className="text-[11px] text-[#64748B]">{when ? relativeTime(when) || when.slice(0, 10) : "Recently posted"}</p>
          </div>
        </div>
        <Badges job={job} />
      </div>

      <h3 className="mt-3 font-serif text-[15px] font-semibold leading-snug tracking-tight text-[#07152D] sm:mt-4 sm:text-[18px]">
        <Link to="/jobs/$slug" params={{ slug: job.slug }} className="no-underline after:absolute after:inset-0 hover:text-[#12366A]">
          {job.title}
        </Link>
      </h3>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Pill tone="brand">{type}</Pill>
        {job.arrangement ? <span className="hidden sm:inline-flex"><Pill>{job.arrangement}</Pill></span> : null}
        {job.experience ? <span className="hidden sm:inline-flex"><Pill>{job.experience}</Pill></span> : null}
        {job.category ? <span className="hidden sm:inline-flex"><Pill>{job.category}</Pill></span> : null}
      </div>

      {skills.length ? (
        <div className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
          {skills.map((s) => (
            <span key={s} className="rounded-md bg-[#F5F8FC] px-2 py-0.5 text-[11px] text-[#475569]">
              {s}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="min-w-0">
          <p className="font-serif text-[17px] font-semibold text-[#07152D]">{salary}</p>
          <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
            {place}
            {deadline ? ` · closes ${String(deadline).slice(0, 10)}` : ""}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#176BFF] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition group-hover:bg-[#12366A] sm:px-4 sm:py-2">
          <span className="hidden sm:inline">View role</span> <span aria-hidden>→</span>
        </span>
      </div>
    </article>
  );
}

/** Compact one-line job row for the mixed homepage feed. */
export function JobRowCard({ job }: { job: any }) {
  const j = toJobCardModel(job);
  const salary = formatJobSalary(j.salaryMin, j.salaryMax, j.currency || "KES");
  const meta = [j.companyName || "Employer", j.city || j.location || "Kenya", j.employmentType].filter(Boolean).join(" · ");
  return (
    <Link
      to="/jobs/$slug"
      params={{ slug: j.slug }}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 no-underline shadow-[0_1px_2px_rgba(7,21,45,0.04)] transition duration-200 hover:border-[#176BFF]/35 hover:shadow-[0_12px_30px_-16px_rgba(18,54,106,0.25)]"
    >
      <Logo src={j.companyLogo} name={j.companyName || "E"} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif text-[16px] font-semibold text-[#07152D] group-hover:text-[#12366A]">{j.title}</p>
        <p className="mt-0.5 truncate text-xs text-[#64748B]">{meta}</p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-semibold text-[#07152D]">{salary}</p>
        {j.isFeatured || j.isPremium ? <p className="text-[10px] font-semibold uppercase tracking-wide text-[#176BFF]">Featured</p> : null}
      </div>
      <span aria-hidden className="shrink-0 rounded-full bg-[#EEF4FF] px-2.5 py-1 text-xs font-semibold text-[#12366A] transition group-hover:bg-[#176BFF] group-hover:text-white">
        →
      </span>
    </Link>
  );
}

/** Job rail: fixed-width cards on mobile scroll; equal grid on md+. */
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
    <section className="mt-8 sm:mt-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-serif text-xl font-semibold tracking-tight text-[#07152D] sm:text-2xl">
            {title}
            {countLabel ? (
              <span className="ml-2 align-middle text-sm font-semibold text-[#176BFF]">{countLabel}</span>
            ) : null}
          </h2>
          {subtitle ? <p className="mt-0.5 text-sm text-[#64748B]">{subtitle}</p> : null}
        </div>
      </div>
      <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-3 md:hidden [scrollbar-width:thin]">
        {jobs.map((j) => (
          <div key={j.id || j.slug} className="w-[272px] max-w-[80vw] shrink-0 snap-start">
            <JobCard job={j} compact />
          </div>
        ))}
      </div>
      <div className="hidden gap-4 md:grid md:grid-cols-2 xl:grid-cols-3">
        {jobs.slice(0, 6).map((j) => (
          <JobCard key={j.id || j.slug} job={j} />
        ))}
      </div>
    </section>
  );
}

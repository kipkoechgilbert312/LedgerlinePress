/**
 * CareerBridge — premium job discovery homepage.
 * Dynamic sections, filters, SEO, ads. Ranking: Boosted → Urgent → Premium → Newest.
 */
import { T } from "@/lib/site-copy";
import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { JobsSampleCvsSection } from "@/components/jobs-sample-cvs";
import { SiteFrame } from "@/components/site-frame";
import { jobsSearchFn, jobMetaFn, getHome, listFeaturedEmployersFn } from "@/lib/news/api-functions";
import { JobCard, JobRail, type JobCardModel } from "@/components/job-card";
import { detectClientCurrency, JOB_CATEGORIES } from "@/lib/news/currency-detect";
import { PageAd } from "@/components/page-ad";
import { DistributionPlacement } from "@/components/distribution-placement";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/jobs/")({
  head: () => ({
    meta: [
      { title: "Jobs & Careers in Kenya & Beyond · CareerBridge · LedgerlinePress" },
      {
        name: "description",
        content:
          "Discover jobs, internships and remote roles on LedgerlinePress CareerBridge. Filter by location, salary, experience and type. Legitimate employers — never pay to apply.",
      },
      { property: "og:title", content: "CareerBridge Jobs · LedgerlinePress" },
      {
        property: "og:description",
        content: "Premium job discovery with verified employers, filters and career tools.",
      },
      { name: "robots", content: "index,follow,max-image-preview:large" },
    ],
    links: [{ rel: "canonical", href: "/jobs" }],
  }),
  loader: async () => {
    try {
      const home = await getHome();
      const jobs = await jobsSearchFn({ data: { limit: 100 } }).catch(() => []);
      const meta = await jobMetaFn().catch(() => ({}));
      const featured = await listFeaturedEmployersFn({ data: { limit: 10 } }).catch(() => ({
        employers: [],
      }));
      return { chrome: home.chrome, jobs: Array.isArray(jobs) ? jobs : [], meta, featured };
    } catch (err) {
      console.error("[jobs loader]", err);
      return { chrome: undefined, jobs: [], meta: {}, featured: { employers: [] } };
    }
  },
  component: JobsDiscoveryPage,
});

function asJob(j: any, i: number): JobCardModel {
  return {
    id: j.id || j.slug || String(i),
    slug: j.slug || j.id,
    title: j.title || "Role",
    companyName: j.companyName || j.company_name || j.organization,
    companyLogo: j.companyLogo || j.company_logo || j.logoUrl,
    category: j.category || j.categoryName,
    city: j.city || j.location,
    location: j.location || j.city,
    employmentType: j.employmentType || j.employment_type || j.type,
    experience: j.experience || j.experienceLevel,
    arrangement: j.arrangement || j.workplace || j.workArrangement,
    salaryMin: j.salaryMin ?? j.salary_min,
    salaryMax: j.salaryMax ?? j.salary_max,
    currency: j.currency || "KES",
    skills: j.skills,
    isPremium: Boolean(j.isPremium || j.is_premium || j.premium),
    isBoosted: Boolean(j.isBoosted || j.is_boosted || j.boosted),
    isUrgent: Boolean(j.isUrgent || j.is_urgent || j.urgent),
    isFeatured: Boolean(j.isFeatured || j.featured),
    publishedOn: j.publishedOn || j.published_at || j.publishedAt || j.createdAt,
    publishedAt: j.publishedAt || j.published_at,
    applicationDeadline: j.applicationDeadline || j.application_deadline || j.deadline,
    expiresAt: j.expiresAt || j.expires_at,
    views: Number(j.views || j.view_count || 0),
    verified: Boolean(j.verified || j.companyVerified || j.company_verified),
    tone: i,
  };
}

function sortDiscovery(list: JobCardModel[]) {
  return [...list].sort((a, b) => {
    const score = (j: JobCardModel) =>
      (j.isBoosted ? 1000 : 0) + (j.isUrgent ? 400 : 0) + (j.isPremium || j.isFeatured ? 200 : 0);
    const d = score(b) - score(a);
    if (d) return d;
    const ta = Date.parse(String(a.publishedOn || a.publishedAt || 0)) || 0;
    const tb = Date.parse(String(b.publishedOn || b.publishedAt || 0)) || 0;
    return tb - ta;
  });
}

function JobsDiscoveryPage() {
  const { chrome, jobs: initial, meta, featured } = Route.useLoaderData();
  const all = useMemo(
    () => sortDiscovery((Array.isArray(initial) ? initial : []).map(asJob)),
    [initial],
  );

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [empType, setEmpType] = useState("");
  const [arrangement, setArrangement] = useState("");
  const [experience, setExperience] = useState("");
  const [minSalary, setMinSalary] = useState(0);
  const [maxSalary, setMaxSalary] = useState(500000);
  const [sort, setSort] = useState<"relevance" | "newest" | "salary" | "popular" | "closing">(
    "relevance",
  );
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<JobCardModel[] | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const visitorCurrency = useMemo(() => detectClientCurrency(), []);

  const filteredLocal = useMemo(() => {
    let list = results ?? all;
    const ql = q.trim().toLowerCase();
    if (ql) {
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(ql) ||
          (j.companyName || "").toLowerCase().includes(ql) ||
          (j.category || "").toLowerCase().includes(ql) ||
          (j.city || "").toLowerCase().includes(ql),
      );
    }
    if (category) list = list.filter((j) => (j.category || "").toLowerCase().includes(category.toLowerCase()));
    if (city) list = list.filter((j) => (j.city || j.location || "").toLowerCase().includes(city.toLowerCase()));
    if (empType) list = list.filter((j) => (j.employmentType || "").toLowerCase().includes(empType.toLowerCase()));
    if (arrangement)
      list = list.filter((j) => (j.arrangement || "").toLowerCase().includes(arrangement.toLowerCase()));
    if (experience)
      list = list.filter((j) => (j.experience || "").toLowerCase().includes(experience.toLowerCase()));
    if (minSalary > 0)
      list = list.filter((j) => (j.salaryMax || j.salaryMin || 0) >= minSalary);
    if (maxSalary < 500000)
      list = list.filter((j) => !j.salaryMin || (j.salaryMin || 0) <= maxSalary);

    if (sort === "newest") {
      list = [...list].sort(
        (a, b) =>
          (Date.parse(String(b.publishedOn || b.publishedAt || 0)) || 0) -
          (Date.parse(String(a.publishedOn || a.publishedAt || 0)) || 0),
      );
    } else if (sort === "salary") {
      list = [...list].sort((a, b) => (b.salaryMax || b.salaryMin || 0) - (a.salaryMax || a.salaryMin || 0));
    } else if (sort === "popular") {
      list = [...list].sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (sort === "closing") {
      list = [...list].sort((a, b) => {
        const ta = Date.parse(String(a.applicationDeadline || a.expiresAt || "9999")) || 9e15;
        const tb = Date.parse(String(b.applicationDeadline || b.expiresAt || "9999")) || 9e15;
        return ta - tb;
      });
    } else {
      list = sortDiscovery(list);
    }
    return list;
  }, [all, results, q, category, city, empType, arrangement, experience, minSalary, maxSalary, sort]);

  async function runServerSearch() {
    setBusy(true);
    try {
      const list = await jobsSearchFn({
        data: {
          q: q || undefined,
          category: category || undefined,
          city: city || undefined,
          type: empType || undefined,
          arrangement: arrangement || undefined,
          experience: experience || undefined,
          minSalary: minSalary || undefined,
          limit: 100,
        },
      });
      setResults(sortDiscovery((Array.isArray(list) ? list : []).map(asJob)));
    } catch {
      setResults(null);
    } finally {
      setBusy(false);
    }
  }

  const featuredJobs = all.filter((j) => j.isPremium || j.isFeatured || j.isBoosted).slice(0, 12);
  const urgent = all.filter((j) => j.isUrgent).slice(0, 12);
  const fresh = sortDiscovery(all).slice(0, 12);
  const trending = [...all].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12);
  const remote = all
    .filter((j) => /remote|hybrid|flexible/i.test(`${j.arrangement || ""} ${j.employmentType || ""}`))
    .slice(0, 12);
  const intern = all
    .filter((j) => /intern|graduate|entry/i.test(`${j.title} ${j.experience || ""} ${j.employmentType || ""}`))
    .slice(0, 12);
  const closingSoon = all
    .filter((j) => j.applicationDeadline || j.expiresAt)
    .sort((a, b) => {
      const ta = Date.parse(String(a.applicationDeadline || a.expiresAt || "9999")) || 9e15;
      const tb = Date.parse(String(b.applicationDeadline || b.expiresAt || "9999")) || 9e15;
      return ta - tb;
    })
    .slice(0, 12);

  const employers = (featured as any)?.employers || [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "CareerBridge job listings",
    numberOfItems: filteredLocal.length,
    itemListElement: filteredLocal.slice(0, 20).map((j, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `/jobs/${j.slug}`,
      name: j.title,
    })),
  };

  const jsonLdJobs = filteredLocal.slice(0, 8).map((j) => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    datePosted: j.publishedAt || j.publishedOn,
    validThrough: j.applicationDeadline || j.expiresAt || undefined,
    employmentType: j.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: j.companyName || "Employer",
      logo: j.companyLogo || undefined,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: j.city || j.location || "Kenya",
        addressCountry: "KE",
      },
    },
    baseSalary:
      j.salaryMin || j.salaryMax
        ? {
            "@type": "MonetaryAmount",
            currency: j.currency || "KES",
            value: {
              "@type": "QuantitativeValue",
              minValue: j.salaryMin || undefined,
              maxValue: j.salaryMax || undefined,
              unitText: "MONTH",
            },
          }
        : undefined,
    url: `/jobs/${j.slug}`,
  }));

  return (
    <SiteFrame chrome={chrome}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdJobs) }}
      />

      {/* ═══════════ HERO — full width ═══════════ */}
      <section className="relative overflow-hidden bg-[#05080f] text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 85% 0%, rgba(20,184,166,0.22), transparent 50%), radial-gradient(ellipse 60% 50% at 0% 100%, rgba(59,130,246,0.12), transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:max-w-7xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-teal-400/90"><T k="jobsindex_careerbridge" />{" "}</p>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl sm:leading-[1.08]"><T k="jobsindex_find_work_that_fits_your_ambition" />{" "}</h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base"><T k="jobsindex_verified_employers_across_kenya_and_beyo" />{" "}
            <span className="font-medium text-white"><T k="jobsindex_never_pay_to_apply" /></span>
          </p>

          {/* Search — full-width bar */}
          <div className="mt-10 rounded-2xl bg-white p-2 shadow-2xl shadow-black/40 sm:p-2.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <svg
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden
                >
                  <path
                    fillRule="evenodd"
                    d="M8.5 3a5.5 5.5 0 1 0 3.47 9.77l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.63A5.5 5.5 0 0 0 8.5 3zM4.5 8.5a4 4 0 1 1 8 0 4 4 0 0 1-8 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <input
                  className="h-12 w-full rounded-xl border-0 bg-transparent pl-11 pr-4 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
                  placeholder="Job title, skill or company"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && void runServerSearch()}
                />
              </div>
              <div className="hidden h-8 w-px bg-slate-200 sm:block" />
              <input
                className="h-12 w-full rounded-xl border-0 bg-transparent px-4 text-[15px] text-slate-900 outline-none placeholder:text-slate-400 sm:max-w-[180px]"
                placeholder="Location"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void runServerSearch()}
              />
              <div className="hidden h-8 w-px bg-slate-200 sm:block" />
              <select
                className="h-12 w-full rounded-xl border-0 bg-transparent px-3 text-[15px] text-slate-700 outline-none sm:max-w-[170px]"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {(JOB_CATEGORIES || []).map((c: any) => (
                  <option key={String(c)} value={typeof c === "string" ? c : c.name || c.slug}>
                    {typeof c === "string" ? c : c.name || c.slug}
                  </option>
                ))}
                <option value="Technology">Technology</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Sales">Sales</option>
                <option value="Operations">Operations</option>
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => void runServerSearch()}
                className="h-12 shrink-0 rounded-xl bg-teal-600 px-7 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
              >
                {busy ? "Searching…" : "Search"}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-slate-500">
            <span>
              <span className="font-medium text-slate-300">{all.length}</span>{" "}<T k="jobsindex_open_roles" />{" "}{visitorCurrency}
            </span>
            <Link to="/career-resources" className="font-medium text-teal-400 no-underline hover:text-teal-300"><T k="jobsindex_career_resources" />{" "}</Link>
            <Link to="/services/cv-builder" className="font-medium text-teal-400 no-underline hover:text-teal-300"><T k="jobsindex_cv_builder" />{" "}</Link>
            <Link to="/careers" className="font-medium text-teal-400 no-underline hover:text-teal-300"><T k="jobsindex_career_advice" />{" "}</Link>
          </div>
        </div>
      </section>

      {/* ═══════════ FILTER BAR (full width, not sidebar) ═══════════ */}
      <div className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition " +
              (filtersOpen
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200")
            }
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M1.5 3.5a.5.5 0 0 1 .5-.5h12a.5.5 0 0 1 0 1H2a.5.5 0 0 1-.5-.5zm2 4a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.5-.5zm2 4a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1H6a.5.5 0 0 1-.5-.5z" />
            </svg><T k="jobsindex_filters" />{" "}</button>

          {/* Quick chips */}
          {["Full-time", "Remote", "Internship", "Contract"].map((chip) => {
            const active =
              empType === chip || arrangement === chip || (chip === "Remote" && arrangement === "Remote");
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  if (chip === "Remote") setArrangement(arrangement === "Remote" ? "" : "Remote");
                  else if (chip === "Full-time" || chip === "Internship" || chip === "Contract")
                    setEmpType(empType === chip ? "" : chip);
                }}
                className={
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition " +
                  (active
                    ? "bg-teal-600 text-white"
                    : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100")
                }
              >
                {chip}
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-2">
            <select
              className="h-9 rounded-full border-0 bg-slate-100 px-3 text-sm font-medium text-slate-700 outline-none"
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
            >
              <option value="relevance">Relevance</option>
              <option value="newest">Newest</option>
              <option value="salary">Salary</option>
              <option value="popular">Most viewed</option>
              <option value="closing">Closing soon</option>
            </select>
          </div>
        </div>

        {/* Expanded filters panel */}
        {filtersOpen ? (
          <div className="border-t border-slate-100 bg-slate-50/80">
            <div className="mx-auto grid max-w-7xl gap-6 px-4 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500"><T k="jobsindex_employment" /></p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["", "Full-time", "Part-time", "Contract", "Internship"].map((t) => (
                    <button
                      key={t || "any"}
                      type="button"
                      onClick={() => setEmpType(t)}
                      className={
                        "rounded-lg px-3 py-1.5 text-sm " +
                        (empType === t
                          ? "bg-slate-900 font-medium text-white"
                          : "bg-white text-slate-600 ring-1 ring-slate-200")
                      }
                    >
                      {t || "Any"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500"><T k="jobsindex_workplace" /></p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["", "Remote", "Hybrid", "On-site"].map((t) => (
                    <button
                      key={t || "any2"}
                      type="button"
                      onClick={() => setArrangement(t)}
                      className={
                        "rounded-lg px-3 py-1.5 text-sm " +
                        (arrangement === t
                          ? "bg-slate-900 font-medium text-white"
                          : "bg-white text-slate-600 ring-1 ring-slate-200")
                      }
                    >
                      {t || "Any"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500"><T k="jobsindex_experience" /></p>
                <select
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                >
                  <option value="">Any level</option>
                  <option value="Entry">Entry / Graduate</option>
                  <option value="Mid">Mid-level</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead / Manager</option>
                </select>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500"><T k="jobsindex_salary_monthly" />{" "}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{minSalary.toLocaleString()}</span>
                  <span>{maxSalary.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500000}
                  step={5000}
                  value={minSalary}
                  onChange={(e) => setMinSalary(Number(e.target.value))}
                  className="mt-1 w-full accent-teal-600"
                />
                <input
                  type="range"
                  min={0}
                  max={500000}
                  step={5000}
                  value={maxSalary}
                  onChange={(e) => setMaxSalary(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
            </div>
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 border-t border-slate-200/60 px-4 py-3 sm:px-6">
              <p className="text-[11px] text-slate-500"><T k="jobsindex_legitimate_employers_never_require_payme" />{" "}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/60"
                  onClick={() => {
                    setEmpType("");
                    setArrangement("");
                    setExperience("");
                    setMinSalary(0);
                    setMaxSalary(500000);
                    setCategory("");
                    setCity("");
                    setQ("");
                    setResults(null);
                  }}
                ><T k="jobsindex_reset" />{" "}</button>
                <button
                  type="button"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => {
                    void runServerSearch();
                    setFiltersOpen(false);
                  }}
                ><T k="jobsindex_apply" />{" "}</button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* ═══════════ MAIN CONTENT — full width ═══════════ */}
      <div className="bg-[#f8f9fb]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <PageAd pageKey="jobs" className="mb-10" />
          <DistributionPlacement placement="jobs_top" className="mb-10" />

          {/* Discovery sections */}
          {!q && !results ? (
            <div className="space-y-2">
              <JobRail
                title="Featured opportunities"
                jobs={featuredJobs}
                countLabel={featuredJobs.length ? String(featuredJobs.length) : undefined}
              />
              <JobRail title="Urgent hiring" jobs={urgent} />
              <JobRail title="Fresh opportunities" subtitle="Newest published roles" jobs={fresh} />
              <JobRail title="Most viewed" jobs={trending} />
              <JobRail title="Remote & flexible" jobs={remote} />
              <JobRail title="Internships & entry level" jobs={intern} />
              <JobRail title="Closing soon" jobs={closingSoon} />
            </div>
          ) : null}

          {/* Employers */}
          {employers.length ? (
            <section className="mt-16">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"><T k="jobsindex_featured_employers" />{" "}</h2>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {employers.slice(0, 12).map((e: any) => (
                  <div
                    key={e.id || e.slug || e.name}
                    className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-100">
                      {e.logo || e.logoUrl ? (
                        <img src={e.logo || e.logoUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold text-slate-400">
                          {String(e.name || "E").slice(0, 1)}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm font-semibold text-slate-800">{e.name}</p>
                    {e.verified ? (
                      <span className="mt-1 text-[10px] font-semibold text-emerald-600"><T k="jobsindex_verified" /></span>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* All roles — full width grid */}
          <section className="mt-16" id="all-jobs">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  {q || results ? "Search results" : "All open roles"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">{filteredLocal.length}</span>{" "}<T k="jobsindex_roles_boosted_and_urgent_first" />{" "}</p>
              </div>
            </div>

            {filteredLocal.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredLocal.map((j, i) => (
                  <JobCard key={j.id || j.slug} job={{ ...j, tone: i }} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-24 text-center">
                <p className="text-lg font-semibold text-slate-800"><T k="jobsindex_no_roles_match_these_filters" /></p>
                <p className="mt-2 text-sm text-slate-500"><T k="jobsindex_try_widening_location_or_salary_range" /></p>
                <button
                  type="button"
                  className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
                  onClick={() => {
                    setEmpType("");
                    setArrangement("");
                    setExperience("");
                    setMinSalary(0);
                    setMaxSalary(500000);
                    setCategory("");
                    setCity("");
                    setQ("");
                    setResults(null);
                  }}
                ><T k="jobsindex_clear_filters" />{" "}</button>
              </div>
            )}
          </section>

          {/* Tools */}
          <section className="mt-20 grid gap-5 sm:grid-cols-3">
            <Promo
              title="Post a job"
              body="Verified employers reach candidates on CareerBridge."
              href="/register/employer"
              cta="Employer registration"
            />
            <Promo
              title="CV builder"
              body="Structure your experience before you apply."
              href="/services/cv-builder"
              cta="Open CV builder"
            />
            <Promo
              title="Advertise hiring"
              body="Boost visibility with desk-managed placements."
              href="/advertise"
              cta="View ad options"
            />
          </section>

          <JobsSampleCvsSection />

          <div className="mt-12">
            <DistributionPlacement placement="jobs_bottom" />
            <PageAd pageKey="jobs_footer" className="mt-4" />
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}


function Promo({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <a
      href={href}
      className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-7 no-underline shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_20px_50px_-20px_rgba(15,23,42,0.15)]"
    >
      <p className="text-base font-semibold tracking-tight text-slate-900">{title}</p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{body}</p>
      <p className="mt-6 text-sm font-semibold text-teal-700 transition group-hover:text-teal-800">
        {cta}
        <span className="ml-1 inline-block transition group-hover:translate-x-0.5">→</span>
      </p>
    </a>
  );
}

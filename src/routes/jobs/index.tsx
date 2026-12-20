/**
 * CareerBridge — premium job discovery homepage.
 * Dynamic sections, filters, SEO, ads. Ranking: Boosted → Urgent → Premium → Newest.
 */
import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { jobsSearchFn, jobMetaFn, getHome, listFeaturedEmployersFn } from "@/lib/news/api-functions";
import { JobCard, JobRail, JobRowCard, type JobCardModel } from "@/components/job-card";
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
  const [filtersOpen, setFiltersOpen] = useState(false);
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

      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-[#0b1220] to-[#152238] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-200">CareerBridge</p>
          <h1 className="mt-2 max-w-2xl font-serif text-3xl font-semibold leading-tight sm:text-4xl">
            Find work that fits your ambition
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            Search verified employers across Kenya and beyond. Filter by salary, location and type.{" "}
            <strong className="font-semibold text-white">Never pay to apply.</strong>
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/95 p-3 shadow-xl backdrop-blur sm:p-4">
            <div className="grid gap-2 md:grid-cols-12">
              <input
                className={inputClass + " md:col-span-4 border-slate-200 bg-white text-slate-900"}
                placeholder="Job title, skill or company"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <input
                className={inputClass + " md:col-span-3 border-slate-200 bg-white text-slate-900"}
                placeholder="Location"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <select
                className={inputClass + " md:col-span-3 border-slate-200 bg-white text-slate-900"}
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
                className="md:col-span-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-60"
              >
                {busy ? "Searching…" : "Search jobs"}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
              <span className="rounded-full bg-slate-100 px-2.5 py-1">Currency hint: {visitorCurrency}</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1">{all.length} open roles loaded</span>
              <Link to="/career-resources" className="rounded-full bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 no-underline">
                Career resources
              </Link>
              <Link to="/services/cv-builder" className="rounded-full bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 no-underline">
                CV builder
              </Link>
              <Link to="/careers" className="rounded-full bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 no-underline">
                Career advice
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <PageAd pageKey="jobs" className="mb-6" />
        <DistributionPlacement placement="jobs_top" className="mb-6" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <aside className="min-w-0 lg:col-span-3">
            <button type="button" className="mb-3 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm lg:hidden" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen}>
              <span>Filters</span>
              <span className="text-slate-500">{filtersOpen ? "Hide" : "Show"}</span>
            </button>
            <div className={"space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-16 " + (filtersOpen ? "block" : "hidden lg:block")}>
              <h2 className="hidden text-sm font-bold uppercase tracking-wide text-slate-500 lg:block">Filters</h2>

              <div>
                <p className="text-xs font-semibold text-slate-700">Employment type</p>
                <div className="mt-2 space-y-1.5 text-sm">
                  {["", "Full-time", "Part-time", "Contract", "Internship"].map((t) => (
                    <label key={t || "any"} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="emp"
                        checked={empType === t}
                        onChange={() => setEmpType(t)}
                      />
                      <span>{t || "Any"}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">Workplace</p>
                <div className="mt-2 space-y-1.5 text-sm">
                  {["", "Remote", "Hybrid", "On-site"].map((t) => (
                    <label key={t || "any2"} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="arr"
                        checked={arrangement === t}
                        onChange={() => setArrangement(t)}
                      />
                      <span>{t || "Any"}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">Experience</p>
                <select
                  className={inputClass + " mt-1 w-full"}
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
                <p className="text-xs font-semibold text-slate-700">
                  Salary range (approx. monthly)
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                  <span>{minSalary.toLocaleString()}</span>
                  <span>–</span>
                  <span>{maxSalary.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500000}
                  step={5000}
                  value={minSalary}
                  onChange={(e) => setMinSalary(Number(e.target.value))}
                  className="mt-1 w-full"
                />
                <input
                  type="range"
                  min={0}
                  max={500000}
                  step={5000}
                  value={maxSalary}
                  onChange={(e) => setMaxSalary(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <button
                type="button"
                className={btnClass + " w-full bg-slate-900 text-sm text-white"}
                onClick={() => void runServerSearch()}
              >
                Apply filters
              </button>
              <button
                type="button"
                className="w-full text-xs font-semibold text-teal-800 underline"
                onClick={() => {
                  setQ("");
                  setCategory("");
                  setCity("");
                  setEmpType("");
                  setArrangement("");
                  setExperience("");
                  setMinSalary(0);
                  setMaxSalary(500000);
                  setResults(null);
                  setSort("relevance");
                }}
              >
                Reset
              </button>

              <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                <p className="font-semibold">Safety notice</p>
                <p className="mt-1">
                  Legitimate employers never require payment to apply or to be shortlisted. Report fee requests via
                  Me → Contact.
                </p>
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="min-w-0 lg:col-span-9">
            {/* Discovery rails — only if content */}
            {!q && !results ? (
              <>
                <JobRail title="Featured opportunities" jobs={featuredJobs} countLabel={String(featuredJobs.length)} />
                <JobRail title="Urgent hiring" jobs={urgent} />
                <JobRail title="Fresh opportunities" subtitle="Newest published roles" jobs={fresh} />
                <div className="my-6">
                  <DistributionPlacement placement="jobs_mid" />
                </div>
                <JobRail title="Most viewed" jobs={trending} />
                <JobRail title="Remote & flexible" jobs={remote} />
                <JobRail title="Internships & entry level" jobs={intern} />
                <JobRail title="Closing soon" jobs={closingSoon} />
              </>
            ) : null}

            {/* Employer spotlight */}
            {employers.length ? (
              <section className="mt-10">
                <h2 className="font-serif text-xl font-semibold text-slate-900">Employer spotlight</h2>
                <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                  {employers.map((e: any) => (
                    <Link
                      key={e.id || e.slug}
                      to="/companies"
                      className="flex min-w-[160px] flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center no-underline shadow-sm"
                    >
                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                        {e.logoUrl || e.logo ? (
                          <img src={e.logoUrl || e.logo} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="font-bold text-slate-600">{String(e.name || "E").slice(0, 1)}</span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{e.name}</p>
                      {e.verified ? (
                        <span className="mt-1 text-[10px] font-semibold text-emerald-700">Verified</span>
                      ) : null}
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Results grid */}
            <section className="mt-10" id="all-jobs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-slate-900 sm:text-2xl">
                    {q || results ? "Search results" : "All open roles"}
                    <span className="ml-2 text-sm font-semibold text-teal-700">{filteredLocal.length}</span>
                  </h2>
                  <p className="text-sm text-slate-500">Ranked with boosted and urgent roles first</p>
                </div>
                <select
                  className={inputClass + " text-sm"}
                  value={sort}
                  onChange={(e) => setSort(e.target.value as any)}
                >
                  <option value="relevance">Sort: Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="salary">Salary</option>
                  <option value="popular">Most viewed</option>
                  <option value="closing">Closing soon</option>
                </select>
              </div>

              {filteredLocal.length ? (
                <>
                  <div className="space-y-3 md:hidden">
                    {filteredLocal.map((j, i) => (
                      <JobRowCard key={j.id || j.slug || i} job={j} />
                    ))}
                  </div>
                  <div className="hidden gap-4 md:grid md:grid-cols-2 xl:grid-cols-3">
                    {filteredLocal.map((j, i) => (
                      <JobCard key={j.id || j.slug || i} job={{ ...j, tone: i }} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
                  <p className="font-semibold text-slate-800">No roles match these filters</p>
                  <p className="mt-1 text-sm text-slate-500">Try widening location or salary range.</p>
                </div>
              )}
            </section>

            {/* Monetization / tools strip */}
            <section className="mt-12 grid gap-4 md:grid-cols-3">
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

            <div className="mt-8">
              <DistributionPlacement placement="jobs_bottom" />
              <PageAd pageKey="jobs_footer" className="mt-4" />
            </div>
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
      className="rounded-2xl border border-slate-200 bg-white p-5 no-underline shadow-sm transition hover:border-teal-300"
    >
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{body}</p>
      <p className="mt-3 text-sm font-semibold text-teal-800">{cta} →</p>
    </a>
  );
}

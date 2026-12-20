/**
 * Verified employers directory — only employers with employer_verified_at set by admin.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { inputClass, btnClass } from "@/components/ui";
import { listVerifiedCompaniesFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/companies/")({
  head: () => ({
    meta: [
      { title: "Companies · CareerBridge · LedgerlinePress" },
      {
        name: "description",
        content: "Browse verified employers on CareerBridge. Open roles from organizations reviewed by LedgerlinePress.",
      },
    ],
  }),
  component: CompaniesPage,
});

function CompaniesPage() {
  const [q, setQ] = useState("");
  const [industry, setIndustry] = useState("");
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const r = await listVerifiedCompaniesFn({ data: { q, industry, limit: 60 } });
      setCompanies(r.companies || []);
    } catch {
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <SiteFrame>
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-1 px-4 py-2 text-sm font-semibold">
          <Link to="/jobs" className="rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100">
            Jobs
          </Link>
          <Link to="/careers" className="rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100">
            Career Advice
          </Link>
          <Link to="/career-resources" className="rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100">
            Career Resources
          </Link>
          <Link to="/register/employer" className="rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100">
            Employers
          </Link>
          <Link to="/companies" className="rounded-full bg-slate-900 px-3 py-1.5 text-white no-underline">
            Companies
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">CareerBridge</p>
        <h1 className="mt-1 font-serif text-3xl text-slate-900 sm:text-4xl">Verified companies</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Only organizations verified by LedgerlinePress appear here. Verification is set by administrators — it is never
          granted automatically by registration alone.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <input
            className={inputClass + " max-w-xs"}
            placeholder="Search name, industry, city"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void load()}
          />
          <input
            className={inputClass + " max-w-xs"}
            placeholder="Industry filter"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void load()}
          />
          <button type="button" className={btnClass + " bg-slate-900 text-white"} onClick={() => void load()}>
            Search
          </button>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-slate-500">Loading…</p>
        ) : companies.length === 0 ? (
          <p className="mt-8 text-sm text-slate-500">No verified companies match your search yet.</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <Link
                key={c.id}
                to="/companies/$id"
                params={{ id: c.id }}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm no-underline transition hover:border-teal-300"
              >
                <div className="flex items-start gap-3">
                  {c.logoUrl ? (
                    <img src={c.logoUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-500">
                      {(c.name || "?").slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{c.name}</p>
                    <p className="text-xs text-teal-700">Verified employer</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {[c.industry, c.city].filter(Boolean).join(" · ")}
                      {c.openJobs ? ` · ${c.openJobs} open role${c.openJobs === 1 ? "" : "s"}` : ""}
                    </p>
                  </div>
                </div>
                {c.about ? <p className="mt-3 line-clamp-3 text-sm text-slate-600">{c.about}</p> : null}
              </Link>
            ))}
          </div>
        )}
      </div>
    </SiteFrame>
  );
}

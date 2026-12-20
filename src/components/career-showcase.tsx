import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listCareerShowcaseFn } from "@/lib/news/career-showcase-function";
import { SECTIONS, type SectionKey, type CompanyRow } from "@/lib/news/career-showcase";
import { JobCard, toJobCardModel } from "@/components/job-card";

type Data = {
  keys: SectionKey[];
  sections: Record<SectionKey, any[]>;
  companiesHiring: CompanyRow[];
  topCompanies: CompanyRow[];
};

/**
 * CareerBridge marketplace showcase: one tab per available section.
 * Jobs show two columns on phones and four on desktop.
 */
export function CareerShowcase() {
  const [data, setData] = useState<Data | null>(null);
  const [active, setActive] = useState<SectionKey | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listCareerShowcaseFn()
      .then((d: any) => {
        if (!cancelled && d) setData(d as Data);
      })
      .catch(() => {
        /* the showcase is optional on the homepage */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const current = useMemo<SectionKey | null>(() => {
    if (!data?.keys.length) return null;
    return active && data.keys.includes(active) ? active : data.keys[0];
  }, [data, active]);

  if (!data || !current) return null;

  const isCompanies = current === "companies_hiring" || current === "top_companies";
  const companies = current === "top_companies" ? data.topCompanies : data.companiesHiring;

  return (
    <div>
      <nav aria-label="CareerBridge sections" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {data.keys.map((k) => {
          const on = k === current;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(k)}
              className={
                "shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] " +
                (on
                  ? "bg-[#07152D] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-[#12366A] hover:border-[#176BFF]/50 hover:text-[#176BFF]")
              }
            >
              {SECTIONS[k]}
            </button>
          );
        })}
      </nav>

      <div className="mt-5">
        {isCompanies ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {companies.map((c) => (
              <Link
                key={c.companyId}
                to="/companies/$id"
                params={{ id: c.companyId }}
                className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 no-underline shadow-[0_1px_2px_rgba(7,21,45,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-[#176BFF]/35 hover:shadow-[0_18px_40px_-18px_rgba(18,54,106,0.28)]"
              >
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-[#F5F8FC] ring-1 ring-slate-200">
                  {c.logo ? (
                    <img src={c.logo} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="font-serif text-base font-semibold text-[#12366A]">{c.name.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <p className="mt-3 flex items-center gap-1 truncate font-semibold text-[#07152D] group-hover:text-[#12366A]">
                  {c.name}
                  {c.verified ? <span aria-label="Verified" className="text-[#176BFF]">✓</span> : null}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {current === "companies_hiring"
                    ? `${c.openRoles} open ${c.openRoles === 1 ? "role" : "roles"}`
                    : `${c.applications.toLocaleString()} applications`}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {data.sections[current].map((j: any) => {
              const m = toJobCardModel(j);
              return <JobCard key={m.id || m.slug} job={m} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
}

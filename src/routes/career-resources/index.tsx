/**
 * Career Resources hub — items come only from admin (career_resources table).
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listCareerResourcesFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/career-resources/")({
  head: () => ({
    meta: [
      { title: "Career Resources · CareerBridge · LedgerlinePress" },
      {
        name: "description",
        content: "CV tools, interview guides and professional development resources curated by LedgerlinePress.",
      },
    ],
  }),
  component: CareerResourcesPage,
});

function CareerResourcesPage() {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void listCareerResourcesFn({ data: {} })
      .then((r) => setResources(r.resources || []))
      .catch(() => setResources([]))
      .finally(() => setLoading(false));
  }, []);

  const byCat = resources.reduce((acc: Record<string, any[]>, r) => {
    const k = r.category || "general";
    (acc[k] ||= []).push(r);
    return acc;
  }, {});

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
          <Link to="/career-resources" className="rounded-full bg-slate-900 px-3 py-1.5 text-white no-underline">
            Career Resources
          </Link>
          <Link to="/register/employer" className="rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100">
            Employers
          </Link>
          <Link to="/companies" className="rounded-full px-3 py-1.5 text-slate-700 no-underline hover:bg-slate-100">
            Companies
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">CareerBridge</p>
        <h1 className="mt-1 font-serif text-3xl text-slate-900">Career resources</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tools and guides published by the desk. Content is managed in the administrator dashboard.
        </p>

        {loading ? (
          <p className="mt-8 text-sm text-slate-500">Loading…</p>
        ) : resources.length === 0 ? (
          <p className="mt-8 text-sm text-slate-500">No resources published yet.</p>
        ) : (
          <div className="mt-8 space-y-8">
            {Object.entries(byCat).map(([cat, items]) => (
              <section key={cat}>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{cat}</h2>
                <ul className="mt-3 space-y-3">
                  {(items as any[]).map((r) => (
                    <li key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <a href={r.href || "#"} className="font-semibold text-slate-900 hover:underline">
                        {r.title}
                      </a>
                      {r.summary ? <p className="mt-1 text-sm text-slate-600">{r.summary}</p> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </SiteFrame>
  );
}

import { useEffect, useState } from "react";
import { listPublishedSampleCvsFn } from "@/lib/news/api-functions";

export function JobsSampleCvsSection() {
  const [categories, setCategories] = useState<any[]>([]);
  const [samples, setSamples] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await listPublishedSampleCvsFn({
          data: filter === "all" ? {} : { category: filter },
        });
        setCategories(data.categories || []);
        setSamples(data.samples || []);
      } catch {
        setSamples([]);
      }
    })();
  }, [filter]);

  if (!samples.length && filter === "all") {
    return null;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700">Career guidance</p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-slate-900">Sample CVs by field</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Curated by LedgerlinePress and employers. Read the writing tips, then study the full professional layout.
          </p>
        </div>
        <a href="/services/cv-builder" className="text-sm font-semibold text-teal-700 no-underline hover:underline">
          Build your own CV →
        </a>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={
            "rounded-full border px-3 py-1.5 text-xs font-semibold " +
            (filter === "all" ? "border-teal-700 bg-teal-700 text-white" : "border-slate-200 bg-white text-slate-700")
          }
        >
          All
        </button>
        {categories.map((c: any) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(c.key)}
            className={
              "rounded-full border px-3 py-1.5 text-xs font-semibold " +
              (filter === c.key ? "border-teal-700 bg-teal-700 text-white" : "border-slate-200 bg-white text-slate-700")
            }
          >
            {c.label}
          </button>
        ))}
      </div>

      {samples.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
          No published samples in this category yet.
        </p>
      ) : (
        <div className="space-y-8">
          {samples.map((s) => (
            <article key={s.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-800">
                    {categories.find((c: any) => c.key === s.category)?.label || s.category}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{s.templateId}</span>
                  {s.companyName ? <span className="text-xs text-slate-500">· {s.companyName}</span> : null}
                </div>
                <h3 className="mt-2 font-serif text-2xl text-slate-900">{s.title}</h3>
                {s.summary ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.summary}</p> : null}
                {s.guidance ? (
                  <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">How this CV should be written</p>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed">{s.guidance}</p>
                  </div>
                ) : null}
                <button
                  type="button"
                  className="mt-3 text-sm font-semibold text-teal-800 hover:underline"
                  onClick={() => setOpenId(openId === s.id ? null : s.id)}
                >
                  {openId === s.id ? "Hide sample CV" : "View sample CV"}
                </button>
              </div>
              {openId === s.id && s.previewHtml ? (
                <div className="bg-slate-100 p-3 sm:p-4">
                  <iframe
                    title={s.title}
                    className="h-[70vh] w-full rounded-lg border border-slate-200 bg-white shadow-inner"
                    srcDoc={s.previewHtml}
                  />
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

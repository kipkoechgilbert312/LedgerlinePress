import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { listServicesFn, getPage } from "@/lib/news/api-functions";
import { money } from "@/lib/news/format";
import { useCopy } from "@/lib/site-copy";

export const Route = createFileRoute("/services/")({
  loader: async () => {
    try {
      const [services, page] = await Promise.all([
        listServicesFn().catch(() => []),
        getPage({ data: "about" }).catch(() => null),
      ]);
      return { services: services || [], chrome: page?.chrome };
    } catch {
      return { services: [], chrome: undefined };
    }
  },
  head: () => ({
    meta: [
      { title: "Premium career and writing services · LedgerlinePress" },
      { name: "description", content: "Professional CV revamp, CV builder, cover letters and career services, delivered by our desk." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { services, chrome } = Route.useLoaderData();
  const copy = useCopy();
  const perks = String(copy.services_perks || "")
    .split("\n")
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter((p) => p[0])
    .map(([title, body]) => ({ title, body: body || "" }));

  return (
    <SiteFrame chrome={chrome}>
      <PageAd pageKey="services" className="mx-auto max-w-6xl px-3 pt-3" />

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-rose-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 py-14 sm:py-20">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-amber-300">{copy.services_eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl">{copy.services_title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{copy.services_intro}</p>
          {perks.length ? (
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {perks.map((p) => (
                <div key={p.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="font-semibold text-white">{p.title}</p>
                  {p.body ? <p className="mt-1 text-xs leading-relaxed text-white/70">{p.body}</p> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        {services.length ? (
          <div className="grid gap-6 md:grid-cols-2">
            {services.map((s: any) => {
              const onSale = s.effectivePriceCents < s.priceCents;
              const href = s.serviceType === "cv_builder" ? "/services/cv-builder" : `/services/${s.slug}`;
              return (
                <article key={s.id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">{s.category}</span>
                    {s.featured ? <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">Most chosen</span> : null}
                    {onSale ? (
                      <span className="rounded-full bg-rose-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        {s.discountLabel || `Save ${s.discountPercent}%`}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-4 font-serif text-2xl font-bold leading-snug text-slate-950 group-hover:text-rose-700">{s.salesHeadline || s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.summary}</p>
                  {s.salesPoints?.length ? (
                    <ul className="mt-5 space-y-2">
                      {s.salesPoints.slice(0, 3).map((h: string) => (
                        <li key={h} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white">✓</span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-5">
                    <div>
                      {onSale ? <p className="text-sm font-semibold text-slate-400 line-through tabular-nums">{money(s.priceCents, s.currency)}</p> : null}
                      <p className="font-serif text-3xl font-bold tabular-nums text-slate-950">{money(s.effectivePriceCents, s.currency)}</p>
                      {s.turnaroundText ? <p className="mt-0.5 text-xs text-slate-500">{s.turnaroundText}</p> : null}
                    </div>
                    <Link to={href as any} className="inline-flex h-12 items-center justify-center rounded-full bg-slate-950 px-6 text-sm font-bold text-white no-underline shadow-lg transition group-hover:bg-rose-700">
                      {s.ctaLabel || (s.serviceType === "cv_builder" ? "Build my CV" : "Order now")} →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center">
            <p className="font-serif text-2xl text-slate-900">Our services are being refreshed</p>
            <p className="mt-2 text-sm text-slate-500">New career services appear here. Please check back shortly.</p>
          </div>
        )}
      </section>
    </SiteFrame>
  );
}

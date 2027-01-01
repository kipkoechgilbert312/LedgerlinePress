import type { ReactNode } from "react";
import { pathwayText } from "@/lib/account-pathways-client";
import type { Pathway } from "@/lib/news/account-pathways.server";

/**
 * Split layout for every account screen: the pathway's own story on the left,
 * the form on the right. All words come from the admin-managed pathway copy.
 */
export function AuthShell({ pathway, children }: { pathway: Pathway | null; children: ReactNode }) {
  const t = pathwayText(pathway);
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-900 p-8 text-white shadow-2xl lg:block xl:p-10">
        <span className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" aria-hidden="true" />
        <div className="relative">
          {t.icon ? (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl ring-1 ring-white/20">{t.icon}</span>
          ) : null}
          {t.kicker ? <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.25em] text-amber-300">{t.kicker}</p> : null}
          {t.heading ? <h2 className="mt-3 font-serif text-3xl font-bold leading-tight xl:text-4xl">{t.heading}</h2> : null}
          {t.blurb ? <p className="mt-4 text-[15px] leading-relaxed text-white/80">{t.blurb}</p> : null}
          {t.benefits.length ? (
            <ul className="mt-7 space-y-3.5">
              {t.benefits.map((b) => (
                <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-white/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-[11px] font-black text-slate-950">✓</span>
                  {b}
                </li>
              ))}
            </ul>
          ) : null}
          {t.earnNote ? (
            <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/75">{t.earnNote}</p>
          ) : null}
        </div>
      </aside>
      <div className="ll-auth min-w-0">{children}</div>
    </div>
  );
}
